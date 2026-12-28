"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

interface CompanySettingsCurrency {
  currency?: string;
}

export function useCompanyCurrency(fallback = "INR") {
  const [currency, setCurrency] = useState(fallback);

  useEffect(() => {
    let cancelled = false;
    apiFetch<CompanySettingsCurrency>("/api/settings")
      .then((res) => {
        if (!cancelled && res.data?.currency) {
          setCurrency(res.data.currency);
        }
      })
      .catch(() => {
        // Keep the configured fallback if settings cannot be loaded.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return currency;
}
