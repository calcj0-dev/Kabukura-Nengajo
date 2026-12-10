import './style.css';
import { setLocale, t } from './i18n';
import { h } from './ui/dom';
import { APP_VERSION } from './version';

setLocale('ja');

// #1 の空ページ：右上にバージョンだけを出す。画面は #3 で作る
const root = document.querySelector<HTMLElement>('#app');
if (root) {
  root.append(
    h('div', { className: 'top-bar' }, [h('span', { className: 'version', text: t('start.version', { version: APP_VERSION }) })]),
  );
}
