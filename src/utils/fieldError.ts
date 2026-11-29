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

export { setFieldError };
export type { FieldRefs };
