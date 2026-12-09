const FLY_DURATION = 700;
const FLY_ARC_HEIGHT = 80;
const CART_ICON_OFFSET_X = -5;

const FLY_EASING = 'cubic-bezier(0.25, 0.6, 0.4, 1)';

function createFlyLayer(): HTMLElement {
  const layer = document.createElement('div');

  layer.setAttribute('popover', 'manual');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = [
    'position: fixed',
    'inset: 0',
    'width: 100vw',
    'height: 100vh',
    'margin: 0',
    'padding: 0',
    'overflow: visible',
    'border: 0',
    'background: transparent',
    'pointer-events: none',
  ].join(';');

  document.body.append(layer);

  if (typeof layer.showPopover === 'function') {
    try {
      layer.showPopover();
    } catch {
      layer.removeAttribute('popover');
    }
  } else {
    layer.removeAttribute('popover');
  }

  return layer;
}

function pulseCartButton(cartButton: HTMLElement): void {
  if (typeof cartButton.animate !== 'function') {
    return;
  }

  cartButton.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.12)', offset: 0.4 },
      { transform: 'scale(1)' },
    ],
    {
      duration: 280,
      easing: 'ease-out',
    },
  );
}

function flyToCart(sourceImage: HTMLImageElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const cartButton = document.querySelector<HTMLElement>('[data-header="cart"]');

  if (!cartButton || cartButton.hidden) {
    return;
  }

  const targetButton = cartButton;
  const sourceRect = sourceImage.getBoundingClientRect();
  const targetRect = targetButton.getBoundingClientRect();

  if (sourceRect.width === 0 || sourceRect.height === 0 || targetRect.width === 0) {
    return;
  }

  const layer = createFlyLayer();

  const image = document.createElement('img');

  image.src = sourceImage.currentSrc || sourceImage.src;
  image.alt = '';
  image.draggable = false;
  image.setAttribute('aria-hidden', 'true');

  Object.assign(image.style, {
    position: 'fixed',
    left: `${sourceRect.left}px`,
    top: `${sourceRect.top}px`,
    width: `${sourceRect.width}px`,
    height: `${sourceRect.height}px`,
    objectFit: 'contain',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  });

  layer.append(image);

  if (typeof image.animate !== 'function') {
    layer.remove();
    return;
  }

  const startCenterX = sourceRect.left + sourceRect.width / 2;
  const startCenterY = sourceRect.top + sourceRect.height / 2;
  const endCenterX = targetRect.left + targetRect.width / 2 + CART_ICON_OFFSET_X;
  const endCenterY = targetRect.top + targetRect.height / 2;

  const deltaX = endCenterX - startCenterX;
  const deltaY = endCenterY - startCenterY;
  const scale = (targetRect.height / sourceRect.height) * 0.6;

  const animation = image.animate(
    [
      {
        transform: 'translate(0, 0) scale(1)',
        opacity: 1,
        offset: 0,
      },
      {
        transform: `translate(${deltaX * 0.55}px, ${deltaY * 0.55 - FLY_ARC_HEIGHT}px) scale(0.55)`,
        opacity: 1,
        offset: 0.55,
      },
      {
        transform: `translate(${deltaX}px, ${deltaY}px) scale(${scale})`,
        opacity: 0.2,
        offset: 1,
      },
    ],
    {
      duration: FLY_DURATION,
      easing: FLY_EASING,
      fill: 'forwards',
    },
  );

  function cleanup(): void {
    layer.remove();
  }

  animation.addEventListener(
    'finish',
    () => {
      cleanup();
      pulseCartButton(targetButton);
    },
    { once: true },
  );
  animation.addEventListener('cancel', cleanup, { once: true });
}

export { flyToCart };
