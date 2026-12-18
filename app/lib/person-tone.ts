// Each person in a split gets a color, picked by their position in the
// participants list. "You" are added first, so you're always peach.

export type PersonTone = { bg: string; fg: string };

export const PERSON_TONES: PersonTone[] = [
  { bg: "#FFD9BF", fg: "#5C2600" }, // peach
  { bg: "#D9E3FF", fg: "#1E3A99" }, // blue
  { bg: "#CDEFDD", fg: "#134A31" }, // mint
  { bg: "#E7DCFF", fg: "#4A2A8C" }, // lilac
  { bg: "#FFEFAA", fg: "#5E4700" }, // butter
  { bg: "#FFDCE3", fg: "#8A1F3B" }, // rose
];

export function personTone(index: number): PersonTone {
  const n = PERSON_TONES.length;
  return PERSON_TONES[((index % n) + n) % n];
}

/** Tone for a person by id, based on where they sit in the list. */
export function toneFor(
  participants: { localId: string }[],
  localId: string,
): PersonTone {
  return personTone(participants.findIndex((p) => p.localId === localId));
}
