'use client';

import { AuthField } from './form-controls';

export function PhoneField() {
  return (
    <AuthField
      label="Phone number (with country code)"
      name="phoneNumber"
      type="tel"
      autoComplete="tel"
      placeholder="+201234567890"
      pattern={'\\+[1-9][0-9]{1,14}'}
    />
  );
}

export function CodeField() {
  return (
    <AuthField
      label="Six-digit SMS code"
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={6}
    />
  );
}
