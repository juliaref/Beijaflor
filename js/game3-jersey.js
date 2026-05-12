/* ===================== GAME 3 - PERSONALIZAR CAMISETA ===================== */
(function () {
  const NBA_TEAMS = {
    'Atlântico': [
      { name: 'Boston Celtics', abbr: 'BOS', primary: '#007a33', secondary: '#fff', accent: '#ba9653', logo: '☘️' },
      { name: 'Philadelphia 76ers', abbr: 'PHI', primary: '#006bb6', secondary: '#ed174c', accent: '#fff', logo: '7️⃣' },
      { name: 'New York Knicks', abbr: 'NYK', primary: '#006bb6', secondary: '#f58426', accent: '#fff', logo: '🏙️' },
      { name: 'Toronto Raptors', abbr: 'TOR', primary: '#ce1141', secondary: '#000', accent: '#a1a1a4', logo: '🦖' },
    ],
    'Pacífico': [
      { name: 'Golden State Warriors', abbr: 'GSW', primary: '#1d428a', secondary: '#ffc72c', accent: '#fff', logo: '⭐' },
      { name: 'LA Clippers', abbr: 'LAC', primary: '#c8102e', secondary: '#1d428a', accent: '#fff', logo: '⛵' },
      { name: 'Los Angeles Lakers', abbr: 'LAL', primary: '#552583', secondary: '#fdb927', accent: '#fff', logo: '💜' },
      { name: 'Phoenix Suns', abbr: 'PHX', primary: '#1d1160', secondary: '#e56020', accent: '#fff', logo: '☀️' },
    ],
    'Central': [
      { name: 'Chicago Bulls', abbr: 'CHI', primary: '#ce1141', secondary: '#000', accent: '#fff', logo: '🐂' },
      { name: 'Cleveland Cavaliers', abbr: 'CLE', primary: '#860038', secondary: '#041e42', accent: '#fdbb30', logo: '⚔️' },
      { name: 'Detroit Pistons', abbr: 'DET', primary: '#c8102e', secondary: '#1d42ba', accent: '#fff', logo: '🏎️' },
      { name: 'Indiana Pacers', abbr: 'IND', primary: '#002d62', secondary: '#fdbb30', accent: '#fff', logo: '🏁' },
    ],
    'Sudeste': [
      { name: 'Atlanta Hawks', abbr: 'ATL', primary: '#e03a3e', secondary: '#c1d32f', accent: '#fff', logo: '🦅' },
      { name: 'Charlotte Hornets', abbr: 'CHA', primary: '#1d1160', secondary: '#00788c', accent: '#a1a1a4', logo: '🐝' },
      { name: 'Miami Heat', abbr: 'MIA', primary: '#98002e', secondary: '#000', accent: '#f9a01b', logo: '🔥' },
      { name: 'Orlando Magic', abbr: 'ORL', primary: '#0077c0', secondary: '#000', accent: '#c4ced4', logo: '✨' },
    ],
    'Noroeste': [
      { name: 'Denver Nuggets', abbr: 'DEN', primary: '#0e2240', secondary: '#fec524', accent: '#8b2131', logo: '⛏️' },
      { name: 'Minnesota Timberwolves', abbr: 'MIN', primary: '#0c2340', secondary: '#236192', accent: '#78be20', logo: '🐺' },
      { name: 'Oklahoma City Thunder', abbr: 'OKC', primary: '#007ac1', secondary: '#ef6100', accent: '#002d62', logo: '⚡' },
      { name: 'Utah Jazz', abbr: 'UTA', primary: '#002b5c', secondary: '#00471b', accent: '#f9a01b', logo: '🎵' },
    ],
    'Sudoeste': [
      { name: 'Dallas Mavericks', abbr: 'DAL', primary: '#00538c', secondary: '#002b5e', accent: '#b8c4ca', logo: '🐴' },
      { name: 'Houston Rockets', abbr: 'HOU', primary: '#ce1141', secondary: '#000', accent: '#c4ced4', logo: '🚀' },
      { name: 'Memphis Grizzlies', abbr: 'MEM', primary: '#5d76a9', secondary: '#12173f', accent: '#f5b112', logo: '🐻' },
      { name: 'New Orleans Pelicans', abbr: 'NOP', primary: '#0c2340', secondary: '#c8102e', accent: '#85714d', logo: '🦅' },
    ]
  };

  let selectedTeam = null;
  let currentView = 'front';
  let jerseyStyle = 'tank';
  let playerName = 'SEU NOME';
  let playerNumber = '00';
  let initialized = false;

  function initGame3() {
    if (initialized) {
      renderJersey();
      return;
    }
    initialized = true;
    buildDivisionTabs();
    selectDivision(Object.keys(NBA_TEAMS)[0]);
    setupListeners();
    renderJersey();
  }

  function buildDivisionTabs() {
    const container = document.getElementById('division-tabs');
    container.innerHTML = '';
    Object.keys(NBA_TEAMS).forEach(div => {
      const btn = document.createElement('button');
      btn.className = 'div-tab';
      btn.textContent = div;
      btn.addEventListener('click', () => selectDivision(div));
      container.appendChild(btn);
    });
  }

  function selectDivision(divName) {
    document.querySelectorAll('.div-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.div-tab').forEach(t => {
      if (t.textContent === divName) t.classList.add('active');
    });

    const list = document.getElementById('teams-list');
    list.innerHTML = '';
    NBA_TEAMS[divName].forEach(team => {
      const btn = document.createElement('button');
      btn.className = 'team-btn';
      btn.style.background = `linear-gradient(135deg, ${team.primary}, ${darken(team.primary, 30)})`;
      btn.innerHTML = `<span class="team-logo-text">${team.logo}</span>${team.abbr}`;
      btn.addEventListener('click', () => {
        document.querySelectorAll('.team-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTeam = team;
        renderJersey();
      });
      list.appendChild(btn);
    });

    // Auto-select first team
    if (!selectedTeam || !NBA_TEAMS[divName].includes(selectedTeam)) {
      selectedTeam = NBA_TEAMS[divName][0];
      list.querySelector('.team-btn').classList.add('active');
      renderJersey();
    }
  }

  function setupListeners() {
    // View tabs
    document.querySelectorAll('.view-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.view-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentView = tab.dataset.view;
        renderJersey();
      });
    });

    // Jersey style
    document.getElementById('jersey-style').addEventListener('change', (e) => {
      jerseyStyle = e.target.value;
      renderJersey();
    });

    // Name & number
    document.getElementById('jersey-name').addEventListener('input', (e) => {
      playerName = e.target.value.toUpperCase() || 'SEU NOME';
      renderJersey();
    });

    document.getElementById('jersey-number').addEventListener('input', (e) => {
      playerNumber = e.target.value || '00';
      renderJersey();
    });

    // Finish button
    document.getElementById('btn-finish-jersey').addEventListener('click', showFinalResult);
  }

  function renderJersey() {
    const canvas = document.getElementById('jersey-canvas');
    const ctx = canvas.getContext('2d');
    drawJersey(ctx, canvas.width, canvas.height, currentView);
  }

  function drawJersey(ctx, w, h, view) {
    if (!selectedTeam) return;
    ctx.clearRect(0, 0, w, h);

    const team = selectedTeam;
    const cx = w / 2;
    const topY = 40;

    // Jersey body shape
    ctx.save();
    ctx.beginPath();
    if (jerseyStyle === 'tank') {
      // Tank top (regata)
      ctx.moveTo(cx - 80, topY);
      ctx.quadraticCurveTo(cx - 100, topY + 20, cx - 110, topY + 80); // left shoulder
      ctx.lineTo(cx - 120, topY + 350); // left side
      ctx.quadraticCurveTo(cx - 120, topY + 380, cx - 100, topY + 390);
      ctx.lineTo(cx + 100, topY + 390);
      ctx.quadraticCurveTo(cx + 120, topY + 380, cx + 120, topY + 350);
      ctx.lineTo(cx + 110, topY + 80); // right side
      ctx.quadraticCurveTo(cx + 100, topY + 20, cx + 80, topY); // right shoulder
      // Neckline
      ctx.quadraticCurveTo(cx + 40, topY + 40, cx, topY + 50);
      ctx.quadraticCurveTo(cx - 40, topY + 40, cx - 80, topY);
    } else {
      // Sleeved
      ctx.moveTo(cx - 70, topY);
      ctx.lineTo(cx - 160, topY + 100); // left sleeve
      ctx.lineTo(cx - 150, topY + 150);
      ctx.lineTo(cx - 110, topY + 120); // sleeve end
      ctx.lineTo(cx - 120, topY + 350);
      ctx.quadraticCurveTo(cx - 120, topY + 380, cx - 100, topY + 390);
      ctx.lineTo(cx + 100, topY + 390);
      ctx.quadraticCurveTo(cx + 120, topY + 380, cx + 120, topY + 350);
      ctx.lineTo(cx + 110, topY + 120); // right sleeve end
      ctx.lineTo(cx + 150, topY + 150);
      ctx.lineTo(cx + 160, topY + 100); // right sleeve
      ctx.lineTo(cx + 70, topY);
      // Neckline
      ctx.quadraticCurveTo(cx + 30, topY + 35, cx, topY + 40);
      ctx.quadraticCurveTo(cx - 30, topY + 35, cx - 70, topY);
    }
    ctx.closePath();

    // Fill with team color gradient
    const grad = ctx.createLinearGradient(cx - 120, topY, cx + 120, topY + 400);
    grad.addColorStop(0, team.primary);
    grad.addColorStop(0.5, team.primary);
    grad.addColorStop(1, darken(team.primary, 20));
    ctx.fillStyle = grad;
    ctx.fill();

    // Border
    ctx.strokeStyle = team.secondary;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Side stripe
    ctx.strokeStyle = team.secondary;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 115, topY + 100);
    ctx.lineTo(cx - 115, topY + 380);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 115, topY + 100);
    ctx.lineTo(cx + 115, topY + 380);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.restore();

    if (view === 'front') {
      drawFront(ctx, w, h, team, topY, cx);
    } else {
      drawBack(ctx, w, h, team, topY, cx);
    }

    // Jersey label
    ctx.font = 'bold 11px "Press Start 2P"';
    ctx.fillStyle = '#aaa';
    ctx.textAlign = 'center';
    ctx.fillText(view === 'front' ? '— FRENTE —' : '— COSTAS —', cx, h - 10);
  }

  function drawFront(ctx, w, h, team, topY, cx) {
    // Logo (upper left area)
    ctx.font = '36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(team.logo, cx - 65, topY + 110);

    // Team name (center)
    ctx.font = 'bold 20px "Press Start 2P"';
    ctx.fillStyle = team.accent || '#fff';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    // Handle long names
    const displayName = team.name.split(' ').pop();
    const fontSize = displayName.length > 8 ? 14 : 18;
    ctx.font = `bold ${fontSize}px "Press Start 2P"`;
    ctx.fillText(displayName.toUpperCase(), cx, topY + 200);

    // Player number (front)
    ctx.font = 'bold 72px "Press Start 2P"';
    ctx.fillStyle = team.secondary;
    ctx.strokeStyle = team.accent || '#fff';
    ctx.lineWidth = 2;
    const numStr = playerNumber.padStart(2, '0').substring(0, 2);
    ctx.fillText(numStr, cx, topY + 310);
    ctx.strokeText(numStr, cx, topY + 310);

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  function drawBack(ctx, w, h, team, topY, cx) {
    // NBA logo placeholder (top center)
    ctx.font = 'bold 14px "Press Start 2P"';
    ctx.fillStyle = team.accent || '#fff';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;

    // NBA silhouette simple
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx - 20, topY + 60, 40, 50);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(cx - 18, topY + 62, 36, 46);
    ctx.fillStyle = '#1d428a';
    ctx.fillRect(cx - 18, topY + 62, 18, 46);
    ctx.font = 'bold 10px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('NBA', cx, topY + 92);

    // Player name
    ctx.font = `bold ${playerName.length > 10 ? 14 : 18}px "Press Start 2P"`;
    ctx.fillStyle = team.accent || '#fff';
    ctx.fillText(playerName, cx, topY + 200);

    // Player number (back)
    ctx.font = 'bold 80px "Press Start 2P"';
    ctx.fillStyle = team.secondary;
    ctx.strokeStyle = team.accent || '#fff';
    ctx.lineWidth = 2;
    const numStr = playerNumber.padStart(2, '0').substring(0, 2);
    ctx.fillText(numStr, cx, topY + 320);
    ctx.strokeText(numStr, cx, topY + 320);

    ctx.shadowBlur = 0;
  }

  function showFinalResult() {
    const modal = document.getElementById('jersey-result-modal');
    modal.classList.remove('hidden');

    // Draw front
    const frontCanvas = document.getElementById('result-front-canvas');
    const fctx = frontCanvas.getContext('2d');
    drawJersey(fctx, frontCanvas.width, frontCanvas.height, 'front');

    // Draw back
    const backCanvas = document.getElementById('result-back-canvas');
    const bctx = backCanvas.getContext('2d');
    drawJersey(bctx, backCanvas.width, backCanvas.height, 'back');
  }

  function darken(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, (num >> 16) - percent);
    const g = Math.max(0, ((num >> 8) & 0x00FF) - percent);
    const b = Math.max(0, (num & 0x0000FF) - percent);
    return `rgb(${r},${g},${b})`;
  }

  window.initGame3 = initGame3;
})();
