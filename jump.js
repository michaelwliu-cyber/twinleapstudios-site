/* Two figures, one movement: the outline is the player, the solid one is the game. */
{
  const stage = document.getElementById("stage"), button = document.getElementById("jump");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Joints relative to the hips: head, neck, elbows, hands, hips, knees, feet
  const POSE = {
    stand:  [0,-112, 0,-84, -23,-55, -27,-22, 23,-55, 27,-22, 0,0, -13,42, -17,86, 13,42, 17,86],
    crouch: [10,-92, 4,-66, -30,-52, -52,-26, -10,-42, -34,-16, 0,0, 14,22, -12,52, 34,18, 18,52],
    leap:   [6,-114, 0,-84, -34,-108, -46,-146, 34,-106, 50,-142, 0,0, -28,34, -60,58, 34,20, 30,62]
  };
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, cls, parent) => { const e = document.createElementNS(NS, tag); e.setAttribute("class", cls); parent.append(e); return e; };
  const you = document.getElementById("you"), game = document.getElementById("game");
  const wire = el("path", "you", you), dots = Array.from({length: 11}, (_, i) => { const d = el("circle", "dot", you); d.setAttribute("r", i ? 6 : 17); return d; });
  const torso = el("path", "game torso", game), body = el("path", "game", game), head = el("circle", "gamehead", game); head.setAttribute("r", 25);

  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const ease = t => t * t * (3 - 2 * t);
  function draw(p, x, y, group) {
    group.setAttribute("transform", `translate(${x} ${y})`);
    const at = i => `${p[i * 2].toFixed(1)} ${p[i * 2 + 1].toFixed(1)}`;
    const d = `M${at(1)}L${at(6)}M${at(3)}L${at(2)}L${at(1)}L${at(4)}L${at(5)}M${at(8)}L${at(7)}L${at(6)}L${at(9)}L${at(10)}`;
    if (group === you) { wire.setAttribute("d", d); dots.forEach((c, i) => { c.setAttribute("cx", p[i * 2]); c.setAttribute("cy", p[i * 2 + 1]); }); }
    else { body.setAttribute("d", d); torso.setAttribute("d", `M${p[2]} ${p[3] + 10}L0 -8`); head.setAttribute("cx", p[0]); head.setAttribute("cy", p[1]); }
  }
  // Zoom in on the pair on narrow screens
  const narrow = matchMedia("(max-width: 859px)");
  const fit = () => stage.setAttribute("viewBox", narrow.matches ? "640 5 490 385" : "0 0 1240 400");
  fit(); narrow.addEventListener("change", fit);
  const GROUND = 330;
  function frame(t) { // t runs 0..1 through one jump
    let p, hip;
    if (t < .2)      { const k = ease(t / .2); p = mix(POSE.stand, POSE.crouch, k); hip = 86 + (52 - 86) * k; }
    else if (t < .82) { const u = (t - .2) / .62, k = ease(Math.min(1, u * 2.4)), r = u > .7 ? ease((u - .7) / .3) : 0;
      p = mix(mix(POSE.crouch, POSE.leap, k), POSE.crouch, r); hip = 52 + 4 * 85 * u * (1 - u) + 12 * k * (1 - r); }
    else             { const k = ease((t - .82) / .18); p = mix(POSE.crouch, POSE.stand, k); hip = 52 + 34 * k; }
    draw(p, 760, GROUND - 7 - hip, you);
    draw(p, 1010, GROUND - 13 - hip, game);
  }
  let start = 0, running = false;
  function tick(now) {
    const t = Math.min(1, (now - start) / 1050);
    frame(t);
    if (t < 1) requestAnimationFrame(tick); else running = false;
  }
  function jump() {
    if (still) { frame(frame.up = frame.up === .5 ? 0 : .5); return; }
    if (!running) { running = true; start = performance.now(); requestAnimationFrame(tick); }
  }
  frame(.5);
  if (!still) setTimeout(() => { if (!running) { running = true; start = performance.now() - 525; requestAnimationFrame(tick); } }, 900);
  button?.addEventListener("click", jump);
  stage.addEventListener("click", jump);
}
