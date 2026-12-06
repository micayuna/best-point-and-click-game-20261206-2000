// hotspots.js — the three usable hotspots of The Lighthouse Keeper.
// Each hotspot is a point in the scene with a visible pulsing golden glow
// ring and a floating label, so it LOOKS usable in a screenshot. The verb
// shown near the cursor changes with the puzzle state.

export const HOTSPOTS = [
  {
    id: "lamp",
    label: "Brass Lamp",
    x: 880,
    y: 300,
    radius: 62,
    verb: "Look",
  },
  {
    id: "drum",
    label: "Oil Drum",
    x: 735,
    y: 566,
    radius: 46,
    verb: "Take",
  },
  {
    id: "letter",
    label: "Old Letter",
    x: 1044,
    y: 556,
    radius: 44,
    verb: "Read",
  },
];

// hotspotAt returns the hotspot under a canvas point, or null.
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.radius * spot.radius) {
      return spot;
    }
  }
  return null;
}

// hotspotVerb answers what clicking this hotspot will do right now,
// given the puzzle state — the cursor label that says what answers back.
export function hotspotVerb(spot, state) {
  if (spot.id === "letter") {
    return state.letterRead ? "Read again" : "Read";
  }
  if (spot.id === "drum") {
    return state.hasOilCan ? "Empty drum" : "Take oil can";
  }
  if (spot.id === "lamp") {
    if (state.lampLit) return "Admire";
    if (state.selectedItem === "oilCan") return "Fill";
    if (state.selectedItem === "matches") {
      return state.lampOiled ? "Light" : "Light (dry)";
    }
    if (state.lampOiled) return "Light it";
    return "Look";
  }
  return spot.verb;
}

// drawHotspotGlow paints the pulsing golden ring and floating label that
// mark a hotspot as usable. hovered brightens the ring; t drives the
// pulse (frozen in staged screenshot modes so frames are identical).
export function drawHotspotGlow(ctx, spot, state, t, hovered) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.003 + spot.x);
  const ringR = spot.radius * (0.82 + 0.1 * pulse);
  const alpha = hovered ? 0.95 : 0.55 + 0.3 * pulse;
  // Outer soft halo.
  const halo = ctx.createRadialGradient(
    spot.x, spot.y, ringR * 0.4, spot.x, spot.y, ringR * 1.35
  );
  halo.addColorStop(0, `rgba(255, 210, 90, ${(alpha * 0.28).toFixed(3)})`);
  halo.addColorStop(1, "rgba(255, 210, 90, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(
    spot.x - ringR * 1.4, spot.y - ringR * 1.4,
    ringR * 2.8, ringR * 2.8
  );
  // The ring itself, dashed so it reads as "click me".
  ctx.strokeStyle = `rgba(255, 214, 110, ${alpha.toFixed(3)})`;
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Small golden dot at the centre of the ring.
  ctx.fillStyle = `rgba(255, 220, 130, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, 4, 0, Math.PI * 2);
  ctx.fill();
  // Floating label above the hotspot, on a dark pill so it reads at 768px.
  const label = spot.label;
  ctx.font = "bold 15px Georgia, serif";
  const labelW = ctx.measureText(label).width + 20;
  const labelX = spot.x - labelW / 2;
  const labelY = spot.y - spot.radius - 30;
  ctx.fillStyle = "rgba(20, 16, 32, 0.82)";
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, labelW, 24, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 214, 110, 0.9)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, labelW, 24, 12);
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, spot.x, labelY + 13);
  // A small verb chip under the label when hovered.
  if (hovered) {
    const verb = hotspotVerb(spot, state);
    ctx.font = "bold 13px Georgia, serif";
    const verbW = ctx.measureText(verb).width + 16;
    ctx.fillStyle = "rgba(255, 214, 110, 0.95)";
    ctx.beginPath();
    ctx.roundRect(spot.x - verbW / 2, labelY + 30, verbW, 20, 10);
    ctx.fill();
    ctx.fillStyle = "#241d2e";
    ctx.fillText(verb, spot.x, labelY + 41);
  }
}

// hotspotCursor names the CSS cursor for a point: pointer over a hotspot,
// default elsewhere. The canvas element takes this value.
export function hotspotCursor(x, y) {
  return hotspotAt(x, y) ? "pointer" : "default";
}
