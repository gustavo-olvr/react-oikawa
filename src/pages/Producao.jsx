import { useState } from 'react';
import { tamanhos, variedadesConfig } from '../data/variedades';
import { novoId } from '../utils/datas';

export default function Producao({
  category,
  lote,
  total,
  onAddItems,
  onRemoveItem,
  onChangeQty,
  onOpenModal,
  onExport,
  onBack,
  onError
}) {
  const variedades = variedadesConfig[category] || [];
  const vazio = { tamanho: '', quantidade: '' };
  const [inputs, setInputs] = useState(() =>
    Object.fromEntries(variedades.map(v => [v.nome, { ...vazio }]))
  );

  const update = (nome, field, value) =>
    setInputs(prev => ({ ...prev, [nome]: { ...prev[nome], [field]: value } }));

  const adicionar = () => {
    const novos = [];

    for (const variedade of variedades) {
      const item = inputs[variedade.nome];
      const quantidade = parseInt(item.quantidade, 10);

      if (quantidade > 0) {
        if (!item.tamanho) return onError(`Escolha o tamanho para: ${variedade.nome}`);
        novos.push({
          id: novoId(),
          variedade: variedade.nome,
          tamanho: item.tamanho,
          quantidade: Math.min(quantidade, 99999)
        });
      }
    }

    if (!novos.length) return onError('Digite a quantidade em pelo menos uma flor para adicionar.');

    setInputs(prev => {
      const next = { ...prev };
      novos.forEach(item => { next[item.variedade] = { ...vazio }; });
      return next;
    });
    onAddItems(novos);
  };

  const confirmarQtd = (item, input) => {
    const valor = parseInt(input.value, 10);
    if (valor >= 1) onChangeQty(item.id, valor);
    else input.value = item.quantidade;
  };

  return (
    <section className="screen">
      <div className="glass-card wide">
        <div className="header-bar">
          <h2>Lote Aberto: {category}</h2>
        </div>

        <div className="card-body production-layout">
          <div className="col-input">
            <h3>ADICIONAR VARIEDADES</h3>

            <div className="table-container">
              <table className="production-table">
                <thead>
                  <tr>
                    <th>Variedade</th>
                    <th>Cor</th>
                    <th>Tamanho</th>
                    <th>Quantidade</th>
                  </tr>
                </thead>
                <tbody>
                  {variedades.map(v => (
                    <tr key={v.nome}>
                      <td><strong>{v.nome}</strong></td>
                      <td><span className={`color-dot ${v.cor}`} role="img" aria-label={v.cor}></span></td>
                      <td>
                        <select
                          className="table-select"
                          aria-label={`Tamanho de ${v.nome}`}
                          value={inputs[v.nome]?.tamanho || ''}
                          onChange={e => update(v.nome, 'tamanho', e.target.value)}
                        >
                          <option value="">Tam.</option>
                          {tamanhos.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          className="table-input"
                          aria-label={`Quantidade de ${v.nome}`}
                          placeholder="0"
                          min="0"
                          max="99999"
                          inputMode="numeric"
                          value={inputs[v.nome]?.quantidade || ''}
                          onChange={e => update(v.nome, 'quantidade', e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button type="button" className="btn-add" onClick={adicionar}>
              Adicionar ao Lote
            </button>
          </div>

          <div className="col-summary">
            <h3>LOTE ATUAL</h3>

            <div className="stats-row">
              <div className="stat-box">ITENS <strong>{lote.length}</strong></div>
              <div className="stat-box">TOTAL DE FLORES <strong>{total}</strong></div>
            </div>

            <div className="lote-items-container">
              {lote.length === 0 ? (
                <div className="empty-state">Lote vazio. Adicione itens ao lado.</div>
              ) : (
                lote.map(item => {
                  const nome = `${item.variedade} ${item.tamanho}`;
                  return (
                    <div className="item-no-lote" key={item.id}>
                      <div>
                        <strong>{item.variedade}</strong><br />
                        <small>{item.tamanho}</small>
                      </div>
                      <div className="item-actions">
                        <button
                          type="button"
                          className="btn-qty"
                          aria-label={`Diminuir ${nome}`}
                          disabled={item.quantidade <= 1}
                          onClick={() => onChangeQty(item.id, item.quantidade - 1)}
                        >−</button>
                        <input
                          key={`${item.id}-${item.quantidade}`}
                          className="qty-input"
                          type="number"
                          inputMode="numeric"
                          aria-label={`Quantidade de ${nome}`}
                          defaultValue={item.quantidade}
                          onBlur={e => confirmarQtd(item, e.target)}
                          onKeyDown={e => e.key === 'Enter' && e.target.blur()}
                        />
                        <button
                          type="button"
                          className="btn-qty"
                          aria-label={`Aumentar ${nome}`}
                          onClick={() => onChangeQty(item.id, item.quantidade + 1)}
                        >+</button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="btn-remove-item"
                          aria-label={`Remover ${nome}`}
                        >X</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="action-stack">
              <button type="button" onClick={onOpenModal} className="btn-finish">
                Encerrar e Enviar Lote
              </button>
              <button type="button" onClick={onExport} className="btn-export">
                Exportar CSV
              </button>
              <button type="button" onClick={onBack} className="btn-text-only danger">
                Voltar ao início (o lote fica salvo)
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
