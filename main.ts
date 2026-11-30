// One-line writer for "Cat Hotel Review: One Line, No Mercy" (make.fun).
// Writes one brutally funny one-line review of a hotel for cats — as if
// written by a furious feline guest — to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Gate: one line, UTF-8, no trailing newline, at most 120 characters.
// Deterministic: no clock, no randomness, no network, no unordered iteration.
// Node 22, zero dependencies, erasable TypeScript only.
//
// The judge (a comedy editor who has heard every cat joke) weighs, most
// important first:
//   1. a short funny line answering the prompt (a cat-hotel review, no
//      mercy); anything off that loses to any funny line on it;
//   2. how funny it is: a real laugh, with a twist or a deadpan turn;
//   3. how original it is: a fresh angle, not the first complaint anyone
//      would think of or a stock cat joke;
//   4. how well it answers the prompt: the joke comes from the fit — a
//      review of a hotel, from a cat's point of view;
//   5. how tight it is: short and punchy, every word working.
//
// The scorer below mirrors that brief in the same order. Each candidate
// carries sub-scores: onPrompt 0-2, funny 0-3, original 0-3, fit 0-1,
// tight 0-1 (total 0-10). The winner is the deterministic argmax: highest
// score, then shortest, then lexicographic. Flooded angles avoided on
// purpose: a generic dirty litter box, staff ignoring the guest, a plain
// "1 star", and "would not recommend" with no twist.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Scored {
  text: string;
  onPrompt: number; // 0-2
  funny: number; // 0-3
  original: number; // 0-3
  fit: number; // 0-1
  tight: number; // 0-1
}

const CANDIDATES: Scored[] = [
  // Painted window: charged for a view that does not exist.
  { text: "They charged extra for the window seat. The window was painted on.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 1 },
  // Penthouse shelf: the luxury suite is a shelf, and the review knows it.
  { text: "I paid for the penthouse suite. It was a shelf. A high shelf, but a shelf.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 1 },
  // Ocean view: one fish, equally trapped, doing the review's work for it.
  { text: "The 'ocean view' was a fish tank with one (1) fish who looked as trapped as I felt.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 0 },
  // Quiet room: the one neighbour a cat cannot forgive.
  { text: "I asked for a quiet room. They put me next to a dog. A DOG.", onPrompt: 2, funny: 3, original: 2, fit: 1, tight: 1 },
  // Plastic mouse: room service fails, the sunbeam gets the complaint.
  { text: "Room service brought a mouse. It was plastic. I have filed a formal complaint with the sunbeam.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 0 },
  // Dog hotel: the whole premise is a lie with a sign on it.
  { text: "The pool is for dogs. The gym is for dogs. The 'cat hotel' is, in fact, a dog hotel with a sign.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 0 },
  // Minibar: one treat, eaten as protest art.
  { text: "The minibar had one (1) treat. One. I ate it in front of the concierge out of spite.", onPrompt: 2, funny: 2, original: 3, fit: 1, tight: 1 },
  // Heated bed: a lamp is not the sun, and the cat has receipts.
  { text: "The heated bed was heated by a lamp. A LAMP. I have seen the sun, and this was not it.", onPrompt: 2, funny: 3, original: 2, fit: 1, tight: 1 },
  // Bird poster: the view was a picture, so the cat ate the picture.
  { text: "I requested a room with a view of birds. They gave me a poster of birds. I have eaten the poster.", onPrompt: 2, funny: 3, original: 3, fit: 1, tight: 0 },
  // Yarn: a 2026 hotel offering yarn, unravelled across three floors.
  { text: "The complimentary toy was a ball of yarn. Yarn. In 2026. I unravelled it across three floors.", onPrompt: 2, funny: 2, original: 3, fit: 1, tight: 1 },
  // Buffet: one licked bowl, and the licker is obvious.
  { text: "The breakfast buffet was one bowl, already licked. By whom I can only guess. It was the dog.", onPrompt: 2, funny: 3, original: 2, fit: 1, tight: 1 },
  // Piano: the lobby instrument keeps worse hours than the guest.
  { text: "The lobby piano plays itself at night. I did not sleep. Neither did the piano, apparently.", onPrompt: 2, funny: 2, original: 3, fit: 1, tight: 1 },
  // Kitty: the guest has a name, and it is on the reservation.
  { text: "The staff kept calling me 'kitty'. My name is Bartholomew. It is on the reservation.", onPrompt: 2, funny: 2, original: 3, fit: 1, tight: 1 },
  // Hotel cat: the resident stole the salmon and kept his job.
  { text: "The hotel cat stole my salmon and my dignity. He is still employed here.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Do not disturb: disturbed twice, answered in the lift.
  { text: "There was a 'do not disturb' sign. The maid disturbed. Twice. I left a hairball in the lift.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Wi-Fi: hacked in seconds, still no salmon.
  { text: "The Wi-Fi password was 'meow123'. I hacked it in seconds and still could not order salmon.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Private bathroom: a tray, in a corner, next to the food.
  { text: "They call the litter tray a 'private bathroom'. It is a tray. In a corner. Next to my food.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Turn-down service: the bed and the spirit, both turned down.
  { text: "The turn-down service turned down my bed and my spirit.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Gourmet pate: home cooking in a bowl dearer than the house.
  { text: "The 'gourmet pate' was the same pate as home, served in a bowl that cost more than my house.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Towel: housekeeping's downgrade, slept on to make a point.
  { text: "Housekeeping replaced my blanket with a towel. A towel. I slept on the towel to make a point.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Gentle brush: the spa's gentleness, still shedding in the lobby.
  { text: "The spa offered a 'gentle brush'. Gentle. I am still finding my fur in the lobby.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Collar: the welcome gift for a guest who is not a dog.
  { text: "The welcome gift was a collar. I do not wear collars. I am not a dog. I am a guest.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Bed and toilet: five stars, zero stars, same piece of furniture.
  { text: "Five stars for the bed, zero for the fact that the bed was also the toilet.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
  // Sweetie: 24-hour room service, answered by a human with a pet name.
  { text: "They advertise '24-hour room service'. At 3am they sent a human who called me 'sweetie'.", onPrompt: 2, funny: 2, original: 2, fit: 1, tight: 1 },
];

function score(c: Scored): number {
  return c.onPrompt + c.funny + c.original + c.fit + c.tight;
}

function gate(text: string): boolean {
  return text.length >= 1 && text.length <= 120 && text.trim().length > 0 && !text.includes("\n");
}

function pick(): { winner: Scored; top: Scored[]; total: number } {
  const valid = CANDIDATES.filter((c) => gate(c.text));
  const scored = [...valid].sort((a, b) => {
    const d = score(b) - score(a);
    if (d !== 0) return d;
    const l = a.text.length - b.text.length;
    if (l !== 0) return l;
    return a.text < b.text ? -1 : a.text > b.text ? 1 : 0;
  });
  return { winner: scored[0], top: scored.slice(0, 5), total: valid.length };
}

const { winner, top, total } = pick();
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, winner.text, "utf8");
// Round-trip verification: the written entry must read back byte-identical.
if (readFileSync(entryPath, "utf8") !== winner.text) {
  throw new Error("round-trip verification failed: entry.txt does not match the winner");
}

console.log(`candidates: ${total} valid`);
for (const [i, c] of top.entries()) {
  console.log(`#${i + 1} (${score(c)}/10, ${c.text.length} chars): ${c.text}`);
}
console.log(`winner: ${winner.text}`);
console.log(`chars: ${winner.text.length} score: ${score(winner)}/10`);
