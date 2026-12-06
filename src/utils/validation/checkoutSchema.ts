import { z } from 'zod';

import { deliverySchema } from './deliverySchema';
import { feedbackSchema } from './feedbackSchema';

const checkoutSchema = z.object({
  name: feedbackSchema.shape.name,

  phone: deliverySchema.shape.phone,

  address: deliverySchema.shape.address,

  date: deliverySchema.shape.date,

  comment: z
    .string()
    .trim()
    .max(500, 'Комментарий не должен быть длиннее 500 символов')
    .optional()
    .or(z.literal('')),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export { checkoutSchema, type CheckoutFormData };
