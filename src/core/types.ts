// config.json の形（設計書 4章）

export type TypeId = string;

export type Option = { id: string; points: Record<TypeId, number> };
export type Question = { id: string; options: Option[] };
/** art：そのタイプのひつじの絵（public/ からの位置） */
export type SheepType = { id: TypeId; art: string };
/** peek：答えごとに、カードの隅からのぞくひつじ（タイプの id。none は基本の絵） */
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
  /** base：スタート画面などの基本の絵。size：タイプの絵の大きさ（正方形） */
  art: { base: string; size: number };
  cardSizes: { landscape: Size; postcard: Size };
  nameInput: boolean;
  sounds: { enabledByDefault: boolean; select: string; flip: string; reveal: string; done: string };
  hashtag: string;
  storageKey: string;
  links: { portal: string; tameru: string; follow: string; vercelPrivacy: string };
};

/** 答え：各問で選んだ選択肢の番号（0〜3）。問の順に並ぶ */
export type Answers = number[];
