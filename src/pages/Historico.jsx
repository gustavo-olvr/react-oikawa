import { useEffect, useMemo, useState } from 'react';
import { categorias, tamanhos } from '../data/variedades';
import { observarHistorico } from '../services/firebase';

export default function Historico({ history, hoje, onBack }) {
  const [dia, setDia] = useState(hoje);
  const [category, setCategory] = useState('');
  const [name, setName] = useState('');
  const [outroDia, setOutroDia] = useState({ dados: [], carregando: false, erro: false });

  // Hoje vem do App (já está sendo observado); outros dias abrem uma consulta própria.
  useEffect(() => {
    if (dia === hoje) return;
    setOutroDia({ dados: [], carregando: true, erro: false });
    return observarHistorico(
      dia,
      dados => setOutroDia({ dados, carregando: false, erro: false }),
      () => setOutroDia({ dados: [], carregando: false, erro: true })
    );
  }, [dia, hoje]);

  const lotes = dia === hoje ? history : outroDia.dados;

  const filtered = useMemo(() => {
    const cat = category.toLowerCase();
    const nome = name.toLowerCase().trim();

    return lotes.filter(lote => {
      const matchCat = !cat || lote.categoria?.toLowerCase() === cat;
      const matchNome = !nome || lote.responsavel?.toLowerCase().includes(nome);
      return matchCat && matchNome;
    });
  }, [lotes, category, name]);

  const resumo = useMemo(() => {
    const mapa = new Map();
    for (const lote of filtered) {
      for (const item of lote.itens || []) {
        const chave = `${lote.categoria}|${item.variedade}|${item.tamanho}`;
        const atual = mapa.get(chave) || {
          categoria: lote.categoria, variedade: item.variedade, tamanho: item.tamanho, quantidade: 0
        };
        atual.quantidade += item.quantidade;
        mapa.set(chave, atual);
      }
    }
    return [...mapa.values()].sort(
      (a, b) =>
        a.categoria.localeCompare(b.categoria) ||
        a.variedade.localeCompare(b.variedade) ||
        tamanhos.indexOf(a.tamanho) - tamanhos.indexOf(b.tamanho)
    );
  }, [filtered]);

  const totalGeral = filtered.reduce((soma, lote) => soma + (lote.total || 0), 0);

  return (
    <section className="screen">
      <div className="glass-card wide">
        <div className="header-bar history-header">
          <h2>Histórico de Lotes</h2>
          <button onClick={onBack} className="btn-close-history" aria-label="Fechar histórico">×</button>
        </div>

        <div className="history-filters">
          <input
            type="date"
            value={dia}
            max={hoje}
            onChange={e => setDia(e.target.value || hoje)}
            className="modern-input"
            aria-label="Dia"
          />

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="table-select"
            aria-label="Categoria"
          >
            <option value="">Todas as categorias</option>
            {categorias.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="modern-input"
            placeholder="Filtrar por contador..."
          />
        </div>

        <div className="card-body scrollable">
          {outroDia.erro && dia !== hoje ? (
            <div className="empty-state">Não foi possível carregar esse dia.</div>
          ) : outroDia.carregando && dia !== hoje ? (
            <div className="empty-state">Carregando...</div>
          ) : !filtered.length ? (
            <div className="empty-state">Nenhum lote encontrado.</div>
          ) : (
            <>
              <details className="resumo-dia" open>
                <summary>
                  Resumo do dia: {filtered.length} {filtered.length === 1 ? 'lote' : 'lotes'} ·{' '}
                  <strong>{totalGeral}</strong> flores
                </summary>
                <ul>
                  {resumo.map(r => (
                    <li key={`${r.categoria}|${r.variedade}|${r.tamanho}`}>
                      {r.categoria} — {r.variedade} ({r.tamanho}): <strong>{r.quantidade}</strong>
                    </li>
                  ))}
                </ul>
              </details>

              {filtered.map(lote => (
                <div className="history-card" key={lote.id}>
                  <div className="history-header">
                    <strong>{lote.categoria}</strong>
                    <small>{lote.pendente ? 'Aguardando envio · ' : ''}{lote.data}</small>
                  </div>
                  <p className="history-responsavel">
                    Contador: <strong>{lote.responsavel}</strong>
                  </p>
                  <p className="history-total">Total: {lote.total} flores</p>
                  <hr />
                  <ul>
                    {lote.itens?.map((item, index) => (
                      <li key={`${item.variedade}-${item.tamanho}-${index}`}>
                        • {item.variedade} ({item.tamanho}): <strong>{item.quantidade}x</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
