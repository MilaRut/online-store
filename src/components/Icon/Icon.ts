import styles from '@/components/Icon/Icon.module.scss';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const SPRITE_URL = '/__spritemap';

type IconOptions = {
  name: string;
  className?: string;
  label?: string;
};

function Icon({ name, className, label }: IconOptions): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');

  svg.setAttribute('class', [styles.icon, className].filter(Boolean).join(' '));
  svg.setAttribute('focusable', 'false');

  if (label) {
    svg.setAttribute('role', 'img');

    const title = document.createElementNS(SVG_NAMESPACE, 'title');
    title.textContent = label;
    svg.append(title);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }

  const use = document.createElementNS(SVG_NAMESPACE, 'use');
  use.setAttribute('href', `${SPRITE_URL}#sprite-${name}`);
  svg.append(use);

  return svg;
}

export { Icon };
export type { IconOptions };
