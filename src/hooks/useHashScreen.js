import { useCallback, useEffect, useState } from 'react';

const TELAS = ['home', 'form', 'producao', 'historico'];

const ler = () => {
  const hash = window.location.hash.slice(1);
  return TELAS.includes(hash) ? hash : 'home';
};

// Navegação por hash: o botão "voltar" do celular passa a funcionar entre as telas.
export default function useHashScreen() {
  const [screen, setScreen] = useState(ler);

  useEffect(() => {
    const onChange = () => setScreen(ler());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const go = useCallback((tela, { replace = false } = {}) => {
    if (replace) {
      window.history.replaceState(null, '', `#${tela}`);
      setScreen(tela);
    } else {
      window.location.hash = tela;
    }
  }, []);

  return [screen, go];
}
