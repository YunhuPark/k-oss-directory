/** Treat external repository metadata and cached catalog links as untrusted. */
export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!/^https?:\/\//i.test(text) || /[\u0000-\u001f\u007f]/.test(text)) return null;
  try {
    const url = new URL(text);
    if (!['https:', 'http:'].includes(url.protocol) || !url.hostname || url.username || url.password) return null;
    return text;
  } catch {
    return null;
  }
}
