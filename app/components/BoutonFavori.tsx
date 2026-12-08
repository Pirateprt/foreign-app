"use client";

import { useState } from "react";

function lireUserId(): number {
  if (typeof window === "undefined") return 6;
  try {
    const keys = ["utilisateurId", "userId", "uid", "user", "utilisateur"];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const p = JSON.parse(raw);
        const id = Number(p?.id ?? p?.idUtilisateur ?? p);
        if (id) return id;
      } catch {
        const id = Number(raw);
        if (id) return id;
      }
    }
  } catch {
    /* ignore */
  }
  return 6;
}

type Props = {
  typeService: string;
  idService: number;
  nomService?: string;
};

export default function BoutonFavori({ typeService, idService }: Props) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);

  async function ajouter() {
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/favoris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: lireUserId(),
          typeService,
          serviceId: idService,
          idService,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        console.error("favoris error", d);
        setMsg("Erreur favoris");
        return;
      }
      setOk(true);
      setMsg("Ajouté aux favoris");
    } catch {
      setMsg("Erreur favoris");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={ajouter}
        disabled={loading || ok}
        className="text-sm font-medium text-purple-700 disabled:opacity-60"
      >
        {ok ? "✓ Dans les favoris" : loading ? "..." : "Ajouter aux favoris"}
      </button>
      {msg && (
        <span
          className={
            "text-xs " + (ok ? "text-green-600" : "text-red-500")
          }
        >
          {msg}
        </span>
      )}
    </div>
  );
}