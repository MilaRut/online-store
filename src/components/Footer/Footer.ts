import { createElement } from '@/utils';
import styles from '@/components/Footer/Footer.module.scss';
import { Icon } from '@/components/Icon';

function Footer(): HTMLElement {
  const socialsData = [
    {
      title: 'ВКонтакте',
      icon: 'vk',
    },
    {
      title: 'Facebook',
      icon: 'facebook',
    },
    {
      title: 'Instagram',
      icon: 'instagram',
    },
  ];

  const footerSocials = createElement('ul', {
    className: styles.footer__socials,
    children: socialsData.map((item) =>
      createElement('li', {
        className: styles.footer__socialsItem,
        children: [
          createElement('a', {
            attributes: {
              href: '#',
              ['aria-label']: item.title,
            },
            className: styles.footer__socialsLink,
            children: [Icon({ name: item.icon, className: styles.footer__socialsIcon })],
          }),
        ],
      }),
    ),
  });

  const footerLinks = createElement('nav', {
    className: styles.footer__nav,
    children: [
      createElement('a', { attributes: { href: '#' }, textContent: 'Для поставщиков' }),
      createElement('a', { attributes: { href: '#' }, textContent: 'О производстве' }),
      createElement('a', { attributes: { href: '#' }, textContent: 'Наши документы' }),
      createElement('a', { attributes: { href: '#' }, textContent: 'Экологические стандарты' }),
    ],
  });

  const copyrightData = [
    {
      title: 'MilaRut',
      link: 'https://github.com/MilaRut/',
      icon: 'github',
    },
    {
      title: 'everysecounts',
      link: 'https://github.com/everysecounts',
      icon: 'github',
    },
  ];

  const footerCopyrightLinks = createElement('div', {
    className: styles.footer__copyrightLinks,
    children: copyrightData.map((item) =>
      createElement('a', {
        className: styles.footer__copyrightLink,
        attributes: {
          href: item.link,
          target: '_blank',
          rel: 'noreferrer',
        },
        children: [Icon({ name: item.icon }), createElement('span', { textContent: item.title })],
      }),
    ),
  });

  const footerCopyright = createElement('div', {
    className: styles.footer__copyright,
    children: [
      footerCopyrightLinks,
      createElement('p', {
        className: styles.footer__copyrightText,
        textContent: 'Разработано в 2026 году ©',
      }),
    ],
  });

  const footerContainer = createElement('div', {
    className: 'container',
    children: [footerSocials, footerLinks, footerCopyright],
  });

  return createElement('footer', {
    className: styles.footer,
    children: [footerContainer],
    attributes: {
      id: 'footer',
    },
  });
}

export { Footer };
