const localProductImages = import.meta.glob<string>('../assets/products/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
  query: '?url',
});

const imagesByFileName = new Map(
  Object.entries(localProductImages).map(([path, url]) => {
    const fileName = path.split('/').pop() ?? path;

    return [fileName.replace(/\.[^.]+$/, ''), url];
  }),
);

function isExternalImage(image: string): boolean {
  return /^(?:https?:|data:|blob:|\/)/i.test(image);
}

/**
 * Возвращает готовый URL изображения товара.
 *
 * Поддерживает абсолютные ссылки (бэкенд), пути из public и короткие пути
 * локального JSON вида `img/01.jpg`, сопоставляя их с ассетами `01.webp`.
 */
function resolveProductImage(image: string): string {
  if (!image) {
    return '';
  }

  if (isExternalImage(image)) {
    return image;
  }

  const fileName = image.split('/').pop() ?? image;
  const key = fileName.replace(/\.[^.]+$/, '');

  return imagesByFileName.get(key) ?? image;
}

export { resolveProductImage };
