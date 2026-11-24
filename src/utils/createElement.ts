type ElementOptions = {
  className?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  children?: (Node | string)[];
};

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

  if (options.children) {
    element.append(...options.children);
  }

  return element;
}

export { createElement };
