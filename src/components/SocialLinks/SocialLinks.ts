import { Icon } from '@/components/Icon';
import { createElement } from '@/utils';

import styles from './SocialLinks.module.scss';

type SocialIcon = 'vk' | 'facebook' | 'instagram';

type SocialLink = {
  title: string;
  url: string;
  icon: SocialIcon;
};

const socialLinksData: SocialLink[] = [
  {
    title: 'ВКонтакте',
    url: '#',
    icon: 'vk',
  },
  {
    title: 'Facebook',
    url: '#',
    icon: 'facebook',
  },
  {
    title: 'Instagram',
    url: '#',
    icon: 'instagram',
  },
];

function SocialLinks(): HTMLUListElement {
  return createElement('ul', {
    className: styles.socialLinks,
    children: socialLinksData.map((item) =>
      createElement('li', {
        className: styles.socialLinks__item,
        children: [
          createElement('a', {
            attributes: {
              href: item.url,
              'aria-label': item.title,
            },
            className: styles.socialLinks__link,
            children: [
              Icon({
                name: item.icon,
                className: styles.socialLinks__icon,
              }),
            ],
          }),
        ],
      }),
    ),
  });
}

export { SocialLinks };
