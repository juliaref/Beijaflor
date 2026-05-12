/* ===================== NAVIGATION ===================== */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const screen = document.getElementById(id);
  if (screen) {
    screen.classList.add('active');
    screen.style.display = 'flex';
  }
}

function goHome() {
  showScreen('home-screen');
  if (typeof stopGame1 === 'function') stopGame1();
  if (typeof stopGame2 === 'function') stopGame2();
}

/* ===================== CARD CLICK → MODAL ===================== */
document.querySelectorAll('.game-card').forEach(card => {
  card.addEventListener('click', () => {
    const game = card.dataset.game;
    const msg = card.dataset.msg;
    const icon = card.querySelector('.card-icon').textContent;
    const title = card.querySelector('h2').textContent;

    document.getElementById('modal-icon').textContent = icon;
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-msg').textContent = msg;
    document.getElementById('card-modal').classList.remove('hidden');

    document.getElementById('modal-play-btn').onclick = () => {
      document.getElementById('card-modal').classList.add('hidden');
      showScreen(game + '-screen');
      if (game === 'game1' && typeof initGame1 === 'function') initGame1();
      if (game === 'game2' && typeof initGame2 === 'function') initGame2();
      if (game === 'game3' && typeof initGame3 === 'function') initGame3();
    };
  });
});

document.getElementById('modal-close-btn').addEventListener('click', () => {
  document.getElementById('card-modal').classList.add('hidden');
});

document.getElementById('card-modal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    document.getElementById('card-modal').classList.add('hidden');
  }
});
