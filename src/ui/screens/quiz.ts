// S2 質問（設計書 1.1・1.2・2章）：1問ずつ。4択をタップすると0.2秒で次へ。「n/7」と［戻る］

import { track } from '../../analytics';
import { sfx } from '../../audio';
import { config } from '../../data';
import { t } from '../../i18n';
import { session } from '../../session';
import type { ScreenFactory } from '../app';
import { button, h } from '../dom';
import { topBar } from '../parts';

const NEXT_DELAY_MS = 200;

export const quizScreen: ScreenFactory = (app) => {
  let timer = 0;
  const back = button(t('quiz.back'), () => {
    clearTimeout(timer);
    if (session.answers.length === 0) app.go('start');
    else {
      session.answers.pop();
      render();
    }
  }, 'link back');
  const bar = topBar({ left: back });
  const body = h('div', { className: 'quiz-body' });
  const el = h('div', { className: 'screen quiz' }, [bar.el, body]);

  function render(): void {
    const i = session.answers.length;
    const q = config.questions[i]!;
    let locked = false;
    const options = q.options.map((o, oi) =>
      button(t(`questions.${q.id}.options.${o.id}`), () => {
        if (locked) return;
        locked = true;
        sfx.select();
        track('answer', { q: i + 1, option: oi });
        options[oi]!.classList.add('chosen');
        timer = window.setTimeout(() => {
          session.answers.push(oi);
          if (session.done) app.go('cards');
          else render();
        }, NEXT_DELAY_MS);
      }, 'btn btn-option'),
    );
    body.replaceChildren(
      h('p', { className: 'progress', text: t('quiz.progress', { n: i + 1 }) }),
      h('div', { className: 'progress-bar' }, [h('span', { attrs: { style: `width:${((i + 1) / config.questions.length) * 100}%` } })]),
      h('h2', { className: 'question', text: t(`questions.${q.id}.text`) }),
      h('div', { className: 'options' }, options),
    );
  }

  render();
  return {
    el,
    unmount: () => {
      clearTimeout(timer);
      bar.dispose();
    },
  };
};
