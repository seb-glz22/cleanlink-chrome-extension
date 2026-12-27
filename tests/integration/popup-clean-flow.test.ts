// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initPopup } from '../../src/popup/popup';
import { ClipboardServiceError } from '../../src/services/clipboard-service';
import { POPUP_ELEMENT_IDS } from '../../src/shared/constants';

const popupHtml = readFileSync(resolve(process.cwd(), 'src/popup/popup.html'), 'utf8');
const popupBody = (popupHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? '').replace(
  /<script[\s\S]*?<\/script>/gi,
  '',
);

describe('popup-clean-flow (integración)', () => {
  beforeEach(() => {
    document.body.innerHTML = popupBody;
  });

  it('limpia un enlace con trackers, sobrescribe el portapapeles y renderiza chips sin XSS', async () => {
    const dirtyUrl =
      'https://www.instagram.com/reel/Df6zcRfRBQ1/?avpt=cTN3N2N5ZHl2emM4&<img src=x onerror=1>=bad';
    const writeClipboard = vi.fn().mockResolvedValue(undefined);

    const { triggerClean } = initPopup(document, {
      readClipboard: vi.fn().mockResolvedValue(dirtyUrl),
      writeClipboard,
    });

    await triggerClean();

    expect(writeClipboard).toHaveBeenCalledWith('https://www.instagram.com/reel/Df6zcRfRBQ1/');

    const card = document.getElementById(POPUP_ELEMENT_IDS.feedbackCard);
    const title = document.getElementById(POPUP_ELEMENT_IDS.feedbackTitle);
    const removedList = document.getElementById(POPUP_ELEMENT_IDS.removedList);
    const urlValue = document.getElementById(POPUP_ELEMENT_IDS.urlValue);

    expect(card?.hidden).toBe(false);
    expect(card?.dataset.kind).toBe('success');
    expect(title?.textContent).toBe('2 trackers eliminados');
    expect(removedList?.querySelectorAll('.tracker-chip')).toHaveLength(2);
    // Verifica que no se inyectó ningún elemento <img> vía innerHTML
    expect(removedList?.querySelector('img')).toBeNull();
    expect(urlValue?.textContent).toBe('https://www.instagram.com/reel/Df6zcRfRBQ1/');
  });

  it('muestra aviso en enlaces acortados de TikTok y patrocinados opacos de Google Ads sin modificar el portapapeles', async () => {
    const writeClipboard = vi.fn().mockResolvedValue(undefined);
    const { triggerClean } = initPopup(document, {
      readClipboard: vi.fn().mockResolvedValue('https://vm.tiktok.com/ZMh1Ab2Cd/'),
      writeClipboard,
    });

    await triggerClean();

    expect(writeClipboard).not.toHaveBeenCalled();
    const card = document.getElementById(POPUP_ELEMENT_IDS.feedbackCard);
    const title = document.getElementById(POPUP_ELEMENT_IDS.feedbackTitle);
    expect(card?.dataset.kind).toBe('warning');
    expect(title?.textContent).toBe('Redirección oculta (TikTok)');

    const googleAdFlow = initPopup(document, {
      readClipboard: vi
        .fn()
        .mockResolvedValue('https://www.google.com/aclk?sa=L&gclid=Cj0KCQi&q=&adurl='),
      writeClipboard,
    });

    await googleAdFlow.triggerClean();

    expect(writeClipboard).not.toHaveBeenCalled();
    expect(card?.dataset.kind).toBe('warning');
    expect(title?.textContent).toBe('Redirección oculta (Google Ads)');
  });

  it('muestra estado info cuando el enlace ya está limpio sin sobrescribir el portapapeles', async () => {
    const writeClipboard = vi.fn().mockResolvedValue(undefined);
    const { triggerClean } = initPopup(document, {
      readClipboard: vi.fn().mockResolvedValue('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
      writeClipboard,
    });

    await triggerClean();

    expect(writeClipboard).not.toHaveBeenCalled();
    const card = document.getElementById(POPUP_ELEMENT_IDS.feedbackCard);
    expect(card?.dataset.kind).toBe('info');
  });

  it('maneja portapapeles vacío, URL inválida y errores del portapapeles', async () => {
    const writeClipboard = vi.fn().mockResolvedValue(undefined);

    const emptyFlow = initPopup(document, {
      readClipboard: vi.fn().mockResolvedValue('   '),
      writeClipboard,
    });
    await emptyFlow.triggerClean();
    expect(document.getElementById(POPUP_ELEMENT_IDS.feedbackCard)?.dataset.kind).toBe('warning');

    const invalidFlow = initPopup(document, {
      readClipboard: vi.fn().mockResolvedValue('javascript:alert(1)'),
      writeClipboard,
    });
    await invalidFlow.triggerClean();
    expect(document.getElementById(POPUP_ELEMENT_IDS.feedbackCard)?.dataset.kind).toBe('error');
    expect(document.getElementById(POPUP_ELEMENT_IDS.feedbackMessage)?.textContent).toContain(
      'javascript:',
    );

    const errorFlow = initPopup(document, {
      readClipboard: vi.fn().mockRejectedValue(new ClipboardServiceError('READ_FAILED', 'Denied')),
      writeClipboard,
    });
    await errorFlow.triggerClean();
    expect(document.getElementById(POPUP_ELEMENT_IDS.feedbackCard)?.dataset.kind).toBe('error');
    expect(writeClipboard).not.toHaveBeenCalled();
  });
});
