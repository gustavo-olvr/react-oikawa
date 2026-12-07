import { useEffect, useMemo, useState } from 'react';

const CHAVE = 'oikawa_rascunho';
const CHAVE_NOME = 'oikawa_contador_nome';
const VALIDADE_MS = 24 * 60 * 60 * 1000;

function lerRascunho() {
  try {
    const r = JSON.parse(localStorage.getItem(CHAVE));
    if (!r || !r.category || !Array.isArray(r.lote) || !r.lote.length) return null;
    if (Date.now() - r.salvoEm > VALIDADE_MS) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return r;
  } catch {
    return null;
  }
}

// Estado do lote em andamento. Salvo no aparelho a cada alteração, então não se perde
// se a aba fechar ou o celular travar.
export default function useLote() {
  const [inicial] = useState(lerRascunho);
  const [category, setCategory] = useState(inicial?.category || '');
  const [user, setUser] = useState(
    () => inicial?.user || localStorage.getItem(CHAVE_NOME) || ''
  );
  const [lote, setLote] = useState(inicial?.lote || []);

  useEffect(() => {
    try {
      if (lote.length) {
        localStorage.setItem(CHAVE, JSON.stringify({ category, user, lote, salvoEm: Date.now() }));
      } else {
        localStorage.removeItem(CHAVE);
      }
    } catch {
      /* armazenamento indisponível: segue sem rascunho */
    }
  }, [category, user, lote]);

  const total = useMemo(() => lote.reduce((soma, item) => soma + item.quantidade, 0), [lote]);

  const abrir = cat => {
    setCategory(cat);
    setLote([]);
  };

  const iniciar = nome => {
    try { localStorage.setItem(CHAVE_NOME, nome); } catch { /* ignora */ }
    setUser(nome);
    setLote([]);
  };

  // Mesma variedade + tamanho soma na mesma linha.
  const adicionar = novos =>
    setLote(prev => {
      const proximo = [...prev];
      for (const novo of novos) {
        const i = proximo.findIndex(
          x => x.variedade === novo.variedade && x.tamanho === novo.tamanho
        );
        if (i >= 0) proximo[i] = { ...proximo[i], quantidade: proximo[i].quantidade + novo.quantidade };
        else proximo.push(novo);
      }
      return proximo;
    });

  const remover = id => {
    const index = lote.findIndex(item => item.id === id);
    if (index < 0) return null;
    const item = lote[index];
    setLote(prev => prev.filter(x => x.id !== id));
    return { item, index };
  };

  const restaurar = (item, index) =>
    setLote(prev => {
      if (prev.some(x => x.id === item.id)) return prev;
      const proximo = [...prev];
      proximo.splice(Math.min(index, proximo.length), 0, item);
      return proximo;
    });

  const alterarQuantidade = (id, quantidade) => {
    const q = Math.max(1, Math.min(99999, Math.round(quantidade)));
    setLote(prev => prev.map(item => (item.id === id ? { ...item, quantidade: q } : item)));
  };

  const fechar = () => {
    setCategory('');
    setLote([]);
  };

  return { category, user, lote, total, abrir, iniciar, adicionar, remover, restaurar, alterarQuantidade, fechar };
}
