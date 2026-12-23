import { useCallback, useEffect, useState } from "react";
import {
  CURRENCY_LIST,
  DEFAULT_USD_RATES,
  type ExchangeRates,
} from "../lib/currency";
import type { CurrencyCode } from "../types/calculator";

const CACHE_KEY = "calcsuite:fx-rates:v1";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

interface CachedRates {
  rates: ExchangeRates;
  updatedAt: number;
  source: "live" | "fallback";
}

function readCachedRates(): CachedRates | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedRates;
    if (!parsed?.rates || typeof parsed.updatedAt !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function useExchangeRates() {
  const [state, setState] = useState<CachedRates>(() => {
    const cached = readCachedRates();
    if (cached) return cached;
    return {
      rates: DEFAULT_USD_RATES,
      updatedAt: 0,
      source: "fallback",
    };
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshRates = useCallback(async (force = false) => {
    const cached = readCachedRates();
    if (!force && cached && Date.now() - cached.updatedAt < CACHE_TTL_MS) {
      return;
    }

    setIsRefreshing(true);
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      if (data.result !== "success" || !data.rates) {
        throw new Error("Invalid exchange rate payload");
      }

      const nextRates: ExchangeRates = { ...DEFAULT_USD_RATES };
      for (const cfg of CURRENCY_LIST) {
        const val = data.rates[cfg.code];
        if (typeof val === "number" && Number.isFinite(val) && val > 0) {
          nextRates[cfg.code as CurrencyCode] = val;
        }
      }

      const nextState: CachedRates = {
        rates: nextRates,
        updatedAt: Date.now(),
        source: "live",
      };
      setState(nextState);
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore storage write failure
      }
    } catch {
      // Keep fallback or last cached rates silently
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refreshRates(false);
  }, [refreshRates]);

  return {
    rates: state.rates,
    source: state.source,
    updatedAt: state.updatedAt,
    isRefreshing,
    refreshRates: () => void refreshRates(true),
  };
}
