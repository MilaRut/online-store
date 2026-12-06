function formatPhone(value: string): string {
  const hasCountryCode = value.trim().startsWith('+7');

  let digits = value.replace(/\D/g, '');

  if (hasCountryCode) {
    digits = digits.slice(1);
  } else if (digits.length === 11 && /^[78]/.test(digits)) {
    digits = digits.slice(1);
  }

  digits = digits.slice(0, 10);

  let result = '+7';

  if (digits.length > 0) {
    result += ` ${digits.slice(0, 3)}`;
  }

  if (digits.length > 3) {
    result += ` ${digits.slice(3, 6)}`;
  }

  if (digits.length > 6) {
    result += `-${digits.slice(6, 8)}`;
  }

  if (digits.length > 8) {
    result += `-${digits.slice(8, 10)}`;
  }

  return result;
}

export { formatPhone };
