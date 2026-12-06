// scene.js — paints the dusk coastal scene of The Lighthouse Keeper.
// Every pixel is drawn from canvas code: no images, no network, no fonts
// loaded from anywhere. All decorative randomness uses a fixed seed so a
// staged screenshot looks identical on every load.

export const SCENE_WIDTH = 1280;
export const SCENE_HEIGHT = 720;
export const HORIZON_Y = 430;

// Fixed-seed PRNG (mulberry32) so stars and wave crests never move.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const starSeed = seededRandom(20261206);
export const STARS = [];
for (let i = 0; i < 90; i++) {
  STARS.push({
    x: starSeed() * SCENE_WIDTH,
    y: starSeed() * 260,
    r: 0.6 + starSeed() * 1.4,
    twinkle: starSeed() * Math.PI * 2,
  });
}

export const WAVE_CRESTS = [];
const waveSeed = seededRandom(77);
for (let i = 0; i < 14; i++) {
  WAVE_CRESTS.push({
    x: waveSeed() * SCENE_WIDTH,
    y: HORIZON_Y + 14 + waveSeed() * 150,
    len: 40 + waveSeed() * 90,
    speed: 0.3 + waveSeed() * 0.5,
    phase: waveSeed() * Math.PI * 2,
  });
}

export function drawDuskSky(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 40);
  sky.addColorStop(0, "#1b1440");
  sky.addColorStop(0.35, "#4a2560");
  sky.addColorStop(0.62, "#a34a52");
  sky.addColorStop(0.85, "#e07b39");
  sky.addColorStop(1, "#f2a65a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, HORIZON_Y + 40);
  // Low sun sinking into the sea, with a soft halo.
  const sunX = 260;
  const sunY = 392;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  halo.addColorStop(0, "rgba(255, 214, 130, 0.95)");
  halo.addColorStop(0.35, "rgba(255, 170, 80, 0.55)");
  halo.addColorStop(1, "rgba(255, 140, 60, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = "#ffd782";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff9d4d";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI);
  ctx.fill();
  // Sun's glitter path on the water.
  ctx.fillStyle = "rgba(255, 190, 110, 0.35)";
  for (let i = 0; i < 7; i++) {
    const gy = HORIZON_Y + 8 + i * 16;
    const gw = 90 - i * 8;
    ctx.fillRect(sunX - gw / 2, gy, gw, 4);
  }
}

export function drawStars(ctx, t) {
  for (const star of STARS) {
    const alpha = 0.45 + 0.45 * Math.sin(t * 0.001 + star.twinkle);
    ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A thin crescent moon high on the right.
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath();
  ctx.arc(1120, 92, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b1440";
  ctx.beginPath();
  ctx.arc(1130, 84, 22, 0, Math.PI * 2);
  ctx.fill();
  // Three distant gulls heading home, drawn as simple dark chevrons.
  ctx.strokeStyle = "rgba(30, 22, 48, 0.85)";
  ctx.lineWidth = 2;
  const gullSeed = seededRandom(99);
  for (let i = 0; i < 3; i++) {
    const gx = 480 + gullSeed() * 260;
    const gy = 120 + gullSeed() * 110;
    const gs = 8 + gullSeed() * 5;
    const flap = Math.sin(t * 0.004 + i * 2.1) * 3;
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy + flap);
    ctx.quadraticCurveTo(gx - gs / 2, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + gs / 2, gy - 5, gx + gs, gy + flap);
    ctx.stroke();
  }
}

export function drawSeaWaves(ctx, w, h, t) {
  const sea = ctx.createLinearGradient(0, HORIZON_Y, 0, h);
  sea.addColorStop(0, "#7a4a63");
  sea.addColorStop(0.4, "#2e3a5e");
  sea.addColorStop(1, "#16233f");
  ctx.fillStyle = sea;
  ctx.fillRect(0, HORIZON_Y, w, h - HORIZON_Y);
  // Slow rolling wave bands.
  ctx.strokeStyle = "rgba(255, 190, 130, 0.22)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const wy = HORIZON_Y + 26 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const y = wy + Math.sin(x * 0.012 + t * 0.0006 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // White crests drifting with the tide.
  ctx.strokeStyle = "rgba(235, 245, 255, 0.55)";
  ctx.lineWidth = 2.5;
  for (const crest of WAVE_CRESTS) {
    const drift = ((t * 0.02 * crest.speed + crest.phase * 40) % (w + 160)) - 80;
    const cx = (crest.x + drift) % (w + 160) - 80;
    ctx.beginPath();
    ctx.moveTo(cx, crest.y);
    ctx.quadraticCurveTo(cx + crest.len / 2, crest.y - 7, cx + crest.len, crest.y);
    ctx.stroke();
  }
}

export function drawLighthouse(ctx, x, baseY, lampLit, t) {
  // Rocky plinth the tower stands on.
  ctx.fillStyle = "#3a3345";
  ctx.beginPath();
  ctx.moveTo(x - 95, baseY + 30);
  ctx.lineTo(x - 70, baseY - 8);
  ctx.lineTo(x + 70, baseY - 8);
  ctx.lineTo(x + 95, baseY + 30);
  ctx.closePath();
  ctx.fill();
  // Tower: whitewashed stone with two red bands — the clear focal point.
  ctx.fillStyle = "#f2ead8";
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY - 8);
  ctx.lineTo(x - 34, baseY - 268);
  ctx.lineTo(x + 34, baseY - 268);
  ctx.lineTo(x + 52, baseY - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#b3402f";
  ctx.fillRect(x - 47, baseY - 96, 94, 26);
  ctx.fillRect(x - 40, baseY - 196, 80, 26);
  // Shading on the tower's shaded side.
  ctx.fillStyle = "rgba(60, 40, 70, 0.18)";
  ctx.beginPath();
  ctx.moveTo(x + 12, baseY - 268);
  ctx.lineTo(x + 34, baseY - 268);
  ctx.lineTo(x + 52, baseY - 8);
  ctx.lineTo(x + 12, baseY - 8);
  ctx.closePath();
  ctx.fill();
  // Wooden door at the base, with a warm window beside it.
  ctx.fillStyle = "#5a3a22";
  ctx.fillRect(x - 26, baseY - 62, 34, 54);
  ctx.fillStyle = "#2e1c0e";
  ctx.fillRect(x - 26, baseY - 62, 34, 6);
  ctx.fillStyle = "#ffd27a";
  ctx.beginPath();
  ctx.arc(x - 9, baseY - 35, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2a18";
  ctx.fillRect(x + 22, baseY - 52, 20, 24);
  ctx.fillStyle = lampLit ? "#ffe9a8" : "#c98f4a";
  ctx.fillRect(x + 25, baseY - 49, 14, 18);
  ctx.strokeStyle = "#3a2a18";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 25, baseY - 49, 14, 18);
  // Gallery railing under the lamp room.
  ctx.fillStyle = "#2c2438";
  ctx.fillRect(x - 46, baseY - 282, 92, 14);
  ctx.fillStyle = "#2c2438";
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(x - 42 + i * 14, baseY - 298, 4, 16);
  }
  // The lamp room: brass frame, glass panes, the lamp itself.
  const lampX = x;
  const lampY = baseY - 316;
  ctx.fillStyle = "#8a6a2f";
  ctx.fillRect(x - 30, baseY - 330, 60, 16);
  ctx.fillRect(x - 30, baseY - 284, 60, 6);
  ctx.fillStyle = lampLit ? "#fff3b0" : "#7d8a99";
  ctx.fillRect(x - 26, baseY - 314, 52, 30);
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 9, baseY - 314);
  ctx.lineTo(x - 9, baseY - 284);
  ctx.moveTo(x + 9, baseY - 314);
  ctx.lineTo(x + 9, baseY - 284);
  ctx.stroke();
  // Brass lamp bulb at the heart of the room.
  ctx.fillStyle = lampLit ? "#ffe066" : "#c9a227";
  ctx.beginPath();
  ctx.arc(lampX, lampY, lampLit ? 13 : 10, 0, Math.PI * 2);
  ctx.fill();
  if (lampLit) {
    const glow = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, 90);
    glow.addColorStop(0, "rgba(255, 230, 120, 0.85)");
    glow.addColorStop(1, "rgba(255, 230, 120, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lampX - 95, lampY - 95, 190, 190);
  }
  // Copper dome roof and lightning rod.
  ctx.fillStyle = "#7a4a3a";
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY - 330);
  ctx.quadraticCurveTo(x, baseY - 372, x + 34, baseY - 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d8c9a0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 368);
  ctx.lineTo(x, baseY - 392);
  ctx.stroke();
  ctx.fillStyle = "#ffd27a";
  ctx.beginPath();
  ctx.arc(x, baseY - 394, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLightBeam(ctx, lampX, lampY, angle, t) {
  const beamLen = 900;
  const spread = 0.16;
  ctx.save();
  ctx.translate(lampX, lampY);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, beamLen, 0);
  beam.addColorStop(0, "rgba(255, 240, 160, 0.55)");
  beam.addColorStop(0.6, "rgba(255, 240, 160, 0.22)");
  beam.addColorStop(1, "rgba(255, 240, 160, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(beamLen, -beamLen * Math.tan(spread));
  ctx.lineTo(beamLen, beamLen * Math.tan(spread));
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawRocks(ctx, w, h) {
  // Foreground rocky shore along the bottom, with the keeper's path.
  // Shore top sits ~470-535 so the keeper (feet y 535) stands on it.
  ctx.fillStyle = "#241d2e";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 506);
  ctx.quadraticCurveTo(180, 470, 380, 506);
  ctx.quadraticCurveTo(560, 534, 760, 502);
  ctx.quadraticCurveTo(980, 470, w, 510);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  // Sandy walking path where the keeper strolls.
  ctx.fillStyle = "#4a3a2c";
  ctx.beginPath();
  ctx.ellipse(640, 542, 620, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Scattered rocks, tufts of grass and a starfish.
  const rockSeed = seededRandom(4242);
  for (let i = 0; i < 16; i++) {
    const rx = rockSeed() * w;
    const ry = 540 + rockSeed() * 90;
    const rr = 6 + rockSeed() * 16;
    ctx.fillStyle = i % 3 === 0 ? "#4a4454" : "#332d3d";
    ctx.beginPath();
    ctx.ellipse(rx, ry, rr, rr * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#e88a5a";
  ctx.beginPath();
  ctx.arc(940, 580, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c96a42";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(940, 580);
    ctx.lineTo(940 + Math.cos(a) * 12, 580 + Math.sin(a) * 12);
    ctx.lineTo(940 + Math.cos(a + 0.5) * 5, 580 + Math.sin(a + 0.5) * 5);
    ctx.closePath();
    ctx.fill();
  }
  // Wooden crate holding the old letter, right of the lighthouse.
  ctx.fillStyle = "#6b4a2a";
  ctx.fillRect(1012, 566, 64, 56);
  ctx.fillStyle = "#7d5a34";
  ctx.fillRect(1012, 566, 64, 10);
  ctx.strokeStyle = "#4a3018";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1012, 594);
  ctx.lineTo(1076, 594);
  ctx.moveTo(1044, 566);
  ctx.lineTo(1044, 622);
  ctx.stroke();
  // The old letter itself, leaning on the crate, cream paper with a red seal.
  ctx.save();
  ctx.translate(1044, 556);
  ctx.rotate(-0.12);
  ctx.fillStyle = "#f4ead0";
  ctx.fillRect(-14, -18, 28, 36);
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-14, -18, 28, 36);
  ctx.strokeStyle = "#5a4a3a";
  ctx.beginPath();
  ctx.moveTo(-9, -8);
  ctx.lineTo(9, -8);
  ctx.moveTo(-9, -1);
  ctx.lineTo(6, -1);
  ctx.moveTo(-9, 6);
  ctx.lineTo(9, 6);
  ctx.stroke();
  ctx.fillStyle = "#a33327";
  ctx.beginPath();
  ctx.arc(0, 13, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Oil drum beside the lighthouse door (hotspot at x 735, y 566).
  ctx.fillStyle = "#3f5a6e";
  ctx.beginPath();
  ctx.ellipse(735, 622, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(709, 566, 52, 56);
  ctx.fillStyle = "#54748a";
  ctx.fillRect(709, 566, 52, 10);
  ctx.fillStyle = "#2c4254";
  ctx.fillRect(709, 590, 52, 6);
  ctx.fillStyle = "#c9a227";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("OIL", 735, 584);
}

export function drawBoat(ctx, x, y, t, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(t * 0.0012) * 2;
  ctx.translate(0, bob);
  ctx.rotate(Math.sin(t * 0.0012) * 0.03);
  // Hull of the mail boat "Merry Widow".
  ctx.fillStyle = "#5a2e22";
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(46, 0);
  ctx.lineTo(34, 16);
  ctx.lineTo(-34, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7a3a28";
  ctx.fillRect(-46, -2, 92, 4);
  // Cabin and mast.
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(-16, -22, 30, 20);
  ctx.fillStyle = "#2c4254";
  ctx.fillRect(-12, -18, 10, 10);
  ctx.strokeStyle = "#4a3018";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -22);
  ctx.lineTo(6, -52);
  ctx.stroke();
  // Little red sail, furled, and a warm lantern at the bow.
  ctx.fillStyle = "#b3402f";
  ctx.beginPath();
  ctx.moveTo(6, -50);
  ctx.lineTo(30, -28);
  ctx.lineTo(6, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd27a";
  ctx.beginPath();
  ctx.arc(-38, -6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// paintScene draws the whole backdrop in order: sky, stars, sea, boat,
// lighthouse (with its beam when lit), then the foreground shore.
export function paintScene(ctx, state, t) {
  drawDuskSky(ctx, SCENE_WIDTH, SCENE_HEIGHT);
  drawStars(ctx, t);
  drawSeaWaves(ctx, SCENE_WIDTH, SCENE_HEIGHT, t);
  drawBoat(ctx, state.boatX, state.boatY, t, state.boatScale);
  // A small distant boat and a bobbing buoy fill the empty left sea.
  drawBoat(ctx, 140, HORIZON_Y + 16, t, 0.5);
  const buoyBob = Math.sin(t * 0.0012 + 1) * 2;
  ctx.fillStyle = "#b3402f";
  ctx.beginPath();
  ctx.moveTo(430, 468 + buoyBob);
  ctx.lineTo(438, 486 + buoyBob);
  ctx.lineTo(422, 486 + buoyBob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f4ead0";
  ctx.fillRect(426, 476 + buoyBob, 8, 5);
  const lampX = state.lighthouseX;
  const lampY = state.lighthouseBaseY - 316;
  if (state.lampLit) {
    drawLightBeam(ctx, lampX, lampY, state.beamAngle, t);
  }
  drawLighthouse(ctx, state.lighthouseX, state.lighthouseBaseY, state.lampLit, t);
  drawRocks(ctx, SCENE_WIDTH, SCENE_HEIGHT);
}
