import { sanitizeUrl } from '../core/url-sanitizer';
import {
  ClipboardServiceError,
  readClipboardText,
  writeClipboardText,
} from '../services/clipboard-service';
import { POPUP_ELEMENT_IDS } from '../shared/constants';
import type { PopupFeedbackKind, SanitizeResult } from '../shared/types';

export type MessageTranslator = (key: string, substitutions?: string | string[]) => string;

export interface PopupDependencies {
  readonly readClipboard: () => Promise<string>;
  readonly writeClipboard: (text: string) => Promise<void>;
  readonly sanitize: (rawInput: string) => SanitizeResult;
  readonly translate: MessageTranslator;
}

const FALLBACK_MESSAGES: Readonly<Record<string, string>> = {
  popupSubtitle: 'Limpia trackers 100 % en local',
  cleanButtonLabel: 'Limpiar enlace copiado',
  cleanButtonWorking: 'Limpiando...',
  privacyBadge: '100 % local · 0 peticiones de red',
  detailsRemovedLabel: 'Trackers eliminados',
  detailsUrlLabel: 'Enlace resultante',
  statusLoadingTitle: 'Revisando portapapeles...',
  statusCleanedSingleTitle: '1 tracker eliminado',
  statusCleanedPluralTitle: '$1 trackers eliminados',
  statusCleanedMessage: 'El enlace limpio ya está copiado en tu portapapeles.',
  statusAlreadyCleanTitle: 'El enlace ya está limpio',
  statusAlreadyCleanMessage: 'No se detectaron parámetros de rastreo.',
  statusEmptyTitle: 'Portapapeles vacío',
  statusEmptyMessage: 'Copia primero un enlace y vuelve a intentarlo.',
  statusInvalidTitle: 'Enlace no válido',
  statusInvalidMalformed: 'El texto copiado no es una URL válida.',
  statusInvalidProtocol: 'Protocolo no soportado ($1). Solo se admiten enlaces http:// o https://.',
  statusShortenedTitle: 'Redirección oculta ($1)',
  statusShortenedTikTok:
    'El rastro del usuario está oculto en la redirección del servidor de TikTok. Ábrelo primero en una pestaña (idealmente en incógnito), copia la URL completa y vuelve a limpiarlo.',
  statusShortenedAmazon:
    'Este enlace acortado de Amazon puede ocultar un código ref o afiliado en la redirección. Ábrelo primero, copia la URL completa del producto y vuelve a limpiarlo.',
  statusShortenedGoogleAds:
    'Este enlace patrocinado de Google Ads oculta la URL final en los servidores de Google (adurl vacío) y no puede extraerse sin abrirlo. Ábrelo primero, copia la URL de destino y vuelve a limpiarlo.',
  statusErrorTitle: 'Error al acceder al portapapeles',
  statusClipboardUnavailable: 'La API del portapapeles no está disponible en este contexto.',
  statusClipboardReadError: 'No se pudo leer el contenido del portapapeles.',
  statusClipboardWriteError:
    'Se limpió el enlace, pero no se pudo escribir de vuelta en el portapapeles.',
  statusUnexpectedError: 'Ocurrió un error inesperado al procesar el enlace.',
};

function applySubstitutions(template: string, substitutions?: string | string[]): string {
  if (!substitutions) {
    return template;
  }

  const values = Array.isArray(substitutions) ? substitutions : [substitutions];
  return values.reduce((acc, value, index) => acc.replaceAll(`$${index + 1}`, value), template);
}

export function createChromeTranslator(): MessageTranslator {
  return (key: string, substitutions?: string | string[]): string => {
    if (typeof chrome !== 'undefined' && chrome.i18n?.getMessage) {
      const localized = chrome.i18n.getMessage(key, substitutions);
      if (localized) {
        return localized;
      }
    }

    const fallback = FALLBACK_MESSAGES[key] ?? key;
    return applySubstitutions(fallback, substitutions);
  };
}

interface FeedbackViewPayload {
  readonly kind: PopupFeedbackKind;
  readonly title: string;
  readonly message?: string;
  readonly removedParams?: readonly string[];
  readonly url?: string;
}

export function initPopup(
  doc: Document = document,
  overrides: Partial<PopupDependencies> = {},
): { triggerClean: () => Promise<void> } {
  const deps: PopupDependencies = {
    readClipboard: () => readClipboardText(),
    writeClipboard: (text: string) => writeClipboardText(text),
    sanitize: sanitizeUrl,
    translate: createChromeTranslator(),
    ...overrides,
  };

  const t = deps.translate;

  const cleanButton = doc.getElementById(POPUP_ELEMENT_IDS.cleanButton) as HTMLButtonElement | null;
  const cleanButtonText = doc.getElementById(POPUP_ELEMENT_IDS.cleanButtonText);
  const subtitleEl = doc.getElementById(POPUP_ELEMENT_IDS.subtitle);
  const privacyBadgeEl = doc.getElementById(POPUP_ELEMENT_IDS.privacyBadge);
  const feedbackCard = doc.getElementById(POPUP_ELEMENT_IDS.feedbackCard);
  const feedbackTitle = doc.getElementById(POPUP_ELEMENT_IDS.feedbackTitle);
  const feedbackMessage = doc.getElementById(POPUP_ELEMENT_IDS.feedbackMessage);
  const removedSection = doc.getElementById(POPUP_ELEMENT_IDS.removedSection);
  const removedLabel = doc.getElementById(POPUP_ELEMENT_IDS.removedLabel);
  const removedList = doc.getElementById(POPUP_ELEMENT_IDS.removedList);
  const urlSection = doc.getElementById(POPUP_ELEMENT_IDS.urlSection);
  const urlLabel = doc.getElementById(POPUP_ELEMENT_IDS.urlLabel);
  const urlValue = doc.getElementById(POPUP_ELEMENT_IDS.urlValue);

  // Hidratación inicial de etiquetas i18n
  if (subtitleEl) subtitleEl.textContent = t('popupSubtitle');
  if (cleanButtonText) cleanButtonText.textContent = t('cleanButtonLabel');
  if (privacyBadgeEl) privacyBadgeEl.textContent = t('privacyBadge');
  if (removedLabel) removedLabel.textContent = t('detailsRemovedLabel');
  if (urlLabel) urlLabel.textContent = t('detailsUrlLabel');

  function renderFeedback(payload: FeedbackViewPayload): void {
    if (!feedbackCard) {
      return;
    }

    feedbackCard.hidden = false;
    feedbackCard.dataset.kind = payload.kind;

    if (feedbackTitle) {
      feedbackTitle.textContent = payload.title;
    }

    if (feedbackMessage) {
      feedbackMessage.textContent = payload.message ?? '';
    }

    if (removedSection && removedList) {
      removedList.replaceChildren();
      if (payload.removedParams && payload.removedParams.length > 0) {
        for (const param of payload.removedParams) {
          const chip = doc.createElement('span');
          chip.className = 'tracker-chip';
          chip.textContent = param;
          removedList.appendChild(chip);
        }
        removedSection.hidden = false;
      } else {
        removedSection.hidden = true;
      }
    }

    if (urlSection && urlValue) {
      if (payload.url) {
        urlValue.textContent = payload.url;
        urlSection.hidden = false;
      } else {
        urlValue.textContent = '';
        urlSection.hidden = true;
      }
    }
  }

  function resolveClipboardError(error: unknown): string {
    if (error instanceof ClipboardServiceError) {
      switch (error.code) {
        case 'API_UNAVAILABLE':
          return t('statusClipboardUnavailable');
        case 'READ_FAILED':
          return t('statusClipboardReadError');
        case 'WRITE_FAILED':
          return t('statusClipboardWriteError');
      }
    }

    return t('statusUnexpectedError');
  }

  async function triggerClean(): Promise<void> {
    if (!cleanButton) {
      return;
    }

    cleanButton.disabled = true;
    if (cleanButtonText) {
      cleanButtonText.textContent = t('cleanButtonWorking');
    }

    renderFeedback({
      kind: 'loading',
      title: t('statusLoadingTitle'),
    });

    try {
      const rawClipboard = await deps.readClipboard();
      const result = deps.sanitize(rawClipboard);

      switch (result.status) {
        case 'cleaned': {
          await deps.writeClipboard(result.cleanedUrl);
          const count = result.removedParams.length;
          const title =
            count === 1
              ? t('statusCleanedSingleTitle')
              : t('statusCleanedPluralTitle', String(count));

          renderFeedback({
            kind: 'success',
            title,
            message: t('statusCleanedMessage'),
            removedParams: result.removedParams,
            url: result.cleanedUrl,
          });
          break;
        }
        case 'already_clean': {
          renderFeedback({
            kind: 'info',
            title: t('statusAlreadyCleanTitle'),
            message: t('statusAlreadyCleanMessage'),
            url: result.cleanedUrl,
          });
          break;
        }
        case 'shortened_tracker_link': {
          const platformMeta: Record<
            typeof result.platform,
            { readonly label: string; readonly detailKey: string }
          > = {
            tiktok: { label: 'TikTok', detailKey: 'statusShortenedTikTok' },
            amazon: { label: 'Amazon', detailKey: 'statusShortenedAmazon' },
            google_ads: { label: 'Google Ads', detailKey: 'statusShortenedGoogleAds' },
          };
          const { label, detailKey } = platformMeta[result.platform];

          renderFeedback({
            kind: 'warning',
            title: t('statusShortenedTitle', label),
            message: t(detailKey),
            url: result.originalUrl,
          });
          break;
        }
        case 'empty': {
          renderFeedback({
            kind: 'warning',
            title: t('statusEmptyTitle'),
            message: t('statusEmptyMessage'),
          });
          break;
        }
        case 'invalid_url': {
          const message =
            result.code === 'UNSUPPORTED_PROTOCOL'
              ? t('statusInvalidProtocol', result.protocol ?? '')
              : t('statusInvalidMalformed');

          renderFeedback({
            kind: 'error',
            title: t('statusInvalidTitle'),
            message,
          });
          break;
        }
      }
    } catch (error) {
      renderFeedback({
        kind: 'error',
        title: t('statusErrorTitle'),
        message: resolveClipboardError(error),
      });
    } finally {
      cleanButton.disabled = false;
      if (cleanButtonText) {
        cleanButtonText.textContent = t('cleanButtonLabel');
      }
    }
  }

  cleanButton?.addEventListener('click', () => {
    void triggerClean();
  });

  return { triggerClean };
}

if (typeof document !== 'undefined' && document.getElementById(POPUP_ELEMENT_IDS.cleanButton)) {
  initPopup(document);
}
