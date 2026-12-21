import { fieldsFor } from './requestFields';

// Only the form's own text fields are kept. Files are not uploaded.
export function cleanValues(service, kind, input) {
  const values = {};
  for (const field of fieldsFor(service, kind)) {
    if (field.type === 'file') continue;
    let value = String(input?.[field.key] ?? '').trim().slice(0, 200);
    if (field.key === 'pan') value = value.toUpperCase();
    const bad = value && ((field.options && !field.options.includes(value)) || (field.pattern && !new RegExp(`^(?:${field.pattern})$`).test(value)));
    if (field.type === 'number' && value && (!Number.isFinite(Number(value)) || Number(value) < (field.min ?? -Infinity) || Number(value) > (field.max ?? 1000000))) {
      return { error: `"${field.label}" must be ${field.min ?? 0} or more.` };
    }
    if (field.step === 1 && value && !Number.isInteger(Number(value))) return { error: `"${field.label}" must be a whole number.` };
    if ((field.required && !value) || bad) return { error: `Please check "${field.label}".` };
    if (value) values[field.key] = value;
  }
  return { values };
}
