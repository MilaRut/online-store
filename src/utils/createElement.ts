import { bindInternalNavigation } from './navigation';

type ElementOptions = {
  className?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  children?: (Node | string)[];
};

const elementsById = new Map<string, HTMLElement>();

function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  options: ElementOptions = {},
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);

  if (options.className) {
    element.className = options.className;
  }

  if (options.textContent !== undefined) {
    element.textContent = options.textContent;
  }

  if (options.attributes) {
    Object.entries(options.attributes).forEach(([name, value]) => {
      element.setAttribute(name, value);
    });
  }

  if (element.id) {
    elementsById.set(element.id, element);
  }

  if (element instanceof HTMLAnchorElement) {
    bindInternalNavigation(element);
  }

  if (options.children) {
    element.append(...options.children);
  }

  return element;
}

function getRegisteredElement(id: string): HTMLElement | null {
  const element = elementsById.get(id);

  if (!element?.isConnected) {
    return null;
  }

  return element;
}

export { createElement, getRegisteredElement };
