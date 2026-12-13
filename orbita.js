"use strict";

(() => {
  const canvas = document.getElementById("stars");
  const context = canvas.getContext("2d");
  if (!context) return;
  const sketch = document.querySelector(".city-sign svg");
  const paths = [...sketch.querySelectorAll(".sketch > *")];
  const tau = Math.PI * 2;
  let frame;
  let width, height, centerX, centerY, radius;
  let points = [];
  let startTime, jumpDuration;
  const heading = {x: 0, y: 0};
  const stars = Array.from({length: innerWidth < 650 ? 610 : 1150}, (_, index) => {
    const angle = Math.random() * tau;
    return {
      x: Math.cos(angle), y: Math.sin(angle),
      offset: Math.random(), depth: .62 + Math.random() * .66,
      brightness: .25 + Math.random() * .75,
      color: ["#ffe792", "#fffdf2", "#ffba32", "#fffefa"][index % 4]
    };
  });
  const pointer = {x: 0, y: 0};
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    context.setTransform(density, 0, 0, density, 0, 0);
    const box = sketch.getBoundingClientRect();
    const scale = box.width / 640;
    centerX = box.left + box.width / 2;
    centerY = box.top + box.height * .45;
    radius = box.width * .235;
    points = [];
    for (const path of paths) {
      const length = path.getTotalLength();
      const count = Math.ceil(length / 6);
      for (let i = 0; i < count; i++) {
        const target = path.getPointAtLength(i * length / count);
        points.push({
          x: box.left + target.x * scale,
          y: box.top + target.y * scale,
          angle: Math.random() * tau,
          depth: Math.random(),
          size: .45 + Math.random() * 1.25
        });
      }
    }
  }

  function steer(event) {
    pointer.x = (event.clientX / width - .5) * 2;
    pointer.y = (event.clientY / height - .5) * 2;
  }

  // Project stars along the viewing axis. The distance curve eases in and out
  // so the streaks shrink back to points before the town hall appears.
  function hyperspace(progress) {
    const throttle = smooth((progress - .04) / .4) * (1 - smooth((progress - .69) / .31));
    const distance = .08 * progress + 2.05 * smooth(progress);
    const fade = 1 - smooth((progress - .85) / .38);
    heading.x += (pointer.x - heading.x) * .075;
    heading.y += (pointer.y - heading.y) * .075;
    const reach = Math.hypot(width, height) * .64;
    context.save();
    context.globalAlpha = 1 - smooth((progress - .76) / .24);
    context.fillStyle = "#060709";
    context.fillRect(0, 0, width, height);
    context.translate(centerX + width * heading.x * .12 * fade, centerY + height * heading.y * .1 * fade);
    context.rotate(.09 * distance);
    const glow = context.createRadialGradient(0, 0, 0, 0, 0, reach * .58);
    glow.addColorStop(0, "#fffbea");
    glow.addColorStop(.025, "#ffd75b");
    glow.addColorStop(.18, "#c77a194f");
    glow.addColorStop(1, "#8c431000");
    context.globalAlpha = fade * (.06 + throttle * .84);
    context.fillStyle = glow;
    context.fillRect(-reach, -reach, 2 * reach, 2 * reach);
    context.globalCompositeOperation = "lighter";
    for (const star of stars) {
      const travel = (star.offset + distance * star.depth) % 1;
      const r = reach * (.025 + .99 * travel ** 2.4);
      const x = r * star.x;
      const y = r * star.y;
      const tail = Math.max(0, r - reach * throttle * .42 * travel ** 2 * star.depth);
      const thickness = (.54 + 3.65 * travel ** 3) * star.brightness;
      context.globalAlpha = fade * star.brightness * smooth(travel * 6);
      context.fillStyle = star.color;
      if (throttle > .005) {
        const half = thickness * .55;
        context.beginPath();
        context.moveTo(tail * star.x, tail * star.y);
        context.lineTo(x - star.y * half, y + star.x * half);
        context.lineTo(x + star.y * half, y - star.x * half);
        context.fill();
      }
      context.fillRect(x, y, thickness, thickness);
    }
    context.restore();
  }

  function paint(now) {
    const elapsed = now - startTime;
    const t = (elapsed - jumpDuration) / 1000;
    context.clearRect(0, 0, width, height);
    if (elapsed < jumpDuration * 1.23) hyperspace(elapsed / jumpDuration);
    if (t < 0) {
      frame = requestAnimationFrame(paint);
      return;
    }
    const flight = smooth(t / .85);
    const burst = smooth((t - 2.75) / .95);
    const horizon = Math.hypot(width, height) * .59;
    const dx = pointer.x * Math.min(width * .09, 100);
    const dy = pointer.y * Math.min(height * .08, 68);
    for (const [i, point] of points.entries()) {
      const background = i % 4 === 0;
      const settle = background ? 0 : smooth((t - .52 - point.depth * .54) / 1.25);
      const angle = point.angle + flight * (.22 + point.depth * .64) + t * .025;
      const distance = horizon * (.055 + point.depth) * (.08 + flight);
      const x = centerX + Math.cos(angle) * distance + dx * point.depth;
      const y = centerY + Math.sin(angle) * distance + dy * point.depth;
      const tx = x + (point.x - x) * settle;
      const ty = y + (point.y - y) * settle;
      const zoom = 1 + burst * (2 + 5 * point.depth);
      const px = centerX + (tx - centerX) * zoom;
      const py = centerY + (ty - centerY) * zoom;
      const trail = .085 * Math.sin(flight * Math.PI) + .12 * burst;
      context.globalAlpha = (.65 + .3 * Math.sin(i + t * 5)) * (1 - settle * .45);
      context.fillStyle = i % 3 ? "#ffcf42" : "#fff8d3";
      context.fillRect(px, py, point.size, point.size);
      if (trail > .002) {
        context.strokeStyle = context.fillStyle;
        context.lineWidth = point.size * .72;
        context.beginPath();
        context.moveTo(px, py);
        context.lineTo(px + (centerX - px) * trail, py + (centerY - py) * trail);
        context.stroke();
      }
    }
    context.save();
    context.translate(centerX + dx * .22, centerY + dy * .22);
    context.rotate(-.27 + pointer.y * .13);
    context.scale(1 + burst * 4, 1 + burst * 4);
    for (let i = 0; i < 3; i++) {
      const r = radius * (1.48 + i * .29);
      const h = r * (.25 + i * .04);
      context.beginPath();
      context.ellipse(0, 0, r, h, 0, 0, tau);
      context.strokeStyle = "#ffda69";
      context.globalAlpha = .32 * flight;
      context.lineWidth = .8;
      context.stroke();
      const a = i * 2.3 + t * (2.1 - i * .34);
      context.beginPath();
      context.arc(r * Math.cos(a), h * Math.sin(a), 3.4 - i * .6, 0, tau);
      context.fillStyle = "#fff2b0";
      context.shadowBlur = 12;
      context.shadowColor = "#ffd329";
      context.globalAlpha = flight;
      context.fill();
      context.shadowBlur = 0;
    }
    context.restore();
    if (t < 4) frame = requestAnimationFrame(paint);
    else window.stopOrbit();
  }

  window.stopOrbit = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", steer);
    window.removeEventListener("pointerdown", steer);
    context.clearRect(0, 0, width || 0, height || 0);
  };
  window.startOrbit = jump => {
    jumpDuration = jump;
    window.stopOrbit();
    pointer.x = pointer.y = 0;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", steer, {passive:true});
    window.addEventListener("pointerdown", steer, {passive:true});
    startTime = performance.now();
    frame = requestAnimationFrame(paint);
  };
})();
