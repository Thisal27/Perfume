// Form validation rules shared by the website (src/) and the API (server/).
// Each function returns an error message, or '' when the value is valid.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Sri Lankan mobile: 07XXXXXXXX or +947XXXXXXXX (spaces/dashes allowed).
const LK_PHONE_RE = /^(?:\+94|0094|0)7\d{8}$/;

export function validateEmail(email = '') {
  if (!email.trim()) return 'Please enter your email address.';
  if (!EMAIL_RE.test(email.trim())) return 'Please enter a valid email address.';
  return '';
}

export function validatePhone(phone = '') {
  if (!phone.trim()) return 'Please enter your mobile number.';
  if (!LK_PHONE_RE.test(phone.replace(/[\s-]/g, ''))) return 'Enter a Sri Lankan mobile number, e.g. 077 123 4567.';
  return '';
}

export function validatePassword(password = '') {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Use a mix of letters and numbers.';
  return '';
}

export const normaliseEmail = (email = '') => email.trim().toLowerCase();
