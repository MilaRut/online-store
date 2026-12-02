import { z } from 'zod';

import { getTodayISO } from '@/utils/date';

function isRealDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return false;

  const [, year, month, day] = match;

  const date = new Date(Number(year), Number(month) - 1, Number(day));

  return (
    date.getFullYear() === Number(year) &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day)
  );
}

function isFutureOrToday(value: string): boolean {
  return value >= getTodayISO();
}

const deliverySchema = z.object({
  date: z
    .string()
    .trim()
    .refine(isRealDate, 'Выберите корректную дату')
    .refine(
      (value) => !isRealDate(value) || isFutureOrToday(value),
      'Эта дата уже прошла. Выберите сегодняшний или будущий день',
    ),

  phone: z
    .string()
    .trim()
    .regex(/^\+7 \d{3} \d{3}-\d{2}-\d{2}$/, 'Неверный номер'),

  address: z
    .string()
    .trim()
    .min(5, 'Короткий адрес')
    .max(200, 'Слишком длинный адрес')
    .refine((value) => /[a-zа-яё0-9]/i.test(value), 'Проверьте адрес'),
});

type DeliveryFormData = z.infer<typeof deliverySchema>;

export { deliverySchema };
export type { DeliveryFormData };
