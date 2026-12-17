const letters: Record<string, string[]> = {
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  J: ["11111", "00010", "00010", "00010", "10010", "10010", "01100"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
};
const rows = Array.from({ length: 7 }, (_, row) =>
  "NEED JOB"
    .split("")
    .map((letter) => (letter === " " ? "000" : letters[letter][row]))
    .join("0"),
);

/** Color mask centered in the existing calendar; dates and counts are untouched. */
export function contributionArtLevel(
  week: number,
  weekday: number,
  weeks: number,
): number {
  const start = Math.max(0, Math.floor((weeks - rows[0].length) / 2));
  return rows[weekday]?.[week - start] === "1" ? 4 : 0;
}
