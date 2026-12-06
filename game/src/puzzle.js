// puzzle.js — the story's puzzle state machine for The Lighthouse Keeper.
// One chain, told by the story, never combine-everything-with-everything:
// read the letter → take the oil can → fill the lamp → light it with
// matches → guide the Merry Widow home. Miso the cat remembers kindness.

// gameState is the single source of truth for puzzle progress.
export const gameState = {
  letterRead: false,
  hasOilCan: false,
  lampOiled: false,
  lampLit: false,
  catFed: false,
  catPetted: false,
  boatHome: false,
  won: false,
  selectedItem: null,
};

// objectiveText tells the player (and the HUD) what to do next.
export function objectiveText(state) {
  if (state.won) return "Log the night — one boat home.";
  if (state.lampLit) return "Watch the beam guide the Merry Widow home.";
  if (state.lampOiled) return "Light the lamp with your matches.";
  if (state.hasOilCan) return "Fill the brass lamp with oil.";
  if (state.letterRead) return "Take the oil can from the drum.";
  return "Read the old letter.";
}

// readOldLetter: the letter says the mail boat comes tonight and needs
// the light. Returns the dialogue key to speak.
export function readOldLetter(state) {
  if (state.letterRead) return "letterAgain";
  state.letterRead = true;
  return "letter";
}

// takeOilCan: the drum gives up its oil can. The keeper now carries it.
export function takeOilCan(state) {
  if (state.hasOilCan) return "drumEmpty";
  state.hasOilCan = true;
  return "takeOil";
}

// fillLampWithOil: oil glugs into the brass lamp. Needs the oil can.
export function fillLampWithOil(state) {
  if (state.lampLit) return "lampLit";
  if (state.lampOiled) return "fillLamp";
  if (!state.hasOilCan) return "lampDry";
  state.lampOiled = true;
  return "fillLamp";
}

// lightLampWithMatches: the match catches only when the lamp holds oil.
// Lights the lamp, starts the beam, and sends the boat home.
export function lightLampWithMatches(state) {
  if (state.lampLit) return "lampLit";
  if (!state.lampOiled) return "matchesDry";
  state.lampLit = true;
  return "lightLamp";
}

// petCatWhoRemembers: the first click shares the keeper's fish; every
// later click is remembered — Miso purrs and follows the keeper.
export function petCatWhoRemembers(state) {
  if (!state.catFed) {
    state.catFed = true;
    state.catPetted = true;
    return "catFirst";
  }
  state.catPetted = true;
  return "catRemembers";
}

// guideMailBoatHome: once the lamp burns, the Merry Widow rounds the
// point and comes safely home. The night is won.
export function guideMailBoatHome(state) {
  if (state.boatHome) return "boatHome";
  state.boatHome = true;
  state.won = true;
  return "boatHome";
}

// wrongUseDialogue picks the sensible story reply for a wrong pairing.
export function wrongUseDialogue(state, itemId, hotspotId) {
  if (itemId === "oilCan" && hotspotId === "letter") return "wrongOilOnLetter";
  if (itemId === "matches" && hotspotId === "drum") return "wrongMatchesOnDrum";
  if (itemId === "oilCan" && hotspotId === "drum") return "drumEmpty";
  if (itemId === "matches" && hotspotId === "lamp" && !state.lampOiled) {
    return "matchesDry";
  }
  return null;
}

// resetPuzzle returns the game to its opening state (for replay).
export function resetPuzzle(state) {
  state.letterRead = false;
  state.hasOilCan = false;
  state.lampOiled = false;
  state.lampLit = false;
  state.catFed = false;
  state.catPetted = false;
  state.boatHome = false;
  state.won = false;
  state.selectedItem = null;
}
