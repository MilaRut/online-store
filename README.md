# Online Store — учебный проект RSSchool Fullstack

Интернет-магазин на TypeScript + Vite с оптимизацией изображений, тестами и линтингом.

## Технологии

- **TypeScript** — типизация
- **Vite** — сборка и dev-сервер
- **Vitest** — юнит-тесты
- **ESLint + Stylelint + Prettier** — линтинг и форматирование
- **Husky + lint-staged** — pre-commit хуки
- **vite-imagetools** — оптимизация изображений (WebP, ресайз, качество)
- **vite-plugin-svg-spritemap + SVGO** — сборка и оптимизация SVG-спрайта
- **SCSS** — стили

---

## Команды

| Команда                 | Описание                                              |
| ----------------------- | ----------------------------------------------------- |
| `npm run dev`           | Запуск dev-сервера (порт 3000, автооткрытие браузера) |
| `npm run build`         | Продакшн-сборка в `dist/` (TS проверка + Vite build)  |
| `npm run preview`       | Локальный предпросмотр продакшн-сборки                |
| `npm run test`          | Запуск тестов (один раз, CI-режим)                    |
| `npm run test:watch`    | Тесты в watch-режиме                                  |
| `npm run test:coverage` | Тесты с покрытием кода (HTML-отчёт)                   |
| `npm run lint`          | Проверка ESLint + Stylelint                           |
| `npm run lint:fix`      | Автоисправление ошибок линтера                        |
| `npm run format`        | Форматирование Prettier                               |
| `npm run format:check`  | Проверка форматирования                               |

---

## Структура проекта

```
src/
├── assets/          # изображения (обрабатываются imagetools)
│   └── icons/       # SVG-иконки для спрайта
├── components/      # переиспользуемые UI-компоненты
├── pages/           # страницы приложения
├── router/          # маршрутизация
└── styles/          # глобальные стили, переменные
public/              # статические файлы (не обрабатываются)
```

---

## Работа со стилями

### Структура

```
src/styles/
├── variables.scss    # SCSS-переменные (цвета, шрифты, отступы)
├── mixins.scss       # Миксины (@mixin font, @mixin hover, @mixin vp-*)
├── reset.scss        # Глобальный reset/нормализация
└── base.scss         # Базовые стили (шрифты, типографика)
```

### Подключение в компонентах

Каждый компонент/страница имеет свой `.module.scss` файл. В TS-файле импортируйте модуль и используйте классы через объект `styles`:

```ts
import styles from '@/pages/Start/Start.module.scss';

const title = createElement('h1', {
  textContent: 'Заголовок',
  className: styles.hero__title, // CSS-модуль
});
```

### Использование переменных и миксинов

В `.module.scss` подключайте переменные и миксины через `@use`:

```scss
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.hero__title {
  @include font($ff-base, 600, $fz-default, 1.5);
  color: $color-default-black;
}
```

### Доступные миксины

| Миксин                                  | Описание                                              |
| --------------------------------------- | ----------------------------------------------------- |
| `@include font($ff, $weight, $fs, $lh)` | Шрифт: семейство, вес, размер, line-height            |
| `@include hover { ... }`                | Стили для hover (с проверкой `@media (hover: hover)`) |
| `@include focus { ... }`                | Стили для focus-visible                               |
| `@include active { ... }`               | Стили для active                                      |
| `@include vp-375 { ... }`               | Адаптив от 375px (mobile-first)                       |
| `@include vp-768 { ... }`               | Адаптив от 768px                                      |
| `@include vp-1024 { ... }`              | Адаптив от 1024px                                     |
| `@include vp-1280 { ... }`              | Адаптив от 1280px                                     |
| `@include vp-1440 { ... }`              | Адаптив от 1440px                                     |
| `@include vp-1920 { ... }`              | Адаптив от 1920px                                     |

---

## SVG-спрайт

Иконки из `src/assets/icons/*.svg` собираются в один спрайт плагином `@spiriit/vite-plugin-svg-spritemap` и оптимизируются SVGO.

Чтобы добавить иконку, положите файл в `src/assets/icons/`: имя файла станет id символа (`cart.svg` → `#sprite-cart`).

В компонентах используйте `Icon`:

```ts
import { Icon } from '@/components/Icon';

Icon({ name: 'cart', className: styles.cartIcon });
Icon({ name: 'cart', label: 'Корзина' }); // если иконка несёт смысл
```

Размер задаётся через `font-size` (по умолчанию `1em`). Плагин сам подставляет URL спрайта с учётом `base`: в dev — `/__spritemap`, в продакшене — `/online-store/assets/spritemap.<hash>.svg`.

---

## Работа с изображениями (vite-imagetools)

Изображения в `src/assets` автоматически конвертируются в **WebP** с **quality 80%**.

### Использование

**TypeScript/JS:**

```ts
import logo from '@/assets/logo.png'; // auto WebP q80
import hero from '@/assets/hero.jpg?w=800'; // override: resize 800px
```

**CSS:**

```css
.hero {
  background-image: url('@/assets/banner.jpg'); /* auto WebP q80 */
}
```

> ⚠️ Файлы в `public/` **не обрабатываются** — исходники кладите в `src/assets`.

### Доступные директивы (добавляются к URL импорта)

| Параметр  | Пример         | Описание                              |
| --------- | -------------- | ------------------------------------- |
| `format`  | `?format=webp` | Формат выхода (webp, avif, jpeg, png) |
| `quality` | `?quality=80`  | Качество 1–100                        |
| `w` / `h` | `?w=400&h=300` | Ресайз                                |
| `fit`     | `?fit=cover`   | cover, contain, fill, inside, outside |
| `as`      | `?as=picture`  | Вернуть `<picture>` с srcset          |

---

## Git hooks (Husky)

При коммите автоматически запускаются:

- `lint-staged` — линтинг и форматирование только изменённых файлов
- `commitlint` — проверка сообщения коммита (Conventional Commits)

Формат коммита: `type(scope): description`

- `feat` — новая фича
- `fix` — багфикс
- `chore` — настройка, зависимости
- `refactor` — рефакторинг
- `docs` — документация
- `test` — тесты
- `style` — форматирование

---

## Требования

- Node.js ≥ 18
- npm ≥ 9

Установка зависимостей:

```bash
npm ci
```
