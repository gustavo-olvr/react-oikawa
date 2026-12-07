export default function DbStatus({ status }) {
  const messages = {
    conectando: 'Conectando ao banco...',
    conectado: 'Banco de dados conectado',
    offline: 'Sem internet — salvando no aparelho',
    erro: 'Sem conexão com o banco'
  };

  return (
    <div className={`db-status ${status}`} role="status">
      <span className="status-dot"></span>
      <span>{messages[status] || status}</span>
    </div>
  );
}
