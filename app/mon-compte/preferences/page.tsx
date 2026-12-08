
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../../components/Header";

export default function PreferencesPage() {
  const router = useRouter();
  const [prefs, setPrefs] = useState({
    typeSejour: "hotel",
    budget: "moyen",
    fumeur: false,
    accessibilite: false,
    animaux: false,
    petitDejeuner: true,
    piscine: false,
    wifi: true,
    parking: false,
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const data = localStorage.getItem("utilisateur");
    if (!data) {
      router.push("/connexion");
      return;
    }
    const saved = localStorage.getItem("prefsVoyage");
    if (saved) {
      try {
        setPrefs((prev) => ({ ...prev, ...JSON.parse(saved) }));
      } catch {}
    }
  }, [router]);

  function toggle(key: keyof typeof prefs) {

    setPrefs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function sauvegarder() {
    localStorage.setItem("prefsVoyage", JSON.stringify(prefs));
    setMessage("Préférences enregistrées");
    setTimeout(() => setMessage(""), 2500);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        <div className="flex items-center 

gap-3 mb-6">
          <Link
            href="/mon-compte"
            className="text-purple-700 font-medium text-sm"
          >
            ← Retour
          </Link>
          <h1 className="text-xl font-bold text-gray-900">
            Préférences de voyage
          </h1>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Ces préférences nous aident à vous proposer des séjours et services
          adaptés.
        </p>

        {/* Type de séjour */}
        <section className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type d&apos;hébergement préféré
          </label>
          <select
            value={prefs.typeSejour}
            onChange={(e) =>
              setPrefs((p) => ({ ...p, typeSejour: e.target.value }))
            }
            className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="hotel">Hôtel</option>
            <option value="appartement">Appartement</option>

            <option value="resort">Resort</option>
            <option value="auberge">Auberge</option>
          </select>
        </section>

        {/* Budget */}
        <section className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget moyen
          </label>
          <select
            value={prefs.budget}
            onChange={(e) =>
              setPrefs((p) => ({ ...p, budget: e.target.value }))
            }
            className="w-full border border-

gray-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="eco">Économique</option>
            <option value="moyen">Moyen</option>
            <option value="premium">Premium</option>
            <option value="luxe">Luxe</option>
          </select>
        </section>

        {/* Options */}
        <section className="bg-white rounded-xl shadow-sm overflow-hidden divide-y mb-6">
          {(
            [
              ["petitDejeuner", "Petit-déjeuner inclus"],
              ["wifi", "Wi-Fi gratuit"],

              ["piscine", "Piscine"],
              ["parking", "Parking"],
              ["animaux", "Animaux acceptés"],
              ["accessibilite", "Accessibilité PMR"],
              ["fumeur", "Chambre fumeur"],
            ] as const
          ).map(([key, label]) => (
            <div
              key={key}
              className="flex items-center justify-between px-4 py-3"
            >
              <span className="text-gray-800 text-sm">{label}</span>
              <input
                type="checkbox"
                checked={!!prefs[key]}
                onChange={() => toggle(key)}
                className="w-5 h-5 accent-purple-700"

              />
            </div>
          ))}
        </section>

        {message && (
          <p className="text-green-600 text-sm font-medium text-center mb-4">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={sauvegarder}
          className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl hover:bg-purple-800"
        >
          Enregistrer les préférences
        </button>

      </main>
    </div>
  );
}
