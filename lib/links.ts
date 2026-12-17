const MAX_HREF = 1800;

export function mailtoLink(subject: string, body: string): string | null {
  const href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return href.length > MAX_HREF ? null : href;
}

export function whatsappLink(body: string): string | null {
  const href = `https://wa.me/?text=${encodeURIComponent(body)}`;
  return href.length > MAX_HREF ? null : href;
}

export function wordCount(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}
