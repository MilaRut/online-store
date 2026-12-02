import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .email('Укажите корректный email. Например: name@example.com')
  .max(254, 'Слишком длинный email');

export { emailSchema };
