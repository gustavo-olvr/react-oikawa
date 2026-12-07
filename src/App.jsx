import { useEffect, useState } from 'react';
import Alert from './components/Alert';
import ConfirmModal from './components/ConfirmModal';
import DbStatus from './components/DbStatus';
import Home from './pages/Home';
import FormLote from './pages/FormLote';
import Producao from './pages/Producao';
import Historico from './pages/Historico';
import useAlert from './hooks/useAlert';
import useHashScreen from './hooks/useHashScreen';
import useLote from './hooks/useLote';
import { observarHistorico, salvarLote, notificarPlanilha } from './services/firebase';
import { baixarCsv } from './utils/csv';
import { diaLocal } from './utils/datas';

const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));

export default function App() {
  const [screen, go] = useHashScreen();
  const {
    category, user, lote, total,
    abrir, iniciar, adicionar, remover, restaurar, alterarQuantidade, fechar
  } = useLote();
  const { alert, hide, show, showError, showSuccess } = useAlert();

  const [history, setHistory] = useState([]);
  const [hoje, setHoje] = useState(diaLocal);
  const [online, setOnline] = useState(navigator.onLine);
  const [fromCache, setFromCache] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [modal, setModal] = useState(null); // 'enviar' | 'descartar' | null
  const [saving, setSaving] = useState(false);

  const dbStatus = dbError ? 'erro' : !online ? 'offline' : fromCache ? 'conectando' : 'conectado';

  // Garante que as telas protegidas só abrem com o estado necessário (ex.: recarregar em #producao sem lote).
  const view =
    (screen === 'form' && !category) || (screen === 'producao' && (!category || !user))
      ? 'home'
      : screen;

  useEffect(() => {
    if (view !== screen) go(view, { replace: true });
  }, [view, screen, go]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    const virada = setInterval(() => setHoje(diaLocal()), 60_000);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      clearInterval(virada);
    };
  }, []);

  useEffect(
    () =>
      observarHistorico(
        hoje,
        (data, meta) => {
          setHistory(data);
          setFromCache(meta.fromCache);
          setDbError(false);
        },
        error => {
          console.error('Erro ao ouvir Firestore:', error);
          setDbError(true);
        }
      ),
    [hoje]
  );

  const selectCategory = selected => {
    if (lote.length) {
      showError('Você tem um lote em andamento. Continue ou descarte antes de abrir outro.');
      return;
    }
    abrir(selected);
    go('form');
  };

  const startLote = name => {
    const cleanName = name.trim();
    if (!cleanName) {
      showError('Por favor, digite seu nome antes de abrir o lote.');
      return;
    }
    iniciar(cleanName);
    go('producao');
  };

  const handleRemove = id => {
    const removido = remover(id);
    if (!removido) return;
    show(
      {
        type: 'info',
        message: `${removido.item.variedade} ${removido.item.tamanho} removido.`,
        actionLabel: 'Desfazer',
        onAction: () => restaurar(removido.item, removido.index)
      },
      5000
    );
  };

  const openSendModal = () => {
    if (!lote.length) {
      showError('Você não pode enviar um lote vazio!');
      return;
    }
    setModal('enviar');
  };

  const confirmSend = async () => {
    if (!lote.length) {
      setModal(null);
      showError('Você não pode enviar um lote vazio!');
      return;
    }

    setSaving(true);
    const agora = new Date();
    const payload = {
      categoria: category,
      responsavel: user,
      data: agora.toLocaleString('pt-BR'),
      dia: diaLocal(agora),
      total,
      itens: lote.map(({ variedade, tamanho, quantidade }) => ({ variedade, tamanho, quantidade }))
    };

    let terminou = false;

    try {
      const { confirmado } = await salvarLote(payload);

      // Se o servidor recusar depois de já termos liberado a tela (caso offline), avisa.
      confirmado.catch(error => {
        if (!terminou) return;
        console.error('Lote recusado pelo servidor:', error);
        showError('Um lote salvo offline foi recusado pelo servidor. Avise o responsável.');
      });
      confirmado.then(notificarPlanilha, () => {});

      // Online: espera a confirmação (até 8s). Offline: o lote já está na fila local.
      const resultado = await Promise.race([
        confirmado.then(() => 'ok'),
        esperar(navigator.onLine ? 8000 : 0).then(() => 'pendente')
      ]);

      terminou = true;
      setModal(null);
      fechar();

      if (resultado === 'ok') {
        showSuccess(`Lote enviado com sucesso! Total: ${payload.total} flores.`);
      } else {
        show(
          {
            type: 'info',
            message: `Lote salvo no aparelho (${payload.total} flores). Será sincronizado quando houver conexão.`
          },
          6000
        );
      }
    } catch (error) {
      terminou = true;
      console.error('Erro ao salvar lote:', error);
      showError('Erro ao salvar no banco. O lote continua aberto, tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    if (!lote.length) {
      showError('O lote está vazio! Adicione itens antes de exportar.');
      return;
    }
    baixarCsv(lote, category);
  };

  const rascunho = lote.length ? { category, itens: lote.length, total } : null;

  return (
    <>
      <DbStatus status={dbStatus} />
      <Alert {...alert} onClose={hide} />

      <ConfirmModal
        open={modal === 'enviar'}
        title="Encerrar Lote?"
        message={<>Você está prestes a enviar <strong>{total}</strong> flores. Confirma?</>}
        confirmLabel="Confirmar Envio"
        saving={saving}
        onConfirm={confirmSend}
        onCancel={() => setModal(null)}
      />
      <ConfirmModal
        open={modal === 'descartar'}
        title="Descartar lote?"
        message="Os itens do lote em andamento serão apagados."
        confirmLabel="Descartar"
        onConfirm={() => {
          fechar();
          setModal(null);
        }}
        onCancel={() => setModal(null)}
      />

      {view === 'home' && (
        <Home
          onSelectCategory={selectCategory}
          onHistory={() => go('historico')}
          rascunho={rascunho}
          onResume={() => go('producao')}
          onDiscard={() => setModal('descartar')}
        />
      )}

      {view === 'form' && (
        <FormLote
          category={category}
          initialName={user}
          onStart={startLote}
          onBack={() => go('home')}
        />
      )}

      {view === 'producao' && (
        <Producao
          category={category}
          lote={lote}
          total={total}
          onAddItems={adicionar}
          onRemoveItem={handleRemove}
          onChangeQty={alterarQuantidade}
          onOpenModal={openSendModal}
          onExport={exportCsv}
          onBack={() => go('home')}
          onError={showError}
        />
      )}

      {view === 'historico' && (
        <Historico history={history} hoje={hoje} onBack={() => go('home')} />
      )}
    </>
  );
}
