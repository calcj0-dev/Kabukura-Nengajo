// 入れ子の文言データから、. でつないだキー（例：start.heading）で文を引く

export type MessageTree = { [key: string]: string | MessageTree };

export function lookup(tree: MessageTree, key: string): string | undefined {
  let node: string | MessageTree | undefined = tree;
  for (const part of key.split('.')) node = typeof node === 'object' ? node[part] : undefined;
  return typeof node === 'string' ? node : undefined;
}
