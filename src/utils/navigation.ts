type NavigationHandler = (link: HTMLAnchorElement, event: MouseEvent) => void;

let navigationHandler: NavigationHandler | null = null;

function setNavigationHandler(handler: NavigationHandler): void {
  navigationHandler = handler;
}

function bindInternalNavigation(link: HTMLAnchorElement): void {
  link.addEventListener('click', (event: MouseEvent) => {
    if (!navigationHandler) {
      return;
    }

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.metaKey ||
      (link.target && link.target !== '_self') ||
      link.hasAttribute('download')
    ) {
      return;
    }

    const url = new URL(link.href);

    if (url.origin !== window.location.origin) {
      return;
    }

    event.preventDefault();
    navigationHandler(link, event);
  });
}

export { bindInternalNavigation, setNavigationHandler };
