/** Example questions for the Ask page. Each must be answerable from the facts (lib/ask/facts.ts). */
export const SUGGESTIONS = [
  "What AI work has Lhiam shipped?",
  "What did Lhiam do on Umamin?",
  "Which stack does Lhiam use most?",
  "How does Art N Me keep AI from setting prices?",
  "What did Lhiam build at Negros Power?",
  "What is Eclipse, and what does Lhiam do on it?",
  "How does Eclipse Web sync with the game?",
  "What did Lhiam lead at GDG on Campus?",
  "Has Lhiam worked with C++?",
  "Where did Lhiam study?",
  "Which projects use Three.js?",
  "How can I contact Lhiam?",
];

/** `count` different suggestions in random order. */
export function pickSuggestions(count = 3, random: () => number = Math.random): string[] {
  const pool = [...SUGGESTIONS];
  return Array.from({ length: count }, () => pool.splice(Math.floor(random() * pool.length), 1)[0]);
}
