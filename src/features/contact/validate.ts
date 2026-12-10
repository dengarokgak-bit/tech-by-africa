export function isValidEmail(value: string): boolean {
  const v = value.trim();
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

export function cleanPhone(value: string): string {
  return value.replace(/[\s\-().]/g, "");
}

/** 7 to 15 digits with an optional leading +. Covers local (0712...) and international (+254...) numbers. */
export function isValidPhone(value: string): boolean {
  return /^\+?\d{7,15}$/.test(cleanPhone(value));
}

export function telHref(value: string): string {
  return `tel:${cleanPhone(value)}`;
}
