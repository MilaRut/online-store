import articleImg from '@/assets/article.webp';
import { Article } from '@/components/Article';
import { Subscription } from '@/components/Subscription';
import { createElement } from '@/utils';

import styles from './News.module.scss';

function News(): HTMLElement {
  const article = Article({
    imageSrc: articleImg,
    articleTitle: 'Новое в нашем блоге',
    articleLink: '#',
    linkText: '10 способов сервировки фруктовых щербетов к столу',
  });
  const subscription = Subscription();

  return createElement('section', {
    className: styles.news,
    children: [article, subscription],
  });
}

export { News };
