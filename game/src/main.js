// main.js — wiring for The Lighthouse Keeper: canvas setup, game loop,
// click-to-walk input, hover cursors, keyboard shortcuts, HUD, and the
// deterministic ?shot= staging the screenshots are taken from.
//
// SCREENSHOT DETERMINISM: in a staged ?shot= mode the animation clock is
// FROZEN at STAGED_TIME_MS (1200ms) — waves, beam sweep, glow pulse and
// the cat's tail all read that one fixed value, so two loads of the same
// ?shot= URL render pixel-identical frames. In normal play (no ?shot=)
// the clock runs on real time.

import { SCENE_WIDTH, SCENE_HEIGHT, HORIZON_Y, paintScene } from "./scene.js";
import {
  KEEPER_HOME_X,
  KEEPER_Y,
  CAT_HOME_X,
  CAT_Y,
  drawKeeper,
  drawCat,
  walkKeeperTo,
  catFollowsKeeper,
} from "./character.js";
import {
  HOTSPOTS,
  hotspotAt,
  hotspotVerb,
  drawHotspotGlow,
  hotspotCursor,
} from "./hotspots.js";
import {
  dialogueBox,
  showDialogue,
  showDialogueLine,
  advanceDialogue,
  drawDialogueBox,
} from "./dialogue.js";
import {
  inventoryState,
  getItem,
  hasItem,
  addItem,
  selectItem,
  selectedItem,
  deselectAll,
  useSelectedItemOn,
  drawInventoryStrip,
  inventorySlotAt,
} from "./inventory.js";
import {
  ensureAudioContext,
  startAmbientWaves,
  playSeagull,
  playFootstep,
  playLampWhoosh,
  playSuccessChime,
  playPurr,
  toggleMute,
  isMuted,
} from "./audio.js";
import {
  gameState,
  objectiveText,
  readOldLetter,
  takeOilCan,
  fillLampWithOil,
  lightLampWithMatches,
  petCatWhoRemembers,
  guideMailBoatHome,
  wrongUseDialogue,
} from "./puzzle.js";

// STAGED_TIME_MS is the frozen clock for every staged screenshot mode.
export const STAGED_TIME_MS = 1200;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = SCENE_WIDTH;
canvas.height = SCENE_HEIGHT;

// The live scene state: where the boat and lighthouse are, beam angle.
const sceneState = {
  lighthouseX: 880,
  lighthouseBaseY: 600,
  boatX: 300,
  boatY: HORIZON_Y + 26,
  boatScale: 1,
  beamAngle: -0.35,
  lampLit: false,
};

// The keeper and the cat, as live positions on the shore.
const keeper = {
  x: KEEPER_HOME_X,
  y: KEEPER_Y,
  targetX: KEEPER_HOME_X,
  facing: -1,
  walkPhase: 0,
  walking: false,
};
const cat = { x: CAT_HOME_X, y: CAT_Y, purring: false };

// What the keeper is walking toward, and what to do when he arrives.
let pendingAction = null; // { kind: "hotspot"|"cat", id }
let hoveredHotspot = null;
let hoverPos = { x: 0, y: 0 };
let lastFootstepPhase = 0;

// stagedMode is null in normal play, or one of cover/play/solved/cat.
const urlParams = new URLSearchParams(window.location.search);
const stagedMode = urlParams.get("shot");
const isStaged = stagedMode === "cover" || stagedMode === "play" || stagedMode === "solved" || stagedMode === "cat";

// gameClock returns the animation time in ms: frozen in staged modes.
function gameClock() {
  if (isStaged) return STAGED_TIME_MS;
  return performance.now();
}

