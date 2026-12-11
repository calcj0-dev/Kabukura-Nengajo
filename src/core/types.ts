// config.json の形（設計書 4章）

export type TypeId = string;

export type Option = { id: string; points: Record<TypeId, number> };
export type Question = { id: string; options: Option[] };
export type SheepType = { id: TypeId; art: string; prop: string };
/** peek：答えごとに、カードの隅からのぞくひつじの小物（タイプの id。none は小物なし） */
export type Card = { id: string; fromQuestion: string; peek: Record<string, string> };
export type Size = { w: number; h: number; use: string };

export type Config = {
  version: number;
  year: { looksBack: number; newYear: number; zodiac: string };
  questions: Question[];
  types: SheepType[];
  tieBreak: string;
  cards: Card[];
  resolutions: string[];
  customResolution: { maxLength: number };
  art: { sheep_base: string; sheep_lost: string; lostUsesOriginal: boolean };
  cardSizes: { landscape: Size; postcard: Size };
  nameInput: boolean;
  sounds: { enabledByDefault: boolean; select: string; flip: string; reveal: string; done: string };
  hashtag: string;
  storageKey: string;
  links: { portal: string; tameru: string; follow: string; vercelPrivacy: string };
};

/** 答え：各問で選んだ選択肢の番号（0〜3）。問の順に並ぶ */
export type Answers = number[];
