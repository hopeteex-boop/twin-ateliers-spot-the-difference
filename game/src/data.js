// Scene catalogue for The Twin Ateliers.
// Every difference is data: a centre in panel coordinates (606 x 548), a generous
// hit radius, and a label used for the found toast. The painters read the same ids
// to decide which variant of an element the right-hand panel shows, so the two
// pictures can never drift apart anywhere else.

export const PANEL_W = 606;
export const PANEL_H = 548;

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    subtitle: 'Scene I · the fishing quay wakes up',
    accent: '#e4572e',
    parSeconds: 150,
    diffs: [
      { id: 'sun',        x: 498, y: 78,  r: 44, label: 'The sun lost its rays' },
      { id: 'gull',       x: 306, y: 92,  r: 34, label: 'A gull has flown off' },
      { id: 'flag',       x: 96,  y: 94,  r: 36, label: 'The lighthouse flag flipped direction' },
      { id: 'bunting',    x: 276, y: 222, r: 36, label: 'A bunting pennant is missing' },
      { id: 'window',     x: 194, y: 329, r: 34, label: 'A cottage window went dark' },
      { id: 'sail',       x: 452, y: 360, r: 44, label: 'The big sail lost its stripe' },
      { id: 'barrel',     x: 528, y: 502, r: 40, label: 'An extra barrel appeared' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    subtitle: 'Scene II · lanterns, spice jars and one cat',
    accent: '#c73e5a',
    parSeconds: 180,
    diffs: [
      { id: 'moon',    x: 516, y: 72,  r: 40, label: 'The moon turned full' },
      { id: 'lantern', x: 88,  y: 158, r: 40, label: 'The great lantern changed colour' },
      { id: 'bulbs',   x: 374, y: 129, r: 36, label: 'A string-light bulb is out' },
      { id: 'awning',  x: 306, y: 228, r: 44, label: 'The middle awning lost two stripes' },
      { id: 'sign',    x: 150, y: 295, r: 38, label: 'The tea sign now says pie' },
      { id: 'parasol', x: 500, y: 288, r: 42, label: 'The parasol lost its spots' },
      { id: 'jars',    x: 128, y: 486, r: 42, label: 'The tall jar changed colour' },
      { id: 'cat',     x: 452, y: 462, r: 42, label: 'The market cat wandered off' },
    ],
  },
  {
    id: 'garden',
    name: 'Observatory Garden',
    subtitle: 'Scene III · fireflies over the flower beds',
    accent: '#2e7d6b',
    parSeconds: 210,
    diffs: [
      { id: 'star',      x: 487, y: 84,  r: 50, label: 'The bright star moved house' },
      { id: 'finial',    x: 300, y: 112, r: 34, label: 'The dome finial vanished' },
      { id: 'telescope', x: 392, y: 214, r: 42, label: 'The telescope changed colour' },
      { id: 'apples',    x: 92,  y: 282, r: 44, label: 'Three apples have vanished' },
      { id: 'gate',      x: 238, y: 404, r: 40, label: 'The garden gate swung open' },
      { id: 'lantern',   x: 528, y: 392, r: 38, label: 'The path lantern went out' },
      { id: 'flowers',   x: 128, y: 486, r: 42, label: 'The tulips changed colour' },
      { id: 'bench',     x: 404, y: 470, r: 44, label: 'The book left the bench' },
      { id: 'can',       x: 282, y: 500, r: 36, label: 'The watering can changed colour' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}