// stageShotScene puts the whole game into one of the four exact,
// deterministic screenshot states. Fixed positions, no randomness.
export function stageShotScene(shot) {
  if (shot === "cover") {
    // Mid-game, everything criterion 1 needs at once: keeper by the
    // lighthouse door, cat beside him, all 3 hotspots glowing with
    // labels, the letter's line in the dialogue box, both inventory
    // objects owned. Staged as: letter read, oil can collected.
    gameState.letterRead = true;
    gameState.hasOilCan = true;
    addItem("oilCan");
    keeper.x = 800;
    keeper.targetX = 800;
    keeper.facing = 1;
    cat.x = 845;
    cat.purring = true;
    sceneState.boatX = 300;
    sceneState.boatY = HORIZON_Y + 26;
    sceneState.lampLit = false;
    showDialogue("letter");
  } else if (shot === "play") {
    // Keeper mid-walk toward the lamp, oil can in hand.
    gameState.letterRead = true;
    gameState.hasOilCan = true;
    addItem("oilCan");
    selectItem("oilCan");
    keeper.x = 800;
    keeper.targetX = 880;
    keeper.facing = 1;
    keeper.walkPhase = 2.1;
    keeper.walking = true;
    cat.x = 660;
    cat.purring = false;
    sceneState.boatX = 300;
    sceneState.lampLit = false;
    showDialogue("walkHint");
  } else if (shot === "solved") {
    // Lamp lit, beam sweeping, mail boat close to shore, boat home.
    gameState.letterRead = true;
    gameState.hasOilCan = true;
    gameState.lampOiled = true;
    gameState.lampLit = true;
    gameState.boatHome = true;
    gameState.won = true;
    addItem("oilCan");
    keeper.x = 800;
    keeper.targetX = 800;
    keeper.facing = 1;
    cat.x = 845;
    cat.purring = true;
    sceneState.boatX = 560;
    sceneState.boatY = HORIZON_Y + 44;
    sceneState.boatScale = 1.25;
    sceneState.lampLit = true;
    sceneState.beamAngle = -0.28;
    showDialogue("boatHome");
  } else if (shot === "cat") {
    // Close moment: cat purring beside the keeper, memory in the line.
    gameState.catFed = true;
    gameState.catPetted = true;
    gameState.letterRead = true;
    keeper.x = 800;
    keeper.targetX = 800;
    keeper.facing = 1;
    cat.x = 845;
    cat.purring = true;
    sceneState.boatX = 300;
    sceneState.lampLit = false;
    showDialogue("catRemembers");
  }
}

// resolvePendingAction runs once the keeper arrives at his target.
function resolvePendingAction() {
  if (!pendingAction) return;
  const action = pendingAction;
  pendingAction = null;
  if (action.kind === "cat") {
    const key = petCatWhoRemembers(gameState);
    showDialogue(key);
    playPurr();
    return;
  }
  const spot = HOTSPOTS.find((h) => h.id === action.id);
  if (!spot) return;
  const selected = selectedItem();
  if (selected) {
    const use = useSelectedItemOn(spot.id);
    if (use.changed && use.effect === "fillLamp") {
      fillLampWithOil(gameState);
      showDialogue(use.dialogueKey);
      deselectAll();
    } else if (use.changed && use.effect === "lightLamp") {
      const key = lightLampWithMatches(gameState);
      if (gameState.lampLit) {
        sceneState.lampLit = true;
        playLampWhoosh();
        showDialogue(key);
        deselectAll();
        setTimeout(() => {
          guideMailBoatHome(gameState);
          showDialogue("boatHome");
          playSuccessChime();
        }, 1400);
      } else {
        showDialogue(key);
        deselectAll();
      }
    } else if (use.dialogueKey) {
      showDialogue(use.dialogueKey);
      deselectAll();
    } else {
      deselectAll();
    }
    return;
  }
  if (spot.id === "letter") {
    showDialogue(readOldLetter(gameState));
  } else if (spot.id === "drum") {
    const key = takeOilCan(gameState);
    showDialogue(key);
    if (gameState.hasOilCan) addItem("oilCan");
  } else if (spot.id === "lamp") {
    if (gameState.lampLit) {
      showDialogue("lampLit");
    } else if (gameState.lampOiled) {
      showDialogueLine(
        "Keeper Elias",
        "The lamp is oiled and waiting. Light it with your matches."
      );
    } else {
      showDialogue("lampDry");
    }
  }
}

// canvasPoint converts a mouse event into canvas coordinates.
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_HEIGHT,
  };
}

