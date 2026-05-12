/* ===================== GAME 2 - DEFESA (PULAR PARA BLOQUEAR) ===================== */
(function () {
  let canvas, ctx, animId;
  let W, H;
  let score = 0;
  let state = 'aiming'; // aiming | jumping | result
  let meter = { pos: 0, dir: 1, speed: 3 };
  let player = { x: 0, y: 0, baseY: 0, jumpY: 0, jumping: false };
  let opponent = { x: 0, y: 0, throwing: false, throwTimer: 0 };
  let incomingBall = null;
  let resultText = '';
  let resultTimer = 0;
  let round = 0;

  /* --- 8-bit defender pixel map --- */
  const DEFENDER_PIXELS = [
    '....BBBB....',
    '...BBBBBB...',
    '..BSSBSSBB..',
    '..BSSBSSBB..',
    '..BBBBBBBB..',
    '...BMMMMB...',
    '....BBBB....',
    '..LLLLLLLL..',
    '.LLLLLLLLLL.',
    '.LLLLLLLLLL.',
    '..LLLLLLLL..',
    '..LLWLLLLL..',
    '..LLLLLLLL..',
    '...SSSSS....',
    '..SS...SS...',
    '..SS...SS...',
    '..BB...BB...',
    '..BB...BB...',
  ];
  const DEF_COLORS = { B: '#4a3728', S: '#f5c6a0', L: '#1565c0', M: '#e8998d', W: '#fff', '.': null };

  /* --- Opponent pixel map --- */
  const OPP_PIXELS = [
    '....BBBB....',
    '...BBBBBB...',
    '..BSSBSSBB..',
    '..BSSBSSBB..',
    '..BBBBBBBB..',
    '...BMMMMB...',
    '....BBBB....',
    '..RRRRRRRR..',
    '.RRRRRRRRRR.',
    '.RRRRRRRRRR.',
    '..RRRRRRRR..',
    '..RRRWRRRR..',
    '..RRRRRRRR..',
    '...SSSSS....',
    '..SS...SS...',
    '..SS...SS...',
    '..BB...BB...',
    '..BB...BB...',
  ];
  const OPP_COLORS = { B: '#4a3728', S: '#f5c6a0', R: '#e63946', M: '#e8998d', W: '#fff', '.': null };

  function initGame2() {
    canvas = document.getElementById('game2-canvas');
    ctx = canvas.getContext('2d');
    resize();
    score = 0;
    round = 0;
    document.getElementById('g2-score').textContent = '0';
    state = 'aiming';
    meter = { pos: 0, dir: 1, speed: 2.5 };
    player.baseY = H * 0.75;
    player.y = player.baseY;
    player.x = W * 0.3;
    player.jumpY = 0;
    player.jumping = false;
    opponent.x = W * 0.75;
    opponent.y = H * 0.75;
    opponent.throwing = false;
    incomingBall = null;
    resultText = '';
    resultTimer = 0;

    canvas.addEventListener('click', onClick);
    canvas.addEventListener('touchstart', onTouch, { passive: false });
    window.addEventListener('resize', resize);
    loop();
  }

  function stopGame2() {
    cancelAnimationFrame(animId);
    if (canvas) {
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('touchstart', onTouch);
    }
    window.removeEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    W = canvas.width = parent.clientWidth;
    H = canvas.height = parent.clientHeight - 50;
    player.baseY = H * 0.75;
    player.x = W * 0.3;
    opponent.x = W * 0.75;
    opponent.y = H * 0.75;
  }

  function onClick(e) { handleInput(); }
  function onTouch(e) { e.preventDefault(); handleInput(); }

  function handleInput() {
    if (state !== 'aiming') return;
    state = 'jumping';

    // Calculate power from meter position (0-100)
    // Green zone: 40-60 (best), yellow: 20-40 & 60-80, red: 0-20 & 80-100
    const power = meter.pos;
    let jumpForce;
    if (power >= 40 && power <= 60) {
      jumpForce = H * 0.45; // max jump
    } else if (power >= 25 && power < 40 || power > 60 && power <= 75) {
      jumpForce = H * 0.30;
    } else {
      jumpForce = H * 0.15;
    }

    player.jumpTarget = jumpForce;
    player.jumpVel = -jumpForce * 0.08;
    player.jumping = true;

    // Opponent throws after a delay
    setTimeout(() => {
      const ballHeight = H * 0.2 + Math.random() * H * 0.35;
      incomingBall = {
        x: opponent.x - 20,
        y: opponent.y - 60,
        targetX: player.x,
        targetY: opponent.y - ballHeight,
        speed: 4 + round * 0.3,
        radius: 12,
        active: true
      };
      opponent.throwing = true;
    }, 300);
  }

  function update() {
    // Power meter oscillation
    if (state === 'aiming') {
      meter.pos += meter.dir * meter.speed;
      if (meter.pos >= 100) { meter.pos = 100; meter.dir = -1; }
      if (meter.pos <= 0) { meter.pos = 0; meter.dir = 1; }
    }

    // Player jump
    if (player.jumping) {
      player.y += player.jumpVel;
      player.jumpVel += 0.5; // gravity
      if (player.y >= player.baseY) {
        player.y = player.baseY;
        player.jumping = false;
        player.jumpVel = 0;
      }
    }

    // Incoming ball
    if (incomingBall && incomingBall.active) {
      const dx = incomingBall.targetX - incomingBall.x;
      const dy = incomingBall.targetY - incomingBall.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 10) {
        // Ball reached target area, check if blocked
        const playerTop = player.y - 72;
        const playerBot = player.y;
        const ballY = incomingBall.y;

        if (ballY >= playerTop && ballY <= playerBot && Math.abs(incomingBall.x - player.x) < 50) {
          // BLOCKED!
          score++;
          document.getElementById('g2-score').textContent = score;
          resultText = '🛡️ BLOQUEIO!';
          incomingBall.active = false;
        } else {
          resultText = '❌ PASSOU!';
          incomingBall.active = false;
        }
        state = 'result';
        resultTimer = 90;
      } else {
        incomingBall.x += (dx / dist) * incomingBall.speed;
        incomingBall.y += (dy / dist) * incomingBall.speed;
      }
    }

    // Result timer
    if (state === 'result') {
      resultTimer--;
      if (resultTimer <= 0) {
        state = 'aiming';
        round++;
        meter.speed = Math.min(2.5 + round * 0.3, 6);
        incomingBall = null;
        opponent.throwing = false;
        player.y = player.baseY;
        player.jumping = false;
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawCourt2();
    drawPowerMeter();
    drawCharacter(player.x, player.y, DEFENDER_PIXELS, DEF_COLORS);
    drawCharacter(opponent.x, opponent.y, OPP_PIXELS, OPP_COLORS);
    if (incomingBall && incomingBall.active) drawBall2(incomingBall);
    drawResult();
    drawInstructions();
  }

  function drawCourt2() {
    const floorY = H * 0.82;
    // Floor
    ctx.fillStyle = '#c4813a';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    for (let y = floorY; y < H; y += 12) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let x = 0; x < W; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, floorY); ctx.lineTo(x, H); ctx.stroke();
    }
    // Wall
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, W, floorY);
    const grad = ctx.createLinearGradient(0, 0, 0, floorY);
    grad.addColorStop(0, 'rgba(26,10,46,0.8)');
    grad.addColorStop(1, 'rgba(26,26,46,0.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, floorY);
    // Court line
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
    // Center circle
    ctx.beginPath();
    ctx.arc(W / 2, floorY, 60, Math.PI, 0);
    ctx.stroke();
  }

  function drawPowerMeter() {
    if (state !== 'aiming') return;
    const meterW = 300;
    const meterH = 30;
    const mx = (W - meterW) / 2;
    const my = H - 60;

    // Background
    ctx.fillStyle = '#222';
    ctx.fillRect(mx, my, meterW, meterH);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, meterW, meterH);

    // Red zones
    ctx.fillStyle = '#e63946';
    ctx.fillRect(mx, my, meterW * 0.25, meterH);
    ctx.fillRect(mx + meterW * 0.75, my, meterW * 0.25, meterH);

    // Yellow zones
    ctx.fillStyle = '#f4a261';
    ctx.fillRect(mx + meterW * 0.25, my, meterW * 0.15, meterH);
    ctx.fillRect(mx + meterW * 0.60, my, meterW * 0.15, meterH);

    // Green zone
    ctx.fillStyle = '#2a9d8f';
    ctx.fillRect(mx + meterW * 0.40, my, meterW * 0.20, meterH);

    // Indicator
    const indX = mx + (meter.pos / 100) * meterW;
    ctx.fillStyle = '#fff';
    ctx.fillRect(indX - 3, my - 5, 6, meterH + 10);

    // Label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('FORÇA DO PULO', W / 2, my - 12);

    // Instruction
    ctx.font = '10px "Press Start 2P"';
    ctx.fillStyle = '#ffd700';
    ctx.fillText('CLIQUE NO VERDE!', W / 2, my + meterH + 20);
  }

  function drawCharacter(x, y, pixels, colors) {
    const pixelSize = 4;
    const offsetX = x - (pixels[0].length * pixelSize) / 2;
    const offsetY = y - pixels.length * pixelSize;

    for (let row = 0; row < pixels.length; row++) {
      for (let col = 0; col < pixels[row].length; col++) {
        const c = pixels[row][col];
        const color = colors[c];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(offsetX + col * pixelSize, offsetY + row * pixelSize, pixelSize, pixelSize);
      }
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, H * 0.82 + 5, 25, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBall2(b) {
    ctx.save();
    const grad = ctx.createRadialGradient(b.x - 3, b.y - 3, 2, b.x, b.y, b.radius);
    grad.addColorStop(0, '#ff8c42');
    grad.addColorStop(0.7, '#e65100');
    grad.addColorStop(1, '#bf360c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(b.x - b.radius, b.y);
    ctx.lineTo(b.x + b.radius, b.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawResult() {
    if (state !== 'result') return;
    ctx.save();
    ctx.font = 'bold 28px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillStyle = resultText.includes('BLOQUEIO') ? '#2a9d8f' : '#e63946';
    ctx.shadowColor = resultText.includes('BLOQUEIO') ? '#2a9d8f' : '#e63946';
    ctx.shadowBlur = 20;
    ctx.fillText(resultText, W / 2, H * 0.4);
    ctx.restore();
  }

  function drawInstructions() {
    if (state === 'aiming' && round === 0) {
      ctx.font = '10px "Press Start 2P"';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.textAlign = 'center';
      ctx.fillText('O medidor vai de um lado pro outro', W / 2, 30);
      ctx.fillText('Clique quando estiver no VERDE!', W / 2, 50);
    }
  }

  function loop() {
    update();
    draw();
    animId = requestAnimationFrame(loop);
  }

  window.initGame2 = initGame2;
  window.stopGame2 = stopGame2;
})();
