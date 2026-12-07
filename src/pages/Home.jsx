import { useState } from 'react';
import { categorias } from '../data/variedades';

export default function Home({ onSelectCategory, onHistory, rascunho, onResume, onDiscard }) {
  const [logoOk, setLogoOk] = useState(true);

  return (
    <section className="screen">
      <div className="glass-card">
        <div className="card-body">
          <div className="logo-area">
            {logoOk ? (
              <img
                src="/img/logo.2.png"
                alt="Oikawa Flores"
                className="logo-image"
                onError={() => setLogoOk(false)}
              />
            ) : (
              <div className="logo-fallback">Oikawa Flores</div>
            )}
          </div>
          <h1 className="brand-title">Produção</h1>

          {rascunho && (
            <div className="resume-card">
              <strong>Lote em andamento</strong>
              <small>
                {rascunho.category} · {rascunho.itens} {rascunho.itens === 1 ? 'item' : 'itens'} ·{' '}
                {rascunho.total} flores
              </small>
              <button type="button" onClick={onResume} className="btn-primary">
                Continuar lote
              </button>
              <button type="button" onClick={onDiscard} className="btn-text-only danger">
                Descartar
              </button>
            </div>
          )}

          <div className="nav-menu">
            {categorias.map(category => (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="btn-menu"
              >
                {category}
              </button>
            ))}
          </div>

          <button type="button" onClick={onHistory} className="btn-history-trigger">
            Ver Histórico de Lotes
          </button>
        </div>
      </div>
    </section>
  );
}
