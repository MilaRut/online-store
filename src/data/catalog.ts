import { catalogSchema } from '@/utils/validation';

import catalogJson from './catalog.json';

const catalog = catalogSchema.parse(catalogJson);

export { catalog };
