// character.js — draws Keeper Elias and Miso the cat, and walks them.
// Both characters read by silhouette: the keeper in a tall yellow oilskin
// coat with a flat cap and a lantern; the cat a small orange tabby.

export const KEEPER_HOME_X = 700;
export const KEEPER_Y = 535;
export const CAT_HOME_X = 836;
export const CAT_Y = 535;

// drawKeeper paints Elias at (x, y) — y is the ground under his boots.
// walkPhase drives a simple leg swing; facing is 1 (right) or -1 (left).
export function drawKeeper(ctx, x, y, walkPhase, facing, lanternLit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const swing = Math.sin(walkPhase) * 8;
  // Back leg, swinging.
  ctx.strokeStyle = "#2e2620";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-swing * 0.6, 0);
  ctx.stroke();
  // Front leg, swinging opposite.
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(swing * 0.6, 0);
  ctx.stroke();
  // Yellow oilskin coat — the tall silhouette that reads at a glance.
  ctx.fillStyle = "#e8b93a";
  ctx.beginPath();
  ctx.moveTo(-14, -78);
  ctx.quadraticCurveTo(-18, -40, -13, -30);
  ctx.lineTo(13, -30);
  ctx.quadraticCurveTo(18, -40, 14, -78);
  ctx.closePath();
  ctx.fill();
  // Coat collar and belt.
  ctx.fillStyle = "#c99a22";
  ctx.fillRect(-14, -76, 28, 8);
  ctx.fillStyle = "#5a3a22";
  ctx.fillRect(-14, -44, 28, 5);
  // Buttons down the front.
  ctx.fillStyle = "#3a2a18";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -66 + i * 9, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head: bearded face under a flat cap.
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(2, -90, 11, 0, Math.PI * 2);
  ctx.fill();
  // Grey beard.
  ctx.fillStyle = "#cfc8bd";
  ctx.beginPath();
  ctx.moveTo(-8, -88);
  ctx.quadraticCurveTo(2, -72, 12, -88);
  ctx.quadraticCurveTo(10, -78, 2, -78);
  ctx.quadraticCurveTo(-6, -78, -8, -88);
  ctx.closePath();
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = "#3a3230";
  ctx.beginPath();
  ctx.ellipse(2, -98, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -102, 20, 4);
  // Nose and one kind eye.
  ctx.fillStyle = "#c98a5a";
  ctx.beginPath();
  ctx.arc(12, -90, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e1a16";
  ctx.beginPath();
  ctx.arc(7, -93, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Arm holding the lantern out in front.
  ctx.strokeStyle = "#e8b93a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(8, -70);
  ctx.lineTo(24, -56);
  ctx.stroke();
  // The hand lantern, glowing warm.
  ctx.fillStyle = "#2c2438";
  ctx.fillRect(20, -58, 12, 16);
  ctx.fillStyle = lanternLit ? "#ffe9a8" : "#c98f4a";
  ctx.fillRect(22, -55, 8, 10);
  ctx.fillStyle = "#8a6a2f";
  ctx.fillRect(21, -61, 10, 3);
  if (lanternLit) {
    const glow = ctx.createRadialGradient(26, -50, 2, 26, -50, 26);
    glow.addColorStop(0, "rgba(255, 220, 130, 0.7)");
    glow.addColorStop(1, "rgba(255, 220, 130, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, -76, 52, 52);
  }
  ctx.restore();
}

// drawCat paints Miso the orange tabby at (x, y), sitting or purring.
// purring makes her tail sway and her chest rise gently.
export function drawCat(ctx, x, y, purring, t) {
  ctx.save();
  ctx.translate(x, y);
  const tailSway = purring ? Math.sin(t * 0.004) * 6 : Math.sin(t * 0.001) * 2;
  // Tail curled up behind her.
  ctx.strokeStyle = "#d97b2e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(-24, -18, -18 + tailSway, -30);
  ctx.stroke();
  // Sitting body.
  ctx.fillStyle = "#e88a3a";
  ctx.beginPath();
  ctx.ellipse(0, -12, 13, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes on the back.
  ctx.strokeStyle = "#b35f1e";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8 + i * 7, -24);
    ctx.lineTo(-6 + i * 7, -14);
    ctx.stroke();
  }
  // Head with two pointed ears.
  ctx.fillStyle = "#e88a3a";
  ctx.beginPath();
  ctx.arc(6, -28, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(2, -42);
  ctx.lineTo(6, -35);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, -35);
  ctx.lineTo(12, -42);
  ctx.lineTo(15, -34);
  ctx.closePath();
  ctx.fill();
  // Closed happy eyes when purring, open green eyes otherwise.
  if (purring) {
    ctx.strokeStyle = "#3a2a18";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(3, -29, 2.4, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, -29, 2.4, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Little purr puffs above her head.
    ctx.fillStyle = "rgba(255, 240, 200, 0.8)";
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("♪", 18, -44);
  } else {
    ctx.fillStyle = "#2e6b34";
    ctx.beginPath();
    ctx.arc(3, -29, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(9, -29, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pink nose and whiskers.
  ctx.fillStyle = "#d96a7a";
  ctx.beginPath();
  ctx.moveTo(13, -26);
  ctx.lineTo(16, -26);
  ctx.lineTo(14.5, -23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 230, 210, 0.8)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, -27);
  ctx.lineTo(24, -30);
  ctx.moveTo(14, -25);
  ctx.lineTo(24, -24);
  ctx.stroke();
  ctx.restore();
}

// walkKeeperTo advances the keeper toward targetX at a steady stroll.
// Returns true once he has arrived (within 4px). walkPhase advances
// while he moves so his legs swing; it freezes when he stops.
export function walkKeeperTo(keeper, targetX, dt) {
  const dx = targetX - keeper.x;
  if (Math.abs(dx) <= 4) {
    keeper.walking = false;
    return true;
  }
  const speed = 150; // px per second, a calm keeper's stroll.
  const step = Math.sign(dx) * speed * dt;
  keeper.x += Math.abs(step) >= Math.abs(dx) ? dx : step;
  keeper.facing = dx > 0 ? 1 : -1;
  keeper.walkPhase += dt * 9;
  keeper.walking = true;
  return Math.abs(targetX - keeper.x) <= 4;
}

// catFollowsKeeper eases Miso toward a spot a little behind the keeper,
// so after she is fed she trails him around the shore.
export function catFollowsKeeper(cat, keeper, dt) {
  const followX = keeper.x - keeper.facing * 46;
  const dx = followX - cat.x;
  if (Math.abs(dx) > 6) {
    const speed = 170;
    const step = Math.sign(dx) * speed * dt;
    cat.x += Math.abs(step) >= Math.abs(dx) ? dx : step;
  }
  cat.y = CAT_Y;
}
