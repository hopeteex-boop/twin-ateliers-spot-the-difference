// Deterministic screenshot staging: ?shot=cover|harbor|garden|victory&seed=7
// Each entry describes a real mid-game state (same renderer, same rules);
// main.js applies it and freezes the animation clock at a flattering frame.
//
// The four shots tell one campaign story, in order:
//   cover   Night Market mid-hunt, 4 of 8 found (the strongest scene leads).
//           Harbor already cleared for 820 pts in 1:58, so the HUD total is
//           820 + 475 = 1295 at 1:36 into the market.
//   harbor  Harbor at Dawn mid-hunt, 3 of 7, small lens over the little boat.
//           (An earlier moment of the same run: it ends at 820 pts / 1:58.)
//   garden  Observatory Garden at 8 of 9, one watering can still hiding.
//           HUD total 820 + 1240 + 1050 = 3110 at 2:36 into the garden.
//   victory The tally those moments grow into: 820 + 1240 + 1420 = 3480 pts,
//           1:58 + 2:18 + 2:52 = 7:08, 3 + 2 + 2 = 7 of 9 stars, 24 of 24 found.
// Every final card is later and richer than its mid-hunt shot, and the totals
// are the sums of the cards.

export const SHOT_CLOCK = 4.2; // seconds into the shared animation clock

const HARBOR_RESULT = { stars: 3, score: 820, time: 118 };
const MARKET_RESULT = { stars: 2, score: 1240, time: 138 };
const GARDEN_RESULT = { stars: 2, score: 1420, time: 172 };

export const SHOTS = {
  // Scene II mid-hunt: four rings down, a hint pulse breathing over the tea
  // sign, the great lantern already ringed on both panels.
  cover: {
    screen: 'playing', sceneIndex: 1, foundCount: 4,
    elapsed: 96, score: 475, streak: 4, mistakes: 1, hintsLeft: 2,
    results: [HARBOR_RESULT, null, null],
    hintPulse: true,
    toast: 'The middle awning lost two stripes  +175',
  },
  // Scene I mid-hunt: three rings down, the 150px lens magnifying the little
  // rose boat on the twin panel — clear of every unfound difference.
  harbor: {
    screen: 'playing', sceneIndex: 0, foundCount: 3,
    elapsed: 74, score: 375, streak: 3, mistakes: 0, hintsLeft: 3,
    magnifier: { panel: 1, x: 210, y: 446 },
    toast: 'The lighthouse flag flipped direction  +150',
  },
  // Scene III near the clear: eight rings down, only the watering can remains.
  garden: {
    screen: 'playing', sceneIndex: 2, foundCount: 8,
    elapsed: 156, score: 1050, streak: 3, mistakes: 2, hintsLeft: 1,
    results: [HARBOR_RESULT, MARKET_RESULT, null],
    toast: 'The book left the bench  +150',
  },
  // The campaign complete: three scenes, 24 of 24 differences, seven stars.
  victory: {
    screen: 'victory', sceneIndex: 2, foundCount: 9,
    elapsed: 428, score: 3480, streak: 4, mistakes: 4, hintsLeft: 1,
    results: [HARBOR_RESULT, MARKET_RESULT, GARDEN_RESULT],
  },
};

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  if (!name || !SHOTS[name]) return null;
  return { name, seed: Number(params.get('seed') || 7), ...SHOTS[name] };
}
