const pad = n => String(n).padStart(2, '0');

export const diaLocal = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const inicioDoDia = dia => {
  const [y, m, d] = dia.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const fimDoDia = dia => {
  const d = inicioDoDia(dia);
  d.setDate(d.getDate() + 1);
  return d;
};

export const novoId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
