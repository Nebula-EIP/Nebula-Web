'use client';

import { Lock, LockOpen, RotateCcw } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { IconButton } from '@/components/IconButton';
import { Tooltip } from '@/components/Tooltip';

const LOCK_STORAGE_KEY = 'nebula-spatial-locked';
const DESKTOP_POINTER_QUERY = '(min-width: 64rem) and (pointer: fine)';

type SpatialProviderValue = {
  supported: boolean;
  enabled: boolean;
  locked: boolean;
  resetVersion: number;
  registerCanvas: (id: string) => () => void;
};

const SpatialProviderContext = createContext<SpatialProviderValue | null>(null);

export type SpatialProviderProps = Readonly<{
  children: ReactNode;
}>;

export function SpatialProvider({ children }: SpatialProviderProps) {
  const [supported, setSupported] = useState(false);
  const [locked, setLocked] = useState(readLockPreference);
  const [canvasIds, setCanvasIds] = useState<readonly string[]>([]);
  const [resetVersion, setResetVersion] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_POINTER_QUERY);

    function updateSupport() {
      setSupported(mediaQuery.matches);
    }

    updateSupport();
    mediaQuery.addEventListener('change', updateSupport);
    return () => mediaQuery.removeEventListener('change', updateSupport);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCK_STORAGE_KEY, String(locked));
    } catch {
      // The preference remains valid for the current session when storage is
      // unavailable, such as in a restricted or private browsing context.
    }
  }, [locked]);

  const registerCanvas = useCallback((id: string) => {
    setCanvasIds((current) =>
      current.includes(id) ? current : [...current, id],
    );

    return () => {
      setCanvasIds((current) => current.filter((canvasId) => canvasId !== id));
    };
  }, []);

  const value = useMemo<SpatialProviderValue>(
    () => ({
      supported,
      enabled: supported && !locked,
      locked,
      resetVersion,
      registerCanvas,
    }),
    [locked, registerCanvas, resetVersion, supported],
  );

  const controlsVisible = supported && canvasIds.length > 0;

  return (
    <SpatialProviderContext.Provider value={value}>
      {children}

      {controlsVisible ? (
        <aside
          aria-label="Spatial layout controls"
          className="fixed bottom-4 right-4 z-[100] flex gap-2"
        >
          <SpatialControl
            label="Reset block positions"
            icon={<RotateCcw />}
            onClick={() => setResetVersion((version) => version + 1)}
          />
          <SpatialControl
            label="Lock block positions"
            icon={locked ? <Lock /> : <LockOpen />}
            pressed={locked}
            onClick={() => setLocked((current) => !current)}
          />
        </aside>
      ) : null}
    </SpatialProviderContext.Provider>
  );
}

export function useSpatialProvider(): SpatialProviderValue {
  const value = useContext(SpatialProviderContext);

  if (!value) {
    throw new Error('Spatial components must be inside SpatialProvider.');
  }

  return value;
}

type SpatialControlProps = Readonly<{
  label: string;
  icon: ReactNode;
  pressed?: boolean;
  onClick: () => void;
}>;

function SpatialControl({
  label,
  icon,
  pressed,
  onClick,
}: SpatialControlProps) {
  return (
    <Tooltip content={label} side="top">
      <IconButton
        icon={icon}
        label={label}
        pressed={pressed}
        onClick={onClick}
      />
    </Tooltip>
  );
}

function readLockPreference(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    return window.localStorage.getItem(LOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}
