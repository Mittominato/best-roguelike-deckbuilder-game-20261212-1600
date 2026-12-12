// The living backdrop: a deep-sea gradient with drifting plankton motes,
// moonlit wave bands, distant drowned spires and a particle system for
// combat bursts (embers, venom, spray, gold). One canvas behind the DOM UI.

const particles = [];
let motes = [];
let startTime = performance.now();

export function initSeaCanvas(canvas) {
  motes = Array.from({ length: 90 }, (_, i) => ({
    x: (i * 137.5) % 1280, y: (i * 89.3) % 720,
    r: 1 + (i % 3), speed: 4 + (i % 5) * 2.2, phase: i * 0.7,
  }));
  return canvas.getContext('2d');
}

export function burstParticles(x, y, colour, count = 22, power = 190) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.25 + Math.random() * 0.75) * power;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      life: 0.55 + Math.random() * 0.6, age: 0, r: 2 + Math.random() * 3.6, colour,
    });
  }
}
export function emberTrail(x, y) { burstParticles(x, y, '#ffb35c', 8, 90); }
export function venomSplash(x, y) { burstParticles(x, y, '#8ee06a', 18, 150); }
export function seaSpray(x, y) { burstParticles(x, y, '#bfe9ef', 20, 170); }
export function goldSparkle(x, y) { burstParticles(x, y, '#ffd166', 16, 130); }

function drawSpires(ctx, t, baseY, colour, seedOffset) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= 1280; x += 64) {
    const h = 46 + 58 * Math.abs(Math.sin((x + seedOffset) * 0.011)) + 22 * Math.sin(x * 0.05 + t * 0.05);
    ctx.lineTo(x + 32, baseY - h);
    ctx.lineTo(x + 64, baseY);
  }
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
}

export function drawSeaFrame(ctx, now, mood = 'sea') {
  const t = (now - startTime) / 1000;
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  if (mood === 'boss') { grad.addColorStop(0, '#1a0b26'); grad.addColorStop(0.55, '#2a1030'); grad.addColorStop(1, '#0a1a2e'); }
  else if (mood === 'map') { grad.addColorStop(0, '#0a3448'); grad.addColorStop(0.6, '#072a3d'); grad.addColorStop(1, '#041a28'); }
  else { grad.addColorStop(0, '#0d4258'); grad.addColorStop(0.5, '#083044'); grad.addColorStop(1, '#041a28'); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Moon and its glitter path.
  const moonX = 1090, moonY = 104;
  const glow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 150);
  glow.addColorStop(0, mood === 'boss' ? 'rgba(255,140,110,.5)' : 'rgba(255,226,154,.55)');
  glow.addColorStop(1, 'rgba(255,226,154,0)');
  ctx.fillStyle = glow; ctx.fillRect(moonX - 160, moonY - 160, 320, 320);
  ctx.fillStyle = mood === 'boss' ? '#ffb59a' : '#ffe9b0';
  ctx.beginPath(); ctx.arc(moonX, moonY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,140,80,.35)';
  ctx.beginPath(); ctx.arc(moonX - 11, moonY - 6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 13, moonY + 12, 5, 0, Math.PI * 2); ctx.fill();

  drawSpires(ctx, t, 470, 'rgba(6,34,48,.75)', 300);
  drawSpires(ctx, t, 545, 'rgba(4,24,36,.9)', 900);

  // Wave bands.
  for (let band = 0; band < 5; band++) {
    const y = 430 + band * 58;
    ctx.strokeStyle = `rgba(120,205,215,${0.1 + band * 0.035})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const yy = y + Math.sin(x * 0.016 + t * (0.7 + band * 0.16) + band * 2.1) * 7;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Drifting plankton motes.
  for (const mote of motes) {
    const x = (mote.x + t * mote.speed) % 1300 - 10;
    const y = mote.y + Math.sin(t * 0.6 + mote.phase) * 12;
    ctx.fillStyle = `rgba(190,240,230,${0.16 + 0.14 * Math.sin(t * 1.7 + mote.phase)})`;
    ctx.beginPath(); ctx.arc(x, y, mote.r, 0, Math.PI * 2); ctx.fill();
  }

  // Combat particles.
  const dt = 1 / 60;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 330 * dt; p.vx *= 0.985;
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
