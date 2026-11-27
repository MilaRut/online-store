import type { PriceRange } from '@/types';
import { createElement } from '@/utils';

import styles from './Range.module.scss';

import { Input } from '../Input';

function initRangeSlider(
  minInput: HTMLInputElement,
  maxInput: HTMLInputElement,
  minOutput: HTMLElement,
  maxOutput: HTMLElement,
  progress: HTMLElement,
) {
  const MIN = Number(minInput.min);
  const MAX = Number(maxInput.max);

  const update = () => {
    let min = Number(minInput.value);
    let max = Number(maxInput.value);

    if (min > max) {
      [min, max] = [max, min];
      minInput.value = String(min);
      maxInput.value = String(max);
    }

    minOutput.textContent = String(min);
    maxOutput.textContent = String(max);

    const left = ((min - MIN) / (MAX - MIN)) * 100;
    const right = ((max - MIN) / (MAX - MIN)) * 100;
    progress.style.left = `${left}%`;
    progress.style.right = `${100 - right}%`;
  };

  minInput.addEventListener('input', update);
  maxInput.addEventListener('input', update);
  update();

  return update;
}

function Range({ min, max }: PriceRange): HTMLElement {
  const legend = createElement('div', {
    className: styles.range__legend,
    children: [
      createElement('span', { textContent: 'Цена: ' }),
      createElement('span', { className: styles.range__minOutput, textContent: String(min) }),
      createElement('span', { textContent: ' ₽' }),
      createElement('span', { textContent: ' - ' }),
      createElement('span', { className: styles.range__maxOutput, textContent: String(max) }),
      createElement('span', { textContent: ' ₽' }),
    ],
  });

  const progress = createElement('div', {
    className: styles.range__progress,
  });

  const slider = createElement('div', {
    className: styles.range__slider,
    children: [progress],
  });

  const minRange = Input({
    type: 'range',
    attributes: {
      min: String(min),
      max: String(max),
      value: String(min),
      step: '1',
      id: 'range-min',
    },
  });

  const maxRange = Input({
    type: 'range',
    attributes: {
      min: String(min),
      max: String(max),
      value: String(max),
      step: '1',
      id: 'range-max',
    },
  });

  const minInput = minRange.querySelector<HTMLInputElement>('input')!;
  const maxInput = maxRange.querySelector<HTMLInputElement>('input')!;
  const minOutput = legend.querySelector<HTMLElement>(`.${styles.range__minOutput}`)!;
  const maxOutput = legend.querySelector<HTMLElement>(`.${styles.range__maxOutput}`)!;

  initRangeSlider(minInput, maxInput, minOutput, maxOutput, progress);

  const rangeInputs = createElement('div', {
    className: styles.range__inputs,
    children: [minRange, maxRange],
  });

  const rangeWrapper = createElement('div', {
    className: styles.range__wrapper,
    children: [slider, rangeInputs],
  });

  return createElement('div', {
    className: styles.range,
    children: [legend, rangeWrapper],
  });
}

export { Range };
