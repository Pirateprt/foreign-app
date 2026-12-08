"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function ConnexionPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function connecter(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, motDePasse }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMsg(data.message || "Connexion impossible");
        return;
      }

      localStorage.setItem(
        "utilisateur",
        JSON.stringify({
          id: data.id,
          prenom: data.prenom,
          nom: data.nom,
          email: data.email,
          role: data.role || "voyageur",
        })
      );
      localStorage.setItem("utilisateurId", String(data.id));
      localStorage.setItem("role", data.role || "voyageur");

      router.push("/");
      router.refresh();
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
        <h1 className="text-2xl font-bold mb-6">Connexion</h1>

        <form
          onSubmit={connecter}
          className="bg-white rounded-2xl border p-6 space-y-4"
        >
          <div>
            <label className="text-xs text-gray-500">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-500">Mot de passe</label>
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
          </div>

          {msg && <p className="text-sm text-red-600">{msg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          <p className="text-sm text-center">
            <Link
              href="/mot-de-passe-oublie"
              className="text-purple-700 font-medium"
            >
              Mot de passe oublié ?
            </Link>
          </p>

          <p className="text-sm text-center text-gray-500">
            Pas de compte ?{" "}
            <Link href="/inscription" className="text-purple-700 font-medium">
              S&apos;inscrire
            </Link>
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}