import type { PriceRange } from '@/types';
import { createElement } from '@/utils';

import styles from './Range.module.scss';

import { Input } from '../Input';

type RangeElement = HTMLElement & {
  getValue(): { min: number; max: number };
  setValue(value: { min: number; max: number }): void;
};

function initRangeSlider(
  minInput: HTMLInputElement,
  maxInput: HTMLInputElement,
  minOutput: HTMLElement,
  maxOutput: HTMLElement,
  progress: HTMLElement,
): () => void {
  const MIN = Number(minInput.min);
  const MAX = Number(maxInput.max);

  const update = (): void => {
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

function Range({ min, max }: PriceRange): RangeElement {
  let minInput: HTMLInputElement | null = null;
  let maxInput: HTMLInputElement | null = null;

  const MIN = min;
  const MAX = max;

  const minOutput = createElement('span', {
    className: styles.range__minOutput,
    textContent: String(min),
  });

  const maxOutput = createElement('span', {
    className: styles.range__maxOutput,
    textContent: String(max),
  });

  const legend = createElement('div', {
    className: 'control-label',
    children: [
      createElement('span', { textContent: 'Цена: ' }),
      minOutput,
      createElement('span', { textContent: ' ₽' }),
      createElement('span', { textContent: ' - ' }),
      maxOutput,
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
    onInputCreated: (input) => {
      minInput = input;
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
    onInputCreated: (input) => {
      maxInput = input;
    },
  });

  if (!minInput || !maxInput) {
    throw new Error('Не удалось создать поля диапазона цены');
  }

  const minEl: HTMLInputElement = minInput;
  const maxEl: HTMLInputElement = maxInput;

  const update = initRangeSlider(minEl, maxEl, minOutput, maxOutput, progress);

  const rangeInputs = createElement('div', {
    className: styles.range__inputs,
    children: [minRange, maxRange],
  });

  const rangeWrapper = createElement('div', {
    className: styles.range__wrapper,
    children: [slider, rangeInputs],
  });

  const root: RangeElement = Object.assign(
    createElement('div', {
      className: styles.range,
      children: [legend, rangeWrapper],
    }),
    {
      getValue: () => ({
        min: Number(minEl.value),
        max: Number(maxEl.value),
      }),

      setValue: ({ min: nextMin, max: nextMax }: { min: number; max: number }) => {
        let clampedMin = Math.max(MIN, Math.min(MAX, nextMin));
        let clampedMax = Math.max(MIN, Math.min(MAX, nextMax));

        if (clampedMin > clampedMax) {
          [clampedMin, clampedMax] = [clampedMax, clampedMin];
        }

        minEl.value = String(clampedMin);
        maxEl.value = String(clampedMax);
        update();
      },
    },
  );

  return root;
}

export { Range };
export type { RangeElement };
