
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";

export default function ParametresPage() {
  const router = useRouter();
  const [langue, setLangue] = useState("fr");
  const [devise, setDevise] = useState("XAF");
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPromo, setNotifPromo] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {

    const data = localStorage.getItem("utilisateur");
    if (!data) {
      router.push("/connexion");
      return;
    }
    const prefs = localStorage.getItem("prefs");
    if (prefs) {
      try {
        const p = JSON.parse(prefs);
        if (p.langue) setLangue(p.langue);
        if (p.devise) setDevise(p.devise);
        if (typeof p.notifEmail === "boolean") setNotifEmail(p.notifEmail);
        if (typeof p.notifPromo === "boolean") setNotifPromo(p.notifPromo);
      } catch {}
    }
  }, [router]);

  function sauvegarder() {
    localStorage.setItem(
      "prefs",
      JSON.stringify({ langue, devise, notifEmail, notifPromo })
    );
    setMessage("Paramètres enregistrés");
    setTimeout(() => setMessage(""), 2500);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/mon-compte"

            className="text-purple-700 font-medium text-sm"
          >
            ← Retour
          </Link>
          <h1 className="text-xl font-bold text-gray-900">
            Paramètres de l&apos;appli
          </h1>
        </div>

        <div className="bg-white rounded-xl shadow-sm divide-y overflow-hidden">
          <div className="p-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Langue
            </label>
            <select
              value={langue}
              onChange={(e) => 

setLangue(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="p-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Devise
            </label>
            <select
              value={devise}
              onChange={(e) => setDevise(e.target.value)}
              className="w-full border border-

gray-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="XAF">FCFA (XAF)</option>
              <option value="EUR">Euro (EUR)</option>
              <option value="USD">Dollar (USD)</option>
            </select>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">Notifications e-mail</p>
              <p className="text-xs text-gray-500">
                Confirmations et mises à jour de réservation
              </p>

            </div>
            <input
              type="checkbox"
              checked={notifEmail}
              onChange={(e) => setNotifEmail(e.target.checked)}
              className="w-5 h-5 accent-purple-700"
            />
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">Offres & promotions</p>
              <p className="text-xs text-gray-500">
                Recevoir les bons plans FOREIGN
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifPromo}
              onChange={(e) => setNotifPromo(e.target.checked)}
              className="w-5 h-5 accent-purple-700"
            />
          </div>
        </div>

        {message && (
          <p className="text-green-600 text-sm font-medium mt-4 text-center">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={sauvegarder}

          className="w-full mt-6 bg-purple-700 text-white font-semibold py-3 rounded-xl hover:bg-purple-800"
        >
          Enregistrer
        </button>
      </main>
    </div>
  );
}
