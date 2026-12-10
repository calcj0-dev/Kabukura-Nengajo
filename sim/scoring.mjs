// タイプ判定の参照実装（本番の src/core/judge.ts に移す）
// 答え（各問の選択肢の番号）ごとの点を足し、一番高いタイプ。同点は types の順で先のもの
export function judge(answers, questions, types) {
  const score = Object.fromEntries(types.map((t) => [t.id, 0]));
  answers.forEach((a, i) => { for (const [t, p] of Object.entries(questions[i].options[a].points)) score[t] += p; });
  let best = types[0].id;
  for (const t of types) if (score[t.id] > score[best]) best = t.id;
  return { type: best, score };
}
/** すべての答えの組み合わせ（各問 k 択） */
export function* allAnswers(n, k) { for (let x0 = 0; x0 < k ** n; x0++) { const a = []; let x = x0; for (let i = 0; i < n; i++) { a.push(x % k); x = Math.floor(x / k); } yield a; } }
