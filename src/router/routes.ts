import type { Routes } from '@/types';

import { Home } from '@/pages/Home';
import { Catalog } from '@/pages/Catalog';
import { NotFound } from '@/pages/NotFound';
import { Start } from '@/pages/Start';

export const routes: Routes = {
  '/': {
    title: 'Online-store | Стартовая страница',
    page: Start,
  },

  '/home': {
    title: 'Online-store | Главная',
    page: Home,
  },

  '/catalog': {
    title: 'Online-store | Каталог',
    page: Catalog,
  },

  '*': {
    title: 'Online-store | Страница не найдена',
    page: NotFound,
  },
};
