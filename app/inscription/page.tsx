"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { verifierMotDePasse } from "../lib/password";

export default function InscriptionPage() {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const check = useMemo(() => verifierMotDePasse(motDePasse), [motDePasse]);

  async function inscrire(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!check.valide) {
      setMsg("Le mot de passe ne respecte pas toutes les règles.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/inscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, prenom, email, telephone, motDePasse }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = data.regles?.length
          ? " : " + data.regles.join(", ")
          : "";
        setMsg((data.message || "Inscription impossible") + detail);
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
        <h1 className="text-2xl font-bold mb-2">Créer un compte</h1>
        <p className="text-sm text-gray-500 mb-6">
          Rejoignez FOREIGN en tant que voyageur
        </p>

        <form
          onSubmit={inscrire}
          className="bg-white rounded-2xl border p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500">Prénom</label>
              <input
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Nom</label>
              <input
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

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
            <label className="text-xs text-gray-500">Téléphone (optionnel)</label>
            <input
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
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

          {msg && <p className="text-sm text-red-600">{msg}</p>}

          <button
            type="submit"
            disabled={loading || !check.valide}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
          >
            {loading ? "Création..." : "Créer mon compte"}
          </button>

          <p className="text-xs text-gray-500 text-center leading-relaxed">
            Besoin d&apos;un accès <strong>partenaire / admin</strong> pour
            gérer des services ? Contactez le support FOREIGN après inscription.
            Un administrateur pourra activer vos droits.
          </p>

          <p className="text-sm text-center text-gray-500">
            Déjà un compte ?{" "}
            <Link href="/connexion" className="text-purple-700 font-medium">
              Se connecter
            </Link>
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
}