"use client";

import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function PaiementPage() {
  const router = useRouter();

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
        <h1 className="text-2xl font-bold text-gray-900">Moyen de paiement</h1>

        <div className="mt-8 bg-white rounded-2xl border p-10 text-center shadow-sm">
          <p className="text-4xl mb-3">💳</p>
          <p className="font-bold text-gray-900">
            Aucun moyen de paiement enregistré
          </p>
          <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
            L&apos;ajout de carte bancaire sera disponible dans une prochaine
            version (Mobile Money, carte, etc.).
          </p>
          <button
            type="button"
            disabled
            className="mt-6 bg-gray-200 text-gray-500 font-medium px-5 py-2.5 rounded-full text-sm cursor-not-allowed"
          >
            Ajouter une carte (bientôt)
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}