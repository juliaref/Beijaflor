/* ===================== GAME 1 - ARREMESSO ===================== */
(function () {
  let canvas, ctx, animId;
  let W, H;
  let score = 0;
  let ball = null;
  let aiming = false;
  let aimStart = null;
  let mousePos = { x: 0, y: 0 };
  let particles = [];
  let showingApplause = false;

  /* --- 8-bit Davi character pixel map (16x20) --- */
  const DAVI_PIXELS = [
    '....BBBB....',
    '...BBBBBB...',
    '..BSSBSSBB..',
    '..BSSBSSBB..',
    '..BBBBBBBB..',
    '...BMMMMB...',
    '....BBBB....',
    '..RRRRRRR...',
    '.RRRRRRRRR..',
    '.RRRRRRRRR..',
    '..RRRRRRR...',
    '..RRRWRRR...',
    '..RRRRRRR...',
    '...SSSSS....',
    '..SS...SS...',
    '..SS...SS...',
    '..BB...BB...',
    '..BB...BB...',
  ];
  const DAVI_COLORS = { B: '#4a3728', S: '#f5c6a0', R: '#e63946', M: '#e8998d', W: '#fff', '.': null };

  /* --- Hoop / Backboard --- */
  const HOOP = { rimY: 0, rimX: 0, rimW: 80, backboardH: 100, backboardW: 12 };

  function initGame1() {
    canvas = document.getElementById('game1-canvas');
    ctx = canvas.getContext('2d');
    resize();
    score = 0;
    document.getElementById('g1-score').textContent = '0';
    ball = null;
    aiming = false;
    particles = [];
    showingApplause = false;

    HOOP.rimX = W * 0.75;
    HOOP.rimY = H * 0.25;

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);

    window.addEventListener('resize', resize);
    loop();
  }

  function stopGame1() {
    cancelAnimationFrame(animId);
    if (canvas) {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
    }
    window.removeEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    W = canvas.width = parent.clientWidth;
    H = canvas.height = parent.clientHeight - 50;
    HOOP.rimX = W * 0.75;
    HOOP.rimY = H * 0.25;
  }

  /* --- Input --- */
  function getPlayerPos() {
    return { x: W * 0.2, y: H * 0.72 };
  }

  function onMouseDown(e) {
    if (ball && ball.active) return;
    aiming = true;
    const r = canvas.getBoundingClientRect();
    aimStart = { x: e.clientX - r.left, y: e.clientY - r.top };
    mousePos = { ...aimStart };
  }
  function onMouseMove(e) {
    const r = canvas.getBoundingClientRect();
    mousePos = { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function onMouseUp(e) {
    if (!aiming) return;
    aiming = false;
    shoot();
  }
  function onTouchStart(e) {
    e.preventDefault();
    if (ball && ball.active) return;
    aiming = true;
    const t = e.touches[0];
    const r = canvas.getBoundingClientRect();
    aimStart = { x: t.clientX - r.left, y: t.clientY - r.top };
    mousePos = { ...aimStart };
  }
  function onTouchMove(e) {
    e.preventDefault();
    const t = e.touches[0];
    const r = canvas.getBoundingClientRect();
    mousePos = { x: t.clientX - r.left, y: t.clientY - r.top };
  }
  function onTouchEnd(e) {
    if (!aiming) return;
    aiming = false;
    shoot();
  }

  function shoot() {
    const p = getPlayerPos();
    const dx = mousePos.x - aimStart.x;
    const dy = mousePos.y - aimStart.y;
    const power = Math.min(Math.sqrt(dx * dx + dy * dy) * 0.08, 18);
    const angle = Math.atan2(dy, dx);

    ball = {
      x: p.x + 20,
      y: p.y - 40,
      vx: Math.cos(angle) * power,
      vy: Math.sin(angle) * power,
      radius: 12,
      active: true,
      rotation: 0
    };
  }

  /* --- Update --- */
  function update() {
    if (ball && ball.active) {
      ball.vy += 0.35; // gravity
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.rotation += ball.vx * 0.05;

      // Check hoop collision
      const dx = ball.x - HOOP.rimX;
      const dy = ball.y - HOOP.rimY;
      if (Math.abs(dx) < HOOP.rimW / 2 && dy > -5 && dy < 25 && ball.vy > 0) {
        scored();
      }

      // Off screen
      if (ball.y > H + 50 || ball.x < -50 || ball.x > W + 50) {
        ball.active = false;
        ball = null;
      }
    }

    // Particles
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1;
      p.life--;
    });
  }

  function scored() {
    score++;
    document.getElementById('g1-score').textContent = score;
    ball.active = false;

    // Create particles
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: HOOP.rimX, y: HOOP.rimY + 20,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * -6,
        color: ['#ffd700', '#ff6b35', '#e63946', '#fff'][Math.floor(Math.random() * 4)],
        life: 60 + Math.random() * 30,
        size: 3 + Math.random() * 5
      });
    }

    // Show applause
    triggerApplause();

    setTimeout(() => { ball = null; }, 500);
  }

  function triggerApplause() {
    const overlay = document.getElementById('applause-overlay');
    const emojis = document.querySelector('.applause-emojis');
    emojis.textContent = '👏🎉🏀🎊👏🎉🏀🎊';
    overlay.classList.remove('hidden');
    overlay.style.animation = 'none';
    overlay.offsetHeight; // reflow
    overlay.style.animation = '';
    showingApplause = true;
    setTimeout(() => {
      overlay.classList.add('hidden');
      showingApplause = false;
    }, 2000);
  }

  /* --- Draw --- */
  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawCourt();
    drawHoop();
    drawDavi();
    if (aiming && aimStart) drawAimLine();
    if (ball && ball.active) drawBall(ball);
    drawParticles();
  }

  function drawCourt() {
    // Floor
    const floorY = H * 0.82;
    ctx.fillStyle = '#c4813a';
    ctx.fillRect(0, floorY, W, H - floorY);

    // Floor wood lines
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    for (let y = floorY; y < H; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = 0; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, floorY);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Court lines
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(W, floorY);
    ctx.stroke();

    // Three point arc
    ctx.beginPath();
    ctx.arc(HOOP.rimX, floorY, 180, Math.PI, 0, false);
    ctx.stroke();

    // Free throw line
    ctx.beginPath();
    ctx.moveTo(HOOP.rimX - 80, floorY - 120);
    ctx.lineTo(HOOP.rimX + 80, floorY - 120);
    ctx.stroke();

    // Wall
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, W, floorY);

    // Subtle gradient on wall
    const grad = ctx.createLinearGradient(0, 0, 0, floorY);
    grad.addColorStop(0, 'rgba(26,10,46,0.8)');
    grad.addColorStop(1, 'rgba(26,26,46,0.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, floorY);
  }

  function drawHoop() {
    const rx = HOOP.rimX;
    const ry = HOOP.rimY;

    // Backboard
    ctx.fillStyle = '#fff';
    ctx.fillRect(rx + HOOP.rimW / 2, ry - 40, HOOP.backboardW, HOOP.backboardH);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + HOOP.rimW / 2, ry - 40, HOOP.backboardW, HOOP.backboardH);

    // Small square on backboard
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + HOOP.rimW / 2 - 2, ry - 15, HOOP.backboardW + 4, 35);

    // Pole
    ctx.fillStyle = '#888';
    ctx.fillRect(rx + HOOP.rimW / 2 + 3, ry - 40, 6, -100);

    // Rim
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx - HOOP.rimW / 2, ry);
    ctx.lineTo(rx + HOOP.rimW / 2, ry);
    ctx.stroke();

    // Rim circles (connectors)
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(rx - HOOP.rimW / 2, ry, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx + HOOP.rimW / 2, ry, 5, 0, Math.PI * 2);
    ctx.fill();

    // Net
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.5;
    const netH = 50;
    const segments = 8;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const topX = rx - HOOP.rimW / 2 + t * HOOP.rimW;
      const botX = rx - HOOP.rimW / 4 + t * HOOP.rimW / 2;
      ctx.beginPath();
      ctx.moveTo(topX, ry);
      ctx.quadraticCurveTo((topX + botX) / 2, ry + netH * 0.6, botX, ry + netH);
      ctx.stroke();
    }
    // Horizontal net lines
    for (let j = 1; j <= 3; j++) {
      const ny = ry + (netH / 4) * j;
      const shrink = j * 5;
      ctx.beginPath();
      ctx.moveTo(rx - HOOP.rimW / 2 + shrink, ny);
      ctx.lineTo(rx + HOOP.rimW / 2 - shrink, ny);
      ctx.stroke();
    }
  }

  function drawDavi() {
    const p = getPlayerPos();
    const pixelSize = 4;
    const offsetX = p.x - (DAVI_PIXELS[0].length * pixelSize) / 2;
    const offsetY = p.y - DAVI_PIXELS.length * pixelSize;

    // If aiming, raise arm
    for (let row = 0; row < DAVI_PIXELS.length; row++) {
      for (let col = 0; col < DAVI_PIXELS[row].length; col++) {
        const c = DAVI_PIXELS[row][col];
        const color = DAVI_COLORS[c];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(offsetX + col * pixelSize, offsetY + row * pixelSize, pixelSize, pixelSize);
      }
    }

    // Draw arm holding ball (raised if aiming)
    if (aiming || (ball && ball.active)) {
      ctx.fillStyle = '#f5c6a0';
      const armX = offsetX + DAVI_PIXELS[0].length * pixelSize;
      const armY = offsetY + 6 * pixelSize;
      ctx.fillRect(armX, armY - 12, pixelSize * 2, pixelSize * 2);
      ctx.fillRect(armX + pixelSize * 2, armY - 20, pixelSize * 2, pixelSize * 2);

      // Ball in hand
      if (!ball || !ball.active) {
        drawBall({ x: armX + pixelSize * 3, y: armY - 28, radius: 12, rotation: 0 });
      }
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 5, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBall(b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rotation || 0);

    // Ball body
    const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, b.radius);
    grad.addColorStop(0, '#ff8c42');
    grad.addColorStop(0.7, '#e65100');
    grad.addColorStop(1, '#bf360c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.fill();

    // Lines on ball
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-b.radius, 0);
    ctx.lineTo(b.radius, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, b.radius * 0.7, -0.5, 0.5);
    ctx.stroke();

    ctx.restore();
  }

  function drawAimLine() {
    const p = getPlayerPos();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(p.x + 20, p.y - 40);

    const dx = mousePos.x - aimStart.x;
    const dy = mousePos.y - aimStart.y;
    const power = Math.min(Math.sqrt(dx * dx + dy * dy) * 0.08, 18);
    const angle = Math.atan2(dy, dx);

    // Preview trajectory
    let px = p.x + 20, py = p.y - 40;
    let vx = Math.cos(angle) * power;
    let vy = Math.sin(angle) * power;
    for (let i = 0; i < 20; i++) {
      vy += 0.35;
      px += vx;
      py += vy;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.globalAlpha = p.life / 90;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  function loop() {
    update();
    draw();
    animId = requestAnimationFrame(loop);
  }

  window.initGame1 = initGame1;
  window.stopGame1 = stopGame1;
})();
