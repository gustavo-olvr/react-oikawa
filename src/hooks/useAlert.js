import { useCallback, useEffect, useRef, useState } from 'react';

export default function useAlert() {
  const [alert, setAlert] = useState(null);
  const timer = useRef();

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    setAlert(null);
  }, []);

  const show = useCallback((data, ms = 3500) => {
    clearTimeout(timer.current);
    setAlert(data);
    timer.current = setTimeout(() => setAlert(null), ms);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const showError = useCallback(message => show({ type: 'error', message }), [show]);
  const showSuccess = useCallback(message => show({ type: 'success', message }, 4500), [show]);

  return { alert, hide, show, showError, showSuccess };
}
