import { sanitizeUrl } from '../core/sanitizer';
import { readClipboardText, writeClipboardText } from '../services/clipboard';

const cleanButton = document.getElementById('clean-btn') as HTMLButtonElement | null;
const statusEl = document.getElementById('status') as HTMLParagraphElement | null;
const detailsEl = document.getElementById('details') as HTMLPreElement | null;

function setFeedback(status: string, details?: string): void {
  if (statusEl) {
    statusEl.textContent = status;
  }

  if (detailsEl) {
    if (details) {
      detailsEl.textContent = details;
      detailsEl.hidden = false;
    } else {
      detailsEl.textContent = '';
      detailsEl.hidden = true;
    }
  }
}

async function handleCleanClick(): Promise<void> {
  if (!cleanButton) {
    return;
  }

  cleanButton.disabled = true;
  setFeedback('Revisando portapapeles...');

  try {
    const rawClipboard = await readClipboardText();
    const result = sanitizeUrl(rawClipboard);

    switch (result.status) {
      case 'cleaned': {
        await writeClipboardText(result.cleanedUrl);
        const count = result.removedParams.length;
        const label = count === 1 ? '1 tracker eliminado' : `${count} trackers eliminados`;
        setFeedback(
          `Listo: ${label}. Enlace limpio copiado.`,
          `Eliminados: ${result.removedParams.join(', ')}\nURL: ${result.cleanedUrl}`,
        );
        break;
      }
      case 'already_clean': {
        setFeedback('El enlace ya está limpio (sin trackers detectados).', result.cleanedUrl);
        break;
      }
      case 'shortened_tracker_link': {
        setFeedback(`Aviso (${result.platform}): enlace acortado no limpiable offline.`, result.reason);
        break;
      }
      case 'empty': {
        setFeedback('El portapapeles está vacío.');
        break;
      }
      case 'invalid_url': {
        setFeedback(result.reason);
        break;
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error inesperado al limpiar el enlace.';
    setFeedback(`Error: ${message}`);
  } finally {
    cleanButton.disabled = false;
  }
}

cleanButton?.addEventListener('click', () => {
  void handleCleanClick();
});
