import { useState, useEffect, useCallback } from 'react';
import { extensionStorage } from '../utils/extensionStorage';

export default function useWidgetStorage(storageKey, defaultState) {
  const [state, setState] = useState(defaultState);

  useEffect(() => {
    extensionStorage.get([storageKey]).then((result) => {
      if (result[storageKey] != null) setState(result[storageKey]);
    });
  }, [storageKey]);

  const update = useCallback(
    (updater) => {
      setState((prev) => {
        const next =
          typeof updater === 'function'
            ? updater(prev)
            : { ...prev, ...updater };
        extensionStorage.set({ [storageKey]: next });
        return next;
      });
    },
    [storageKey]
  );

  return [state, update];
}
