import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { findState, NATIONAL_TAX_RATE, type UsState } from "./us-states";

interface StateCtx {
  state: UsState | undefined;
  taxRate: number;
  setStateCode: (code: string) => void;
}

const Ctx = createContext<StateCtx>({
  state: undefined,
  taxRate: NATIONAL_TAX_RATE,
  setStateCode: () => {},
});

const KEY = "cet_state";

export function UsStateProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState("");

  // Read the saved preference after hydration so server and first client render match.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setCode(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo<StateCtx>(() => {
    const state = findState(code);
    return {
      state,
      taxRate: state?.taxRate ?? NATIONAL_TAX_RATE,
      setStateCode: (next: string) => {
        setCode(next);
        try {
          if (next) localStorage.setItem(KEY, next);
          else localStorage.removeItem(KEY);
        } catch {
          /* storage unavailable */
        }
      },
    };
  }, [code]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUsState() {
  return useContext(Ctx);
}
