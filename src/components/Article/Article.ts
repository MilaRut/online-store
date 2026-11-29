import { createElement } from '@/utils';

import styles from './Article.module.scss';

type ArticleOptions = {
  imageSrc?: string;
  articleTitle: string;
  articleLink: string;
  linkText: string;
};

function Article({ imageSrc, articleTitle, articleLink, linkText }: ArticleOptions): HTMLElement {
  const children: HTMLElement[] = [];

  if (imageSrc) {
    children.push(
      createElement('img', {
        className: styles.article__image,
        attributes: {
          src: imageSrc,
          alt: linkText,
          width: '642',
          height: '436',
        },
      }),
    );
  }

  const title = createElement('h3', {
    textContent: articleTitle,
    className: styles.article__title,
  });

  const link = createElement('a', {
    className: styles.artlcie__link,
    textContent: linkText,
    attributes: {
      href: articleLink,
    },
  });

  children.push(title, link);

  const articleContent = createElement('div', {
    className: styles.article__content,
    children,
  });

  return createElement('article', {
    className: styles.article,
    children: [articleContent],
  });
}

export { Article };
