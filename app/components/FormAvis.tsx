"use client";

import { useState } from "react";
import { lireUserId } from "../lib/auth";

type Props = {
  typeService: string;
  serviceId: number;
  nomService?: string;
};

export default function FormAvis({
  typeService,
  serviceId,
  nomService = "",
}: Props) {
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function publier(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk(false);

    const uid = lireUserId();
    if (!uid) {
      setMsg("Connectez-vous pour laisser un avis.");
      return;
    }
    if (!commentaire.trim()) {
      setMsg("Écrivez un commentaire.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: uid,
          typeService,
          serviceId,
          nomService,
          note,
          commentaire: commentaire.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(data.message || "Publication impossible");
        return;
      }
      setOk(true);
      setMsg("Avis publié !");
      setCommentaire("");
      setNote(5);
    } catch {
      setMsg("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      id="form-avis"
      onSubmit={publier}
      className="bg-white border rounded-2xl p-5 mt-4 space-y-3 shadow-sm"
    >
      <p className="font-semibold">Votre avis</p>

      <div>
        <label className="text-sm text-gray-600">Note (1-5)</label>
        <select
          value={note}
          onChange={(e) => setNote(Number(e.target.value))}
          className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} ★
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm text-gray-600">Commentaire</label>
        <textarea
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          rows={3}
          className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
          placeholder="Votre expérience..."
          required
        />
      </div>

      {msg && (
        <p className={"text-sm " + (ok ? "text-green-600" : "text-red-600")}>
          {msg}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="bg-purple-700 text-white font-semibold px-5 py-2 rounded-xl disabled:opacity-60"
      >
        {loading ? "Publication..." : "Publier"}
      </button>
    </form>
  );
}