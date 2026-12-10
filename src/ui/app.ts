// 画面の切り替え（設計書 2章）。ページの読み込みは起こさない

export type ScreenName = 'start' | 'quiz' | 'cards' | 'reveal' | 'card';

export type App = {
  go(screen: ScreenName): void;
  readonly screen: ScreenName;
};

export type ScreenView = { el: HTMLElement; unmount?: () => void };
export type ScreenFactory = (app: App) => ScreenView;

export function createApp(root: HTMLElement, screens: Record<ScreenName, ScreenFactory>): App {
  let current: ScreenView | null = null;
  let name: ScreenName = 'start';
  const app: App = {
    get screen() {
      return name;
    },
    go(next) {
      current?.unmount?.();
      name = next;
      current = screens[next](app);
      root.replaceChildren(current.el);
      root.dataset.screen = next;
      window.scrollTo(0, 0);
    },
  };
  return app;
}
