// gameLogic.js
// Regras do jogo: validação, comparação case-insensitive, geração do texto de compartilhamento

/**
 * Check if guess matches title (case-insensitive, ignore diacritics and extra spaces).
 * Returns { correct: boolean }
 */
export function checkGuess(guess, title) {
  const g = normalize(guess);
  const t = normalize(title);
  return { correct: g === t };
}

function normalize(s) {
  return String(s)
    .trim()
    .toLowerCase()
    .normalize('NFD') // separa acentos
    .replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^a-z0-9\s]/g, '') // remove pontuação
    .replace(/\s+/g, ' ');
}

/**
 * Gera o texto de compartilhamento estilo Wordle/ASCII.
 * Ex:
 * 🍿 CHEEZY #128
 * Acertei em 4 tentativas!
 * █░█░██
 */
export function generateShare({ title = 'CHEEZY', dayNumber = 0, status = 'lost', attempts = 6, movieTitle = '', guesses = [] }) {
  const header = `🍿 ${title} #${dayNumber}`;
  const resultLine = (status === 'won') ? `Acertei em ${attempts} tentativa(s)!` : `Não consegui — ${movieTitle}`;
  // generate a simple bar of squares with win for correct attempt (first correct) or all fails
  const squares = guesses.map(g => g.correct ? '█' : '░').join('');
  const gridline = squares + (squares.length < 6 ? '░'.repeat(6 - squares.length) : '');

  const footer = `https://example.com/cheezy  `; // placeholder (optional)
  return `${header}\n${resultLine}\n${gridline}\n\n${footer}`;
}
