// main.js
// Entry point: carrega movies.json, inicializa o jogo e conecta UI + lógica.

import * as UI from './ui.js';
import * as Game from './gameLogic.js';
import * as Daily from './daily.js';
import * as Storage from './storage.js';

const MOVIES_PATH = '/data/movies.json'; // arquivo fornecido pelo usuário

async function boot() {
  UI.setMessage('Carregando filmes...');
  try {
    const res = await fetch(MOVIES_PATH, { cache: 'no-cache' });
    if (!res.ok) throw new Error('Falha ao carregar movies.json — verifique o caminho e o arquivo.');
    const movies = await res.json();

    if (!Array.isArray(movies) || movies.length === 0) {
      UI.setMessage('movies.json carregado, mas vazio ou inválido.');
      return;
    }

    // selecionar filme do dia
    const dateSeed = Daily.getDateSeed();
    const movieIndex = Daily.getMovieIndex(dateSeed, movies.length);
    const movie = movies[movieIndex];

    // carregar progresso armazenado
    const progress = Storage.loadProgress(dateSeed);
    const initialState = {
      movie,
      movieIndex,
      dateSeed,
      guesses: progress?.guesses ?? [],
      status: progress?.status ?? 'playing', // playing | won | lost
      revealedCount: progress?.revealedCount ?? 0
    };

    // inicializar UI com estado
    UI.init({
      onSubmitGuess: handleGuess,
      onShare: handleShare,
      onResetDev: handleResetDev
    });

    // render inicial
    UI.renderInitial(initialState);

    // if previously finished, disable input
    if (initialState.status !== 'playing') {
      UI.setGameOver(initialState.status, initialState.movie.title);
    }

    UI.setMessage('');

    // attach shortcut for Enter key (already in form)
  } catch (err) {
    console.error(err);
    UI.setMessage('Erro: ' + err.message);
  }
}

async function handleGuess(guessText) {
  // normalize
  const dateSeed = Daily.getDateSeed();
  const progress = Storage.loadProgress(dateSeed) || {};
  // on each guess we should have movie stored; get it via Daily + movies.json again? store movie title in progress if exists
  // To keep it simple: main maintains movie in UI state; we ask UI for current movie
  const movie = UI.getCurrentMovie();
  if (!movie) {
    UI.setMessage('Filme do dia não carregado.');
    return;
  }

  if (progress.status && progress.status !== 'playing') {
    UI.setMessage('Jogo já finalizado hoje.');
    UI.setGameOver(progress.status, movie.title);
    return;
  }

  const normalized = guessText.trim();
  if (!normalized) {
    UI.setMessage('Digite um palpite antes de enviar.');
    return;
  }

  // validate guess (simple non-empty); call game logic to check
  const guessResult = Game.checkGuess(normalized, movie.title);

  // update guesses array and drawn clue logic
  const newGuesses = (progress.guesses || []).concat([{ guess: normalized, correct: guessResult.correct }]);
  let revealedCount = progress.revealedCount || 0;

  if (guessResult.correct) {
    // win
    Storage.saveProgress(dateSeed, {
      guesses: newGuesses,
      status: 'won',
      revealedCount
    });
    UI.updateAfterGuess(newGuesses);
    UI.setWin(movie.title, newGuesses.length);
    UI.setGameOver('won', movie.title);
  } else {
    // incorrect
    // reveal next clue (max 5 clues). The order specified in prompt:
    // 1 emoji, 2 object, 3 vague word, 4 vaguePlot, 5 year
    if (revealedCount < 5) revealedCount++;
    const status = (newGuesses.length >= 6) ? 'lost' : 'playing';
    Storage.saveProgress(dateSeed, {
      guesses: newGuesses,
      status,
      revealedCount
    });

    UI.updateAfterGuess(newGuesses);
    UI.revealClues(revealedCount, movie);

    if (status === 'lost') {
      UI.setMessage(`Game over — o filme era: "${movie.title}"`);
      UI.setGameOver('lost', movie.title);
    } else {
      UI.setMessage(`Errado — tenta outra vez. Pistas liberadas: ${revealedCount}/5`);
    }
  }
}

function handleShare() {
  const dateSeed = Daily.getDateSeed();
  const progress = Storage.loadProgress(dateSeed);
  const movie = UI.getCurrentMovie();
  const dayNumber = Daily.getDayNumber(dateSeed);
  const attempts = progress?.guesses?.length ?? 0;
  const status = progress?.status ?? 'playing';
  const shareText = Game.generateShare({
    title: 'CHEEZY',
    dayNumber,
    status,
    attempts,
    movieTitle: movie?.title ?? '—',
    guesses: progress?.guesses ?? []
  });

  // copy to clipboard
  navigator.clipboard?.writeText(shareText).then(() => {
    UI.setMessage('Resultado copiado para a área de transferência!');
    UI.showSharePreview(shareText);
  }).catch(() => {
    UI.setMessage('Não foi possível copiar automaticamente — o texto apareceu abaixo.');
    UI.showSharePreview(shareText);
  });
}

function handleResetDev() {
  // Para desenvolvimento: remove progress for today
  const dateSeed = Daily.getDateSeed();
  Storage.clearProgress(dateSeed);
  UI.setMessage('Progresso do dia reiniciado (modo dev). Recarregue a página.');
  UI.disableInput(false);
}

boot();
