interface Page {
  (container: HTMLElement): void;
}

interface Route {
  title: string;
  page: Page;
}

type Routes = Record<string, Route>;

export type { Page, Route, Routes };