// onCanvasClick: inventory slot, mute button, cat, hotspot — in that
// order — otherwise the keeper just strolls to the clicked shore point.
function onCanvasClick(event) {
  ensureAudioContext();
  startAmbientWaves();
  const p = canvasPoint(event);
  // Mute button, top-right.
  if (p.x >= 1196 && p.x <= 1256 && p.y >= 16 && p.y <= 48) {
    toggleMute();
    return;
  }
  const slotId = inventorySlotAt(p.x, p.y, SCENE_HEIGHT);
  if (slotId) {
    selectItem(slotId);
    return;
  }
  const catDx = p.x - cat.x;
  const catDy = p.y - (cat.y - 20);
  if (catDx * catDx + catDy * catDy <= 42 * 42) {
    keeper.targetX = cat.x - 46;
    pendingAction = { kind: "cat", id: "cat" };
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (spot) {
    // Walk to just beside the hotspot, then act.
    const standX = spot.id === "lamp" ? 800 : spot.x - 60;
    keeper.targetX = Math.max(60, Math.min(1220, standX));
    pendingAction = { kind: "hotspot", id: spot.id };
    return;
  }
  // A plain shore click: stroll there, no action. Shore now starts ~500.
  if (p.y > 500 && p.y < 700) {
    keeper.targetX = Math.max(60, Math.min(1220, p.x));
    pendingAction = null;
  }
}

// onCanvasMove tracks hover for cursor + glow + verb label.
function onCanvasMove(event) {
  const p = canvasPoint(event);
  hoverPos = p;
  const spot = hotspotAt(p.x, p.y);
  hoveredHotspot = spot;
  canvas.style.cursor = spot ? "pointer" : "default";
}

// onKeyDown: 1/2/3 walk to a hotspot, Esc returns the dialogue to the
// current objective, M toggles mute.
function onKeyDown(event) {
  if (event.key === "Escape") {
    advanceDialogue(objectiveText(gameState));
    deselectAll();
    return;
  }
  if (event.key === "m" || event.key === "M") {
    toggleMute();
    return;
  }
  const index = { 1: 0, 2: 1, 3: 2 }[event.key];
  if (index !== undefined && HOTSPOTS[index]) {
    const spot = HOTSPOTS[index];
    keeper.targetX = Math.max(60, Math.min(1220, spot.x - 60));
    pendingAction = { kind: "hotspot", id: spot.id };
  }
}

// drawHud paints the title, the live objective line, and the mute
// button — all in canvas so screenshots capture them.
function drawHud(ctx, t) {
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  // Title block, top-left.
  ctx.fillStyle = "rgba(18, 14, 30, 0.72)";
  ctx.beginPath();
  ctx.roundRect(16, 14, 330, 62, 10);
  ctx.fill();
  ctx.fillStyle = "#ffd66e";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("THE LIGHTHOUSE KEEPER", 28, 22);
  ctx.fillStyle = "#f4ead0";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("✦  " + objectiveText(gameState), 28, 50);
  // Mute button, top-right.
  ctx.fillStyle = "rgba(18, 14, 30, 0.72)";
  ctx.beginPath();
  ctx.roundRect(1196, 16, 60, 32, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 214, 110, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(1196, 16, 60, 32, 8);
  ctx.stroke();
  ctx.fillStyle = "#ffd66e";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(isMuted() ? "MUTED" : "SOUND", 1226, 26);
  ctx.textAlign = "left";
}

// drawVerbLabel floats the current verb near the cursor when hovering.
function drawVerbLabel(ctx) {
  if (!hoveredHotspot || isStaged) return;
  const verb = hotspotVerb(hoveredHotspot, {
    ...gameState,
    selectedItem: selectedItem() ? selectedItem().id : null,
  });
  ctx.font = "bold 14px Georgia, serif";
  const w = ctx.measureText(verb).width + 18;
  const lx = Math.min(hoverPos.x + 14, SCENE_WIDTH - w - 8);
  const ly = Math.max(hoverPos.y - 34, 8);
  ctx.fillStyle = "rgba(18, 14, 30, 0.88)";
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(verb, lx + w / 2, ly + 12);
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
}

// render draws one frame: scene, hotspots, characters, dialogue, HUD.
function render(t) {
  ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  paintScene(ctx, sceneState, t);
  // Hotspot glows sit on the scene, under the characters.
  for (const spot of HOTSPOTS) {
    drawHotspotGlow(
      ctx,
      spot,
      { ...gameState, selectedItem: selectedItem() ? selectedItem().id : null },
      t,
      hoveredHotspot === spot
    );
  }
  // Cat behind the keeper when he walks past her spot.
  drawCat(ctx, cat.x, cat.y, cat.purring || gameState.catFed, t);
  drawKeeper(ctx, keeper.x, keeper.y, keeper.walkPhase, keeper.facing, true);
  drawDialogueBox(ctx, SCENE_WIDTH);
  drawInventoryStrip(ctx, SCENE_WIDTH, SCENE_HEIGHT);
  drawHud(ctx, t);
  drawVerbLabel(ctx);
  // Win banner once the boat is home — upper-center-left, clear of the
  // Brass Lamp label (x ~830-930, y ~208-232).
  if (gameState.won) {
    ctx.fillStyle = "rgba(18, 14, 30, 0.78)";
    ctx.beginPath();
    ctx.roundRect(300, 200, 400, 64, 12);
    ctx.fill();
    ctx.strokeStyle = "#ffd66e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(300, 200, 400, 64, 12);
    ctx.stroke();
    ctx.fillStyle = "#ffd66e";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("ONE BOAT HOME", 500, 214);
    ctx.fillStyle = "#f4ead0";
    ctx.font = "15px Georgia, serif";
    ctx.fillText("Dawn breaks over the point.", 500, 242);
    ctx.textAlign = "left";
  }
}

// tick is the game loop: walk, follow, beam sweep, seagulls, render.
let lastTime = 0;
let seagullTimer = 0;
function tick(now) {
  const t = gameClock();
  const dt = isStaged ? 0 : Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  if (!isStaged) {
    // Walk the keeper; on arrival, run the queued action.
    if (keeper.walking || Math.abs(keeper.targetX - keeper.x) > 4) {
      const arrived = walkKeeperTo(keeper, keeper.targetX, dt);
      if (arrived && pendingAction) resolvePendingAction();
      // Footstep ticks as his legs swing.
      const phaseStep = Math.floor(keeper.walkPhase / Math.PI);
      if (phaseStep !== lastFootstepPhase) {
        lastFootstepPhase = phaseStep;
        if (keeper.walking) playFootstep();
      }
    }
    // Miso follows once she has been fed.
    if (gameState.catFed) catFollowsKeeper(cat, keeper, dt);
    // The beam sweeps slowly once the lamp is lit.
    if (sceneState.lampLit) {
      sceneState.beamAngle = -0.35 + Math.sin(t * 0.00035) * 0.5;
    }
    // The boat sails home once the lamp is lit.
    if (sceneState.lampLit && !gameState.boatHome) {
      sceneState.boatX = Math.min(560, sceneState.boatX + dt * 26);
      if (sceneState.boatX >= 560) {
        guideMailBoatHome(gameState);
        showDialogue("boatHome");
        playSuccessChime();
      }
    }
    // An occasional gull cry, at most every ~25 seconds.
    seagullTimer += dt;
    if (seagullTimer > 25) {
      seagullTimer = 0;
      playSeagull();
    }
  }
  render(t);
  requestAnimationFrame(tick);
}

// startGame wires input, stages a ?shot= state if asked, and starts
// the loop. In staged modes the first frame is rendered at once so a
// screenshot taken immediately still shows the staged scene.
export function startGame() {
  canvas.addEventListener("click", onCanvasClick);
  canvas.addEventListener("mousemove", onCanvasMove);
  window.addEventListener("keydown", onKeyDown);
  if (isStaged) {
    stageShotScene(stagedMode);
    render(STAGED_TIME_MS);
  }
  requestAnimationFrame(tick);
}

startGame();
