// daily.js
// Rotinas para selecionar o filme do dia a partir de uma seed YYYY-MM-DD
// Usa um hash determinístico da data para produzir um índice [0, moviesLength-1]
// Também exporta um "day number" para exibição (#128)

export function getDateSeed(date = null) {
  // retorna string YYYY-MM-DD do timezone local
  const d = date ? new Date(date) : new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getMovieIndex(dateSeed, moviesLength) {
  // hash simples (djb2) da string dateSeed
  let hash = 5381;
  for (let i = 0; i < dateSeed.length; i++) {
    hash = ((hash << 5) + hash) + dateSeed.charCodeAt(i);
    hash = hash & 0xffffffff;
  }
  const idx = Math.abs(hash) % moviesLength;
  return idx;
}

/**
 * Retorna um número sequencial de dia para o "número do jogo".
 * Por exemplo, dias desde 2023-01-01 + 1
 */
export function getDayNumber(dateSeedStr) {
  const epoch = new Date('2023-01-01T00:00:00');
  const d = new Date(dateSeedStr + 'T00:00:00');
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((d - epoch) / msPerDay);
  return diff + 1;
}
