"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { verifierMotDePasse } from "../lib/password";

export default function MotDePasseOubliePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  const check = useMemo(() => verifierMotDePasse(motDePasse), [motDePasse]);

  async function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setOk(false);

    if (!check.valide) {
      setMsg("Le mot de passe ne respecte pas toutes les règles.");
      return;
    }
    if (motDePasse !== confirm) {
      setMsg("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/mot-de-passe-oublie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, motDePasse }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = data.regles?.length
          ? " : " + data.regles.join(", ")
          : "";
        setMsg((data.message || "Impossible de réinitialiser") + detail);
        return;
      }
      setOk(true);
      setMsg(data.message || "Mot de passe mis à jour.");
      setTimeout(() => router.push("/connexion"), 1500);
    } catch {
      setMsg("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold mb-2">Mot de passe oublié</h1>
        <p className="text-sm text-gray-500 mb-6">
          Entrez votre email et choisissez un nouveau mot de passe sécurisé.
        </p>

        <form
          onSubmit={soumettre}
          className="bg-white rounded-2xl border p-6 space-y-4"
        >
          <div>
            <label className="text-xs text-gray-500">Email du compte</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-500">Nouveau mot de passe</label>
            <div className="relative mt-1">
              <input
                type={show ? "text" : "password"}
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 text-sm pr-20"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-purple-700 font-medium"
              >
                {show ? "Masquer" : "Voir"}
              </button>
            </div>
            <ul className="mt-2 space-y-1">
              {check.regles.map((r) => (
                <li
                  key={r.label}
                  className={
                    "text-xs " + (r.ok ? "text-green-600" : "text-gray-400")
                  }
                >
                  {r.ok ? "✓" : "○"} {r.label}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <label className="text-xs text-gray-500">
              Confirmer le mot de passe
            </label>
            <input
              type={show ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>

          {msg && (
            <p
              className={
                "text-sm " + (ok ? "text-green-600" : "text-red-600")
              }
            >
              {msg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !check.valide}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
          >
            {loading ? "Mise à jour..." : "Réinitialiser le mot de passe"}
          </button>

          <p className="text-sm text-center text-gray-500">
            <Link href="/connexion" className="text-purple-700 font-medium">
              Retour à la connexion
            </Link>
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}