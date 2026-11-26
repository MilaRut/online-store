import { createElement } from '@/utils';
import { Icon } from '@/components/Icon';
import styles from '@/components/SocialLinks/SocialLinks.module.scss';

type SocialIcon = 'vk' | 'facebook' | 'instagram';

type SocialLink = {
  title: string;
  url: string;
  icon: SocialIcon;
};

type SocialLinksProps = {
  links: SocialLink[];
};

function SocialLinks({ links }: SocialLinksProps): HTMLUListElement {
  return createElement('ul', {
    className: styles.socialLinks,
    children: links.map((item) =>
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
export type { SocialLink, SocialLinksProps };
