import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { books, people, occurrences } = JSON.parse(
  readFileSync(new URL("./src/data/corpus.json", import.meta.url)),
);
for (const rows of [books, people, occurrences])
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
for (const entry of occurrences) {
  assert(books.some((b) => b.id === entry.book));
  assert(
    entry.chain.length > 1 &&
      entry.chain.every((id) => people.some((p) => p.id === id)),
  );
  assert(new URL(entry.source).protocol === "https:");
  for (const label of [entry.title, entry.text, entry.chapter])
    for (const l of ["ar", "en", "fr"]) assert(label[l]?.trim());
}
console.log(
  occurrences.length +
    " occurrences, " +
    people.length +
    " narrators, " +
    books.length +
    " collections",
);
for (const p of people) {
  for (const l of ["ar", "en", "fr"])
    assert(p.name[l] && (!p.assessment || p.assessment[l]));
  if (p.assessment)
    assert.equal(new URL(p.assessment.source).protocol, "https:");
}
assert(occurrences.every((x) => x.translationCredit && x.edition));
