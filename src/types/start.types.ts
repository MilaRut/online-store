type HowIcon =
  | 'typescript'
  | 'vite'
  | 'vitest'
  | 'eslint'
  | 'stylelint'
  | 'prettier'
  | 'husky'
  | 'sass'
  | 'github';

type HowItem = {
  title: string;
  icon?: HowIcon;
};

export type { HowItem };
