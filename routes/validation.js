import { rateLimit } from 'express-rate-limit';

export class FormError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
export function requireValue(valid, message, status) {
  if (!valid) throw new FormError(message, status);
}
export function stringField(value, label, min, max) {
  requireValue(typeof value === 'string', label + ' alanını kontrol edin.');
  const text = typeof value === 'string' ? value.trim().normalize('NFC') : '';
  requireValue(text.length >= min && text.length <= max && !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(text),
    `${label} için ${min}–${max} karakter girin.`);
  return text;
}
export function identity(body) {
  const name = stringField(body.name, 'Ad ve soyad', 2, 80);
  requireValue(/^[\p{L}\p{M} .’'-]+$/u.test(name) && /\p{L}/u.test(name), 'Lütfen geçerli bir ad girin.');
  const phone = stringField(body.phone, 'Telefon', 10, 24);
  requireValue(/^\+?[\d ()-]+$/.test(phone) && /^(?:(?:0|90)?[2-5]\d{9}|\+[1-9]\d{9,14})$/.test(phone.replace(/[ ()-]/g, '')),
    'Lütfen geçerli bir telefon numarası girin.');
  return { name, phone };
}
export function id(value) {
  const n = Number(value);
  requireValue(typeof value === 'string' && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(n), 'Geçersiz kayıt.');
  return n;
}
export const limiter = (limit, minutes = 15) => rateLimit({
  windowMs: minutes * 60_000, limit, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.' }
});
