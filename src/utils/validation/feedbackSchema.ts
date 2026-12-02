import { z } from 'zod';

import { emailSchema } from './emailSchema';

const feedbackSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Укажите имя и фамилию')
    .refine(
      (value) => value.split(/\s+/).length >= 2,
      'Укажите имя и фамилию. Например: Иванов Иван',
    )
    .max(60, 'Имя не должно быть длиннее 60 символов')
    .regex(/^[a-zа-яё\s'-]+$/i, 'Проверьте имя'),

  email: emailSchema,

  message: z
    .string()
    .trim()
    .min(10, 'Сообщение должно содержать не менее 10 символов')
    .max(1000, 'Сообщение не должно быть длиннее 1000 символов'),
});

type FeedbackFormData = z.infer<typeof feedbackSchema>;

export { feedbackSchema };
export type { FeedbackFormData };
