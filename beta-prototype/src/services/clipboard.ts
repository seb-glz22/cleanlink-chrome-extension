export async function readClipboardText(): Promise<string> {
  if (!navigator.clipboard?.readText) {
    throw new Error('La API del portapapeles no está disponible en este contexto.');
  }

  try {
    return await navigator.clipboard.readText();
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`No se pudo leer el portapapeles (${detail}).`);
  }
}

export async function writeClipboardText(text: string): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error('No es posible escribir en el portapapeles en este contexto.');
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`No se pudo actualizar el portapapeles (${detail}).`);
  }
}
