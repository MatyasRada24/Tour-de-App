"use client";

import { useEffect, useState } from "react";

const MESSAGES = {
  loading: "Ověřuji spojení s API…",
  ok: "API i databáze fungují.",
  error: "API nebo databáze neodpovídá.",
};

/** Zavolá z prohlížeče vlastní API a ukáže, jestli aplikace dosáhne až na databázi. */
export function ApiStatus() {
  const [status, setStatus] = useState<keyof typeof MESSAGES>("loading");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => setStatus(response.ok ? "ok" : "error"))
      .catch(() => setStatus("error"));
  }, []);

  return (
    <p className="status" data-status={status} role="status">
      {MESSAGES[status]}
    </p>
  );
}
