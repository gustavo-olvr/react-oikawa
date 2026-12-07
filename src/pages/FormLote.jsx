import { useState } from 'react';

export default function FormLote({ category, initialName, onStart, onBack }) {
  const [name, setName] = useState(initialName || '');

  const submit = () => onStart(name);

  return (
    <section className="screen">
      <div className="glass-card">
        <div className="header-bar">
          <h2>Abertura de Lote</h2>
        </div>

        <div className="card-body">
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Data</span>
              <span className="val">{new Date().toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="info-item">
              <span className="label">Hora</span>
              <span className="val">
                {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div className="input-group">
            <label className="field-label">Contador Responsável</label>
            <input
              type="text"
              placeholder="Digite seu nome"
              className="modern-input"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()}
            />
          </div>

          <button type="button" onClick={submit} className="btn-primary">
            Abrir Lote
          </button>
          <button type="button" onClick={onBack} className="btn-text-only danger">
            Voltar
          </button>
        </div>
      </div>
    </section>
  );
}