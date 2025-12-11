// ui.js
// Responsável pela renderização e interações DOM.
// Exporta init, renderInitial, updateAfterGuess, revealClues, setMessage, setWin, setGameOver, getCurrentMovie, showSharePreview, disableInput

let _state = {
  movie: null,
  guesses: [],
  revealedCount: 0,
  status: 'playing'
};

let callbacks = {
  onSubmitGuess: null,
  onShare: null,
  onResetDev: null
};

const elements = {};

export function init(cb) {
  callbacks = { ...callbacks, ...cb };

  elements.form = document.getElementById('guess-form');
  elements.input = document.getElementById('guess-input');
  elements.submit = document.getElementById('submit-btn');
  elements.triesLeft = document.getElementById('tries-left');
  elements.guessesCount = document.getElementById('guesses-count');
  elements.hints = document.getElementById('hints');
  elements.cliche = document.getElementById('cliche');
  elements.message = document.getElementById('message');
  elements.shareBtn = document.getElementById('share-btn');
  elements.resetBtn = document.getElementById('reset-btn');

  elements.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = elements.input.value;
    if (typeof callbacks.onSubmitGuess === 'function') callbacks.onSubmitGuess(val);
    elements.input.value = '';
    elements.input.focus();
  });

  elements.shareBtn.addEventListener('click', () => {
    if (typeof callbacks.onShare === 'function') callbacks.onShare();
  });

  elements.resetBtn.addEventListener('click', () => {
    if (typeof callbacks.onResetDev === 'function') callbacks.onResetDev();
  });
}

export function renderInitial({ movie, movieIndex, dateSeed, guesses = [], status = 'playing', revealedCount = 0 }) {
  _state.movie = movie;
  _state.guesses = guesses;
  _state.revealedCount = revealedCount;
  _state.status = status;

  // render cliche
  elements.cliche.textContent = movie.cliche || 'Descrição indisponível.';

  // render counts
  elements.guessesCount.textContent = String(guesses.length);
  elements.triesLeft.textContent = String(6 - guesses.length);

  // render existing guesses visually (not a full grid, but simple)
  updateAfterGuess(guesses);

  // reveal clues according to revealedCount
  revealClues(revealedCount, movie);

  // enable share if finished
  elements.shareBtn.disabled = (status === 'playing');
}

export function updateAfterGuess(guesses) {
  _state.guesses = guesses;
  elements.guessesCount.textContent = String(guesses.length);
  elements.triesLeft.textContent = String(Math.max(6 - guesses.length, 0));
  elements.shareBtn.disabled = false; // allow share preview - but will only copy meaningful if game finished (main.js checks)
  // optionally show a small grid of attempts
  renderGuessesGrid(guesses);
}

function renderGuessesGrid(guesses) {
  // remove previous small grid preview if exists
  let grid = document.getElementById('guesses-grid');
  if (grid) grid.remove();

  grid = document.createElement('div');
  grid.id = 'guesses-grid';
  grid.style.marginTop = '8px';
  for (let g of guesses) {
    const sq = document.createElement('span');
    sq.className = 'share-square ' + (g.correct ? 'win' : 'fail');
    grid.appendChild(sq);
  }
  elements.hints.parentNode.insertBefore(grid, elements.hints);
}

export function revealClues(count, movie) {
  _state.revealedCount = count;
  // clues order:
  const clues = [
    { tag: 'Emoji', value: movie.emojis ?? '—' },
    { tag: 'Objeto', value: movie.object ?? '—' },
    { tag: 'Palavra', value: movie.vagueWord ?? '—' },
    { tag: 'VaguePlot', value: movie.vaguePlot ?? '—' },
    { tag: 'Ano', value: movie.year ?? '—' }
  ];

  // clear
  elements.hints.innerHTML = '';
  for (let i = 0; i < clues.length; i++) {
    const h = document.createElement('div');
    h.className = 'hint' + (i < count ? ' revealed' : '');
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = clues[i].tag;
    const val = document.createElement('div');
    val.className = 'value';
    val.textContent = i < count ? clues[i].value : '???';
    h.appendChild(tag);
    h.appendChild(val);
    elements.hints.appendChild(h);
  }
}

export function setMessage(text) {
  elements.message.textContent = text || '';
}

export function setWin(correctTitle, attempts) {
  elements.message.classList.add('win');
  elements.message.textContent = `ACERTOU! "${correctTitle}" — em ${attempts} tentativa(s).`;
  elements.shareBtn.disabled = false;
}

export function setGameOver(status, correctTitle) {
  elements.input.disabled = true;
  elements.submit.disabled = true;
  elements.input.classList.add('disabled');
  elements.shareBtn.disabled = false;
  _state.status = status;
  if (status === 'lost') {
    setMessage(`Você perdeu — o filme era "${correctTitle}"`);
    elements.message.classList.remove('win');
  }
  if (status === 'won') {
    // message already set in setWin
  }
}

export function getCurrentMovie() {
  return _state.movie;
}

export function showSharePreview(text) {
  // remove existing preview
  const existing = document.getElementById('share-preview');
  if (existing) existing.remove();

  const preview = document.createElement('div');
  preview.id = 'share-preview';
  preview.className = 'share-preview';
  preview.textContent = text;
  elements.hints.parentNode.insertBefore(preview, elements.hints.nextSibling);
}

export function disableInput(flag = true) {
  elements.input.disabled = flag;
  elements.submit.disabled = flag;
  if (flag) elements.input.classList.add('disabled');
  else elements.input.classList.remove('disabled');
}

