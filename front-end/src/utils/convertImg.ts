export function bufferToBase64(buffer: any): string {
  if (!buffer || !buffer.data) return '';

  const binary = new Uint8Array(buffer.data).reduce((acc, byte) => acc + String.fromCharCode(byte), '');
  return `data:image/png;base64,${btoa(binary)}`;
}