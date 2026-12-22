import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import type { AppData } from './types';

const KEY = 'journey.data.v1';
const EMPTY: AppData = { profile: null, weights: [], days: {}, sessions: [], custom: [], active: null };

interface Store {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  saveFailed: boolean;
}
const Ctx = createContext<Store | null>(null);

// Writes run one after another, so an older version never overwrites a newer one.
let queue: Promise<unknown> = Promise.resolve();

export function StoreProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [data, setData] = useState<AppData | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setData(raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<AppData>) } : EMPTY))
      .catch(() => setData(EMPTY))
      .finally(onReady);
  }, [onReady]);

  useEffect(() => {
    if (!data || data === EMPTY) return;
    queue = queue
      .then(() => AsyncStorage.setItem(KEY, JSON.stringify(data)))
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }, [data]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => (d ? fn(d) : d)), []);
  if (!data) return null;
  return <Ctx value={{ data, update, saveFailed }}>{children}</Ctx>;
}

export function useStore(): Store {
  const s = use(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
