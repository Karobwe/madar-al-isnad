import data from "./data/corpus.json";
export type Lang = "ar" | "fr" | "en";
export type Label = Record<Lang, string>;
export type Person = {
  id: string;
  name: Label;
  aliases: string[];
  assessment?: Label & { source: string };
};
export type Entry = {
  id: string;
  book: string;
  number: number | string;
  theme: string;
  title: Label;
  text: Label;
  chain: string[];
  source: string;
  chapter: Label;
};
export const corpus = data as unknown as {
  books: { id: string; name: Label }[];
  people: Person[];
  occurrences: Entry[];
};
export const person = (id: string) => corpus.people.find((p) => p.id === id)!;
export const book = (id: string) => corpus.books.find((b) => b.id === id)!;
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآ]/g, "ا")
    .toLowerCase();

const themesByNarrator = new Map<string, Set<string>>();
for (const occurrence of corpus.occurrences) {
  for (const id of occurrence.chain) {
    if (!themesByNarrator.has(id)) themesByNarrator.set(id, new Set());
    themesByNarrator.get(id)!.add(occurrence.theme);
  }
}
export const reportCount = (id: string) => themesByNarrator.get(id)?.size ?? 0;
