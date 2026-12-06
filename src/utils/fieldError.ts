import type { z } from 'zod';

type FieldRefs = {
  input: HTMLInputElement | HTMLTextAreaElement;
  error: HTMLElement;
};

function setFieldError({ input, error }: FieldRefs, message: string): void {
  error.textContent = message;
  error.style.visibility = message ? 'visible' : 'hidden';
  error.setAttribute('aria-hidden', String(!message));

  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function clearFieldErrors<T extends string>(
  fields: Record<T, FieldRefs>,
  fieldNames: readonly T[],
): void {
  fieldNames.forEach((name) => {
    setFieldError(fields[name], '');
  });
}

function applyFieldErrors<T extends string>(
  fields: Record<T, FieldRefs>,
  fieldNames: readonly T[],
  issues: readonly z.core.$ZodIssue[],
): void {
  clearFieldErrors(fields, fieldNames);

  fieldNames.forEach((name) => {
    const issue = issues.find((item) => item.path[0] === name);

    if (issue) {
      setFieldError(fields[name], issue.message);
    }
  });

  const firstInvalidField = fieldNames.find(
    (name) => fields[name].input.getAttribute('aria-invalid') === 'true',
  );

  if (firstInvalidField) {
    fields[firstInvalidField].input.focus();
  }
}

export { setFieldError, clearFieldErrors, applyFieldErrors, type FieldRefs };
