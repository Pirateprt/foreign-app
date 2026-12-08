
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";

export default function ContactPage() {
  const router = useRouter();
  const [utilisateur, setUtilisateur] = useState<any>(null);
  const [sujet, setSujet] = useState("");
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [succes, setSucces] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const raw = 

localStorage.getItem("utilisateur");
    if (!raw) {
      router.push("/connexion");
      return;
    }
    try {
      setUtilisateur(JSON.parse(raw));
    } catch {
      router.push("/connexion");
    }
  }, [router]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    setSucces("");

    if (!sujet.trim() || !message.trim()) {
      setErreur("Remplis le sujet et le message.");

      return;
    }

    setEnvoi(true);
    try {
      // Stockage local (historique simple) + tentative API
      const ticket = {
        id: Date.now(),
        utilisateurId: utilisateur?.id,
        email: utilisateur?.email || "",
        sujet: sujet.trim(),
        message: message.trim(),
        date: new Date().toISOString(),
      };

      const historique = JSON.parse(
        localStorage.getItem("tickets_support") || "[]"
      );

      historique.unshift(ticket);
      localStorage.setItem("tickets_support", JSON.stringify(historique));

      // Optionnel : si tu as une API contact
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticket),
      }).catch(() => {});

      setSucces(
        "Message envoyé. Notre équipe vous répondra dès que possible."
      );
      setSujet("");
      setMessage("");
    } catch {
      setErreur("Impossible d'envoyer le message.");

    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <button
          type="button"
          onClick={() => router.push("/mon-compte")}
          className="text-purple-700 text-sm font-medium mb-4"
        >
          ← Mon compte
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Service client
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Une question sur une réservation, un paiement ou ForeignGold ?
          Écrivez-nous.
        </p>

        {succes && (
          <p className="mb-4 text-sm text-green-800 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            {succes}
          </p>
        )}
        {erreur && (
          <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 

rounded-xl px-4 py-3">
            {erreur}
          </p>
        )}

        <form
          onSubmit={envoyer}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Votre e-mail
            </label>
            <input
              type="email"
              value={utilisateur?.email || ""}
              readOnly
              className="w-full border rounded-

lg px-3 py-2.5 text-sm bg-gray-50 text-gray-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Sujet
            </label>
            <select
              value={sujet}
              onChange={(e) => setSujet(e.target.value)}
              className="w-full border rounded-lg px-3 py-2.5 text-sm"
              required
            >
              <option value="">Choisir un sujet</option>
              <option 

value="Reservation">Réservation</option>
              <option value="Paiement">Paiement</option>
              <option value="ForeignGold">ForeignGold / points</option>
              <option value="Compte">Mon compte</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => 

setMessage(e.target.value)}
              rows={5}
              placeholder="Décrivez votre demande..."
              className="w-full border rounded-lg px-3 py-2.5 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={envoi}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
          >
            {envoi ? "Envoi..." : "Envoyer"}
          </button>
        </form>

        <div className="mt-6 bg-white rounded-xl border border-gray-100 p-4 text-sm text-gray-600 space-y-2">
          <p className="font-semibold text-gray-900">Autres moyens</p>
          <p>📧 support@foreign.app</p>
          <p>📱 WhatsApp : +237 6XX XXX XXX</p>
          <p className="text-xs text-gray-400">
            Réponse sous 24–48 h ouvrables
          </p>
        </div>

        <Link
          href="/mon-compte"
          className="mt-6 block text-center text-sm text-purple-700 font-medium"
        >
          Retour mon compte
        </Link>

      </main>
    </div>
  );
}
