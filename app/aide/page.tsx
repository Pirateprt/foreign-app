
"use client";

import Link from "next/link";
import Header from "../components/Header";

const CATEGORIES = [
  {
    titre: "Séjours",
    items: ["Annulation", "Modification", "Paiement", "Arrivée / départ"],
  },
  {
    titre: "Voitures",
    items: ["Réservation", "Assurance", "Restitution"],
  },
  {
    titre: "Cinéma & attractions",
    items: ["Billets", "Horaires", "Remboursement"],

  },
  {
    titre: "Compte & ForeignGold",
    items: ["Connexion", "Points", "Niveaux", "Données personnelles"],
  },
];

export default function AidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-lg mx-auto pb-24">
        <div className="bg-purple-900 text-white px-4 py-6">
          <Link href="/mon-compte" className="text-sm text-purple-200">
            ← Retour

          </Link>
          <h1 className="text-2xl font-bold mt-2">Centre d&apos;aide</h1>
          <p className="text-purple-100 text-sm mt-1">
            Support FOREIGN — nous sommes là pour vous aider
          </p>
        </div>

        <div className="px-4 mt-6 space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-5 text-center">
            <p className="text-3xl mb-2">💬</p>
            <p className="font-semibold text-gray-900">Besoin d&apos;aide ?</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              Choisissez un sujet ou contactez-

nous.
            </p>
            <a
              href="mailto:support@foreign.com"
              className="inline-block bg-purple-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
            >
              Contacter le support
            </a>
          </div>

          {CATEGORIES.map((cat) => (
            <section key={cat.titre}>
              <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2 px-1">
                {cat.titre}
              </h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden 

divide-y">
                {cat.items.map((item) => (
                  <div
                    key={item}
                    className="px-4 py-3 flex justify-between items-center text-gray-800"
                  >
                    <span>{item}</span>
                    <span className="text-gray-400">›</span>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <p className="text-center text-xs text-gray-400 pb-4">
            FOREIGN — disponible pour vous 7j/7
          </p>

        </div>
      </main>
    </div>
  );
}
