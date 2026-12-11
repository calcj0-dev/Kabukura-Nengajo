// 1回分の状態（設計書 5.3）：答え・抱負（選んだもの、または自分で書いた言葉）・年賀状の形。メモリの中だけに持つ

import { config } from './data';
import { judge } from './core/judge';
import type { Answers } from './core/types';

export type Format = 'landscape' | 'postcard';

export const session = {
  answers: [] as Answers,
  resolution: config.resolutions[0]!,
  /** 自分で書いた抱負（整えたあと）。空でなければ、選んだ抱負より優先する */
  customText: '',
  format: 'landscape' as Format,
  reset(): void {
    this.answers = [];
    this.resolution = config.resolutions[0]!;
    this.customText = '';
    this.format = 'landscape';
  },
  get done(): boolean {
    return this.answers.length === config.questions.length;
  },
  get type(): string {
    return judge(this.answers, config.questions, config.types).type;
  },
};
