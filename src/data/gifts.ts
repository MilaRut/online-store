import marshmallowImage from '@/assets/marshmallow.webp';
import raspberryJamImage from '@/assets/raspberry.webp';

const GIFT_PROMOTIONS = {
  raspberryJam: {
    id: 'raspberry-jam',
    name: 'Малиновое варенье',
    description: 'При покупке 2 кг фруктового мороженого',
    image: raspberryJamImage,
    category: 'fruit',
    requiredQuantity: 20,
  },
  marshmallow: {
    id: 'marshmallow',
    name: 'Зефирки',
    description: 'При покупке 2 кг пломбира',
    image: marshmallowImage,
    category: 'plombir',
    requiredQuantity: 20,
  },
} as const;

type Gift = (typeof GIFT_PROMOTIONS)[keyof typeof GIFT_PROMOTIONS];

export { GIFT_PROMOTIONS };
export type { Gift };
