export const GROOM_NAME = 'Mithun';
export const BRIDE_NAME = 'Sanjalika';

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;

/** Combine prefix + name. "Dear" adds nothing here – the greeting already says "Dear". */
export function buildDisplayName(prefix: string, name: string): string {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) return '';
  if (prefix === 'Family') return `${n} and Family`;
  if (prefix === 'Dear' || !prefix) return n;
  return `${prefix} ${n}`;
}

export function buildInviteLink(displayName: string, base = window.location.origin): string {
  return `${base}/${encodeURIComponent(displayName)}`;
}

/** Guest display name from the URL: /{name} path, or legacy ?prefix=&name= query. */
export function getGuestFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  const qName = params.get('name');
  if (qName) return buildDisplayName(params.get('prefix') || 'Dear', qName);
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!seg || seg.includes('/') || seg.toLowerCase() === 'admin') return '';
  try {
    return decodeURIComponent(seg).trim();
  } catch {
    return '';
  }
}
