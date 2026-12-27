import { describe, expect, it, vi } from 'vitest';
import {
  ClipboardServiceError,
  readClipboardText,
  writeClipboardText,
} from '../../src/services/clipboard-service';

describe('clipboard-service', () => {
  it('lee texto del portapapeles correctamente', async () => {
    const readText = vi.fn().mockResolvedValue('https://example.com/?utm_source=test');
    const result = await readClipboardText({ readText });

    expect(result).toBe('https://example.com/?utm_source=test');
    expect(readText).toHaveBeenCalledTimes(1);
  });

  it('escribe texto en el portapapeles correctamente', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    await writeClipboardText('https://example.com/', { writeText });

    expect(writeText).toHaveBeenCalledWith('https://example.com/');
  });

  it('lanza API_UNAVAILABLE si falta la API del portapapeles', async () => {
    await expect(readClipboardText(undefined)).rejects.toMatchObject({
      name: 'ClipboardServiceError',
      code: 'API_UNAVAILABLE',
    });

    await expect(writeClipboardText('https://example.com/', {})).rejects.toMatchObject({
      name: 'ClipboardServiceError',
      code: 'API_UNAVAILABLE',
    });
  });

  it('lanza READ_FAILED y WRITE_FAILED preservando causa cuando falla el navegador', async () => {
    const readError = new Error('Permission denied');
    await expect(
      readClipboardText({ readText: vi.fn().mockRejectedValue(readError) }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof ClipboardServiceError &&
        err.code === 'READ_FAILED' &&
        err.cause === readError,
    );

    const writeError = new Error('Document not focused');
    await expect(
      writeClipboardText('https://example.com/', {
        writeText: vi.fn().mockRejectedValue(writeError),
      }),
    ).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof ClipboardServiceError &&
        err.code === 'WRITE_FAILED' &&
        err.cause === writeError,
    );
  });
});
