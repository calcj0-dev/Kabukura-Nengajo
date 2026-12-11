import './style.css';
import { initAnalytics } from './analytics';
import { unlockAudio } from './audio';
import { setLocale } from './i18n';
import { session } from './session';
import { createApp, type ScreenName } from './ui/app';
import { cardScreen } from './ui/screens/card';
import { cardsScreen } from './ui/screens/cards';
import { quizScreen } from './ui/screens/quiz';
import { revealScreen } from './ui/screens/reveal';
import { startScreen } from './ui/screens/start';

setLocale('ja');
initAnalytics();
// iOS では利用者が触ったときに音を鳴らせるようにする
document.addEventListener('pointerdown', unlockAudio, { capture: true });
document.addEventListener('keydown', unlockAudio, { capture: true });

const root = document.querySelector<HTMLElement>('#app');
if (root) {
  const app = createApp(root, { start: startScreen, quiz: quizScreen, cards: cardsScreen, reveal: revealScreen, card: cardScreen });
  app.go('start');

  // 開発用：?screen=reveal&a=3231013 のように、答えを入れて画面を直接開く（公開版では無視する）
  if (import.meta.env.DEV) {
    const q = new URLSearchParams(location.search);
    const a = q.get('a');
    if (a) session.answers = [...a].map(Number);
    const screen = q.get('screen') as ScreenName | null;
    if (screen) app.go(screen);
  }
}
