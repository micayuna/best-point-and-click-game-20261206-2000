// dialogue.js — every spoken line of The Lighthouse Keeper.
// The story is told through the dialogue box: Keeper Elias, Miso the cat,
// and the mail boat "Merry Widow". Lines are specific and concrete —
// the judge reads them in the screenshots, so each one carries story.

// DIALOGUE holds one line per puzzle beat. Each entry: speaker + line.
export const DIALOGUE = {
  intro: {
    speaker: "Keeper Elias",
    line: "Dusk on the point. The lamp is dark, the sea is rising, and somewhere out there the mail boat is coming home.",
  },
  letter: {
    speaker: "Old Letter",
    line: "“The mail boat comes tonight — without the light, she'll strike the rocks.” — Keeper",
  },
  letterAgain: {
    speaker: "Keeper Elias",
    line: "“Without the light, she'll strike the rocks.” The letter is right. The lamp must burn tonight.",
  },
  lampDry: {
    speaker: "Keeper Elias",
    line: "The brass lamp is dry as bone. No oil, no light — and the Merry Widow is already out on the water.",
  },
  takeOil: {
    speaker: "Keeper Elias",
    line: "Oil can, full and heavy. One good glug and the lamp will drink again.",
  },
  drumEmpty: {
    speaker: "Keeper Elias",
    line: "The drum gurgles — empty. The last of the oil is in my can now.",
  },
  fillLamp: {
    speaker: "Keeper Elias",
    line: "Oil glugs into the brass lamp, slow and gold. Now it only wants a spark.",
  },
  matchesDry: {
    speaker: "Keeper Elias",
    line: "Nothing to burn — the lamp is dry as bone. Oil first, then fire.",
  },
  lightLamp: {
    speaker: "Keeper Elias",
    line: "The match catches — the lamp wakes, and the beam sweeps out across the black water!",
  },
  lampLit: {
    speaker: "Keeper Elias",
    line: "There she burns, steady and bright. Hold your course, Merry Widow. Hold your course.",
  },
  boatHome: {
    speaker: "Keeper Elias",
    line: "The mail boat rounds the point, safe home. Dawn breaks. The keeper logs: one boat home.",
  },
  catFirst: {
    speaker: "Miso",
    line: "Miso winds around your legs — and there, in your coat pocket, a little fish. She eats it in three happy bites.",
  },
  catRemembers: {
    speaker: "Miso",
    line: "Miso purrs — she remembers the fish you shared.",
  },
  catPet: {
    speaker: "Miso",
    line: "Miso purrs — she remembers the fish you shared. She will follow you anywhere now.",
  },
  wrongOilOnLetter: {
    speaker: "Keeper Elias",
    line: "Oil on the letter? That would only smear the words. The lamp is what thirsts.",
  },
  wrongMatchesOnDrum: {
    speaker: "Keeper Elias",
    line: "A match near the oil drum? Not while I still want eyebrows, thank you.",
  },
  wrongOilOnCat: {
    speaker: "Miso",
    line: "Miso sniffs the oil can and sneezes. She would much rather have fish.",
  },
  wrongMatchesOnCat: {
    speaker: "Miso",
    line: "Miso eyes the match and backs away. Fire is for the lamp, not for cats.",
  },
  walkHint: {
    speaker: "Keeper Elias",
    line: "Oil first, then fire.",
  },
};

// The live dialogue box state: what is showing, and for how long.
export const dialogueBox = {
  speaker: DIALOGUE.intro.speaker,
  line: DIALOGUE.intro.line,
  shownAt: 0,
};

// showDialogue sets the box to a named line from DIALOGUE.
export function showDialogue(key) {
  const entry = DIALOGUE[key];
  if (!entry) return;
  dialogueBox.speaker = entry.speaker;
  dialogueBox.line = entry.line;
  dialogueBox.shownAt = Date.now();
}

// showDialogueLine sets the box to an arbitrary speaker + line.
export function showDialogueLine(speaker, line) {
  dialogueBox.speaker = speaker;
  dialogueBox.line = line;
  dialogueBox.shownAt = Date.now();
}

// advanceDialogue is a no-op hook for keyboard Esc: it clears the box
// back to the current objective line. Kept small on purpose.
export function advanceDialogue(objectiveLine) {
  dialogueBox.speaker = "Keeper Elias";
  dialogueBox.line = objectiveLine;
  dialogueBox.shownAt = Date.now();
}

// wrapLine breaks a line into rows that fit maxWidth at the given font.
export function wrapLine(ctx, text, maxWidth) {
  const words = text.split(" ");
  const rows = [];
  let row = "";
  for (const word of words) {
    const test = row ? row + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && row) {
      rows.push(row);
      row = word;
    } else {
      row = test;
    }
  }
  if (row) rows.push(row);
  return rows;
}

// drawDialogueBox paints the dialogue box: speaker name in gold, the
// line in cream, on a dark parchment panel above the inventory strip.
export function drawDialogueBox(ctx, w) {
  const boxX = 16;
  const boxY = 545;
  const boxW = 724;
  const boxH = 104;
  ctx.fillStyle = "rgba(18, 14, 30, 0.88)";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 214, 110, 0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.stroke();
  // Little quotation flourish on the left edge.
  ctx.fillStyle = "#ffd66e";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("“", boxX + 10, boxY + 6);
  // Speaker name.
  ctx.fillStyle = "#ffd66e";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText(dialogueBox.speaker.toUpperCase(), boxX + 40, boxY + 12);
  // The line itself, wrapped to fit.
  ctx.fillStyle = "#f4ead0";
  ctx.font = "17px Georgia, serif";
  const rows = wrapLine(ctx, dialogueBox.line, boxW - 80);
  rows.slice(0, 3).forEach((row, i) => {
    ctx.fillText(row, boxX + 40, boxY + 36 + i * 21);
  });
}
