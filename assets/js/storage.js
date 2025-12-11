// storage.js
// Salva e carrega progresso no localStorage.
// Chave por dia: cheezy-progress-YYYY-MM-DD

const PREFIX = 'cheezy-progress-';

export function loadProgress(dateSeed) {
  try {
    const raw = localStorage.getItem(PREFIX + dateSeed);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.warn('Erro ao ler localStorage', err);
    return null;
  }
}

export function saveProgress(dateSeed, data) {
  try {
    const toSave = {
      ...loadProgress(dateSeed),
      ...data
    };
    localStorage.setItem(PREFIX + dateSeed, JSON.stringify(toSave));
  } catch (err) {
    console.warn('Erro ao salvar progresso', err);
  }
}

export function clearProgress(dateSeed) {
  try {
    localStorage.removeItem(PREFIX + dateSeed);
  } catch (err) {
    console.warn('Erro ao limpar progresso', err);
  }
}

/**
 * Verifica se já jogou hoje (usando status saved for today's seed)
 */
export function playedToday(dateSeed) {
  const p = loadProgress(dateSeed);
  return p && p.status && (p.status === 'won' || p.status === 'lost');
}
