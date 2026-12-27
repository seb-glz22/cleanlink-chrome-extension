import type { ClipboardErrorCode } from '../shared/types';

export interface ClipboardLike {
  readText?: () => Promise<string>;
  writeText?: (text: string) => Promise<void>;
}

export class ClipboardServiceError extends Error {
  readonly code: ClipboardErrorCode;

  constructor(code: ClipboardErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ClipboardServiceError';
    this.code = code;
  }
}

function getDefaultClipboard(): ClipboardLike | undefined {
  return typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
}

export async function readClipboardText(
  clipboard: ClipboardLike | undefined = getDefaultClipboard(),
): Promise<string> {
  if (!clipboard?.readText) {
    throw new ClipboardServiceError('API_UNAVAILABLE', 'Clipboard read API is unavailable.');
  }

  try {
    return await clipboard.readText();
  } catch (error) {
    throw new ClipboardServiceError('READ_FAILED', 'Failed to read text from clipboard.', {
      cause: error,
    });
  }
}

export async function writeClipboardText(
  text: string,
  clipboard: ClipboardLike | undefined = getDefaultClipboard(),
): Promise<void> {
  if (!clipboard?.writeText) {
    throw new ClipboardServiceError('API_UNAVAILABLE', 'Clipboard write API is unavailable.');
  }

  try {
    await clipboard.writeText(text);
  } catch (error) {
    throw new ClipboardServiceError('WRITE_FAILED', 'Failed to write text to clipboard.', {
      cause: error,
    });
  }
}
