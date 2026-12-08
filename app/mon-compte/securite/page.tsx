"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function SecuritePage() {
  const router = useRouter();
  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setErreur("");
    if (nouveau !== confirm) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/securite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ancien, nouveau }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErreur(data.message || "Impossible de modifier le mot de passe.");
        return;
      }
      setMessage("Mot de passe mis à jour.");
      setAncien("");
      setNouveau("");
      setConfirm("");
    } catch {
      setErreur("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/mon-compte")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Mon compte
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Sécurité</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Modifier votre mot de passe
        </p>

        <form
          onSubmit={envoyer}
          className="bg-white rounded-2xl border p-5 shadow-sm space-y-4"
        >
          <div>
            <label className="text-sm font-medium text-gray-700">
              Mot de passe actuel
            </label>
            <input
              type="password"
              value={ancien}
              onChange={(e) => setAncien(e.target.value)}
              className="mt-1 w-full border rounded-xl px-4 py-3 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              value={nouveau}
              onChange={(e) => setNouveau(e.target.value)}
              className="mt-1 w-full border rounded-xl px-4 py-3 text-sm"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">
              Confirmer
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full border rounded-xl px-4 py-3 text-sm"
              required
            />
          </div>
          {erreur && <p className="text-sm text-red-600">{erreur}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl text-sm disabled:opacity-60"
          >
            {loading ? "Enregistrement..." : "Enregistrer"}
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}