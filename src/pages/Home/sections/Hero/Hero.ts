import { Button } from '@/components/Button';
import { SocialLinks } from '@/components/SocialLinks';
import { heroSlides } from '@/data/heroSlides';
import { createElement } from '@/utils';

import styles from './Hero.module.scss';

function Hero(): HTMLElement {
  const heroContent = createElement('div', {
    className: styles.hero__content,
    children: [
      createElement('h1', {
        className: styles.hero__title,
        textContent: 'Нежный пломбир с клубничным джемом',
      }),
      createElement('p', {
        className: styles.hero__description,
        textContent:
          'Натуральное мороженое из свежих сливок и молока с вкуснейшим клубничным джемом – это идеальный десерт для всей семьи.',
      }),
      Button({
        variant: 'primary',
        textContent: 'Заказать',
        className: styles.hero__button,
      }),
    ],
  });

  const mainImage = createElement('img', {
    className: styles.hero__slideImage,
    attributes: {
      src: heroSlides[0].image,
      alt: heroSlides[0].alt,
    },
  });

  const mainBackground = createElement('div', {
    className: styles.hero__slideBackground,
  });

  const prevButton = createElement('button', {
    className: `${styles.hero__arrow} ${styles['hero__arrow--prev']}`,
    attributes: {
      type: 'button',
      'aria-label': 'Предыдущий слайд',
    },
  });

  const nextButton = createElement('button', {
    className: `${styles.hero__arrow} ${styles['hero__arrow--next']}`,
    attributes: {
      type: 'button',
      'aria-label': 'Следующий слайд',
    },
  });

  const mainSlide = createElement('div', {
    className: styles.hero__slideMain,
    children: [mainBackground, mainImage, prevButton, nextButton],
  });

  const previewImages = [1, 2].map((index) => {
    const image = createElement('img', {
      className: styles.hero__previewImage,
      attributes: {
        src: heroSlides[index].image,
        alt: heroSlides[index].alt,
      },
    });

    const background = createElement('div', {
      className: styles.hero__previewBackground,
    });

    const preview = createElement('button', {
      className: styles.hero__preview,
      attributes: {
        type: 'button',
        'aria-label': `Показать ${heroSlides[index].alt}`,
      },
      children: [background, image],
    });

    return { preview, image };
  });

  const previews = createElement('div', {
    className: styles.hero__previews,
    children: previewImages.map(({ preview }) => preview),
  });

  const heroSlider = createElement('div', {
    className: styles.hero__slider,
    children: [mainSlide, previews],
  });

  const heroMain = createElement('div', {
    className: styles.hero__main,
    children: [heroContent, heroSlider],
  });

  const heroBottom = createElement('div', {
    className: styles.hero__bottom,
    children: [SocialLinks()],
  });

  const heroContainer = createElement('div', {
    className: 'container',
    children: [heroMain, heroBottom],
  });

  return createElement('section', {
    className: styles.hero,
    children: [heroContainer],
  });
}

export { Hero };
