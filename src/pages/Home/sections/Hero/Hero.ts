import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { SocialLinks } from '@/components/SocialLinks';
import { heroSlides } from '@/data/heroSlides';
import { createElement } from '@/utils';

import styles from './Hero.module.scss';

const SLIDE_INTERVAL = 6000;
const TRANSITION_DURATION = 300;

function Hero(): HTMLElement {
  let currentIndex = 0;
  let slideTimeout: number | undefined;
  let transitionTimeout: number | undefined;
  let isAnimating = false;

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
        size: 'm',
        textContent: 'Заказать',
        className: styles.hero__button,
      }),
    ],
  });

  let mainImage = createElement('img', {
    className: styles.hero__slideImage,
    attributes: {
      src: heroSlides[0].image,
      alt: heroSlides[0].alt,
    },
  });

  let nextImage = createElement('img', {
    className: `${styles.hero__slideImage} ${styles['hero__slideImage--next']}`,
    attributes: {
      alt: '',
      'aria-hidden': 'true',
    },
  });

  const mainBackground = createElement('div', {
    className: styles.hero__slideBackground,
  });

  const progressTrack = Icon({
    name: 'progress-track',
    className: `${styles.hero__progress} ${styles.hero__progressTrack}`,
  });

  const progressCircle = Icon({
    name: 'progress-circle',
    className: `${styles.hero__progress} ${styles.hero__progressCircle}`,
  });

  progressCircle.style.setProperty('--progress-duration', `${SLIDE_INTERVAL}ms`);

  const prevButton = createElement('button', {
    className: `${styles.hero__arrow} ${styles['hero__arrow--prev']}`,
    attributes: {
      type: 'button',
      'aria-label': 'Предыдущий слайд',
    },
    children: [
      Icon({
        name: 'arrow-left',
        className: styles.hero__arrowIcon,
      }),
    ],
  });

  const nextButton = createElement('button', {
    className: `${styles.hero__arrow} ${styles['hero__arrow--next']}`,
    attributes: {
      type: 'button',
      'aria-label': 'Следующий слайд',
    },
    children: [
      Icon({
        name: 'arrow-right',
        className: styles.hero__arrowIcon,
      }),
    ],
  });

  const mainSlide = createElement('div', {
    className: styles.hero__slideMain,
    children: [
      mainBackground,
      progressTrack,
      progressCircle,
      mainImage,
      nextImage,
      prevButton,
      nextButton,
    ],
  });

  const previewImages = [1, 2].map((index) => {
    const slide = heroSlides[index % heroSlides.length];

    const image = createElement('img', {
      className: styles.hero__previewImage,
      attributes: {
        src: slide.image,
        alt: slide.alt,
      },
    });

    const background = createElement('div', {
      className: styles.hero__previewBackground,
    });

    const preview = createElement('button', {
      className: styles.hero__preview,
      attributes: {
        type: 'button',
        'aria-label': `Показать ${slide.alt}`,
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

  function updatePreviews(): void {
    previewImages.forEach(({ image, preview }, offset) => {
      const index = (currentIndex + offset + 1) % heroSlides.length;
      const slide = heroSlides[index];

      image.src = slide.image;
      image.alt = slide.alt;

      preview.setAttribute('aria-label', `Показать ${slide.alt}`);
    });
  }

  function startProgress(): void {
    progressCircle.classList.remove(styles['hero__progressCircle--active']);
    progressCircle.getBoundingClientRect();
    progressCircle.classList.add(styles['hero__progressCircle--active']);
  }

  function stopAutoplay(): void {
    if (slideTimeout !== undefined) {
      window.clearTimeout(slideTimeout);
      slideTimeout = undefined;
    }
  }

  function scheduleNextSlide(): void {
    stopAutoplay();

    slideTimeout = window.setTimeout(() => {
      if (!heroSection.isConnected) {
        stopAutoplay();
        return;
      }

      showSlide(currentIndex + 1, 1);
    }, SLIDE_INTERVAL);
  }

  function finishTransition(): void {
    mainImage.classList.remove(
      styles['hero__slideImage--exit-left'],
      styles['hero__slideImage--exit-right'],
    );

    nextImage.classList.remove(
      styles['hero__slideImage--next'],
      styles['hero__slideImage--enter'],
      styles['hero__slideImage--enter-from-left'],
      styles['hero__slideImage--enter-from-right'],
    );

    const previousImage = mainImage;
    mainImage = nextImage;
    nextImage = previousImage;

    mainImage.removeAttribute('aria-hidden');
    nextImage.setAttribute('aria-hidden', 'true');

    nextImage.classList.add(styles['hero__slideImage--next']);

    isAnimating = false;

    startProgress();
    scheduleNextSlide();
  }

  function showSlide(index: number, direction: -1 | 1): void {
    if (isAnimating || !heroSection.isConnected) {
      return;
    }

    const nextIndex = (index + heroSlides.length) % heroSlides.length;

    if (nextIndex === currentIndex) {
      return;
    }

    stopAutoplay();

    currentIndex = nextIndex;

    const slide = heroSlides[currentIndex];

    isAnimating = true;

    const outgoingImage = mainImage;
    const incomingImage = nextImage;

    incomingImage.src = slide.image;
    incomingImage.alt = slide.alt;

    updatePreviews();

    const exitClass =
      direction === 1
        ? styles['hero__slideImage--exit-left']
        : styles['hero__slideImage--exit-right'];

    const enterClass =
      direction === 1
        ? styles['hero__slideImage--enter-from-right']
        : styles['hero__slideImage--enter-from-left'];

    let isTransitionCompleted = false;

    function completeTransition(): void {
      if (isTransitionCompleted) {
        return;
      }

      isTransitionCompleted = true;

      outgoingImage.removeEventListener('transitionend', handleTransitionEnd);

      if (transitionTimeout !== undefined) {
        window.clearTimeout(transitionTimeout);
        transitionTimeout = undefined;
      }

      if (!heroSection.isConnected) {
        return;
      }

      finishTransition();
    }

    function handleTransitionEnd(event: TransitionEvent): void {
      if (event.target !== outgoingImage || event.propertyName !== 'transform') {
        return;
      }

      completeTransition();
    }

    outgoingImage.addEventListener('transitionend', handleTransitionEnd);

    outgoingImage.classList.add(exitClass);

    incomingImage.classList.remove(styles['hero__slideImage--next']);
    incomingImage.classList.add(enterClass);

    window.requestAnimationFrame(() => {
      if (!heroSection.isConnected || isTransitionCompleted) {
        return;
      }

      incomingImage.classList.remove(enterClass);
      incomingImage.classList.add(styles['hero__slideImage--enter']);
    });

    transitionTimeout = window.setTimeout(completeTransition, TRANSITION_DURATION + 100);
  }

  prevButton.addEventListener('click', () => {
    showSlide(currentIndex - 1, -1);
  });

  nextButton.addEventListener('click', () => {
    showSlide(currentIndex + 1, 1);
  });

  previewImages.forEach(({ preview }, offset) => {
    preview.addEventListener('click', () => {
      showSlide(currentIndex + offset + 1, 1);
    });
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

  const heroSection = createElement('section', {
    className: styles.hero,
    children: [heroContainer],
  });

  window.requestAnimationFrame(() => {
    if (!heroSection.isConnected) {
      return;
    }

    startProgress();
    scheduleNextSlide();
  });

  return heroSection;
}

export { Hero };
