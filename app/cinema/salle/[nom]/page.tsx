"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

function normaliser(s: string) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function SalleContent() {
  const params = useParams();
  const router = useRouter();
  const nomSalle = decodeURIComponent(String(params?.nom || ""));
  const [liste, setListe] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    (async () => {
      setChargement(true);
      try {
        const res = await fetch("/api/films");
        if (!res.ok) {
          setListe([]);
          return;
        }
        const data = await res.json();
        setListe(Array.isArray(data) ? data : data?.films || []);
      } catch {
        setListe([]);
      } finally {
        setChargement(false);
      }
    })();
  }, []);

  const films = useMemo(() => {
    const cible = normaliser(nomSalle);
    if (!cible) return [];
    return liste.filter((f) => {
      const s = normaliser(f.cinema || f.salle || "");
      return s === cible || s.includes(cible);
    });
  }, [liste, nomSalle]);

  const ville = films[0]?.ville || "";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="bg-gradient-to-r from-purple-900 to-purple-600 text-white">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <button
            type="button"
            onClick={() => router.push("/cinema")}
            className="text-purple-200 text-sm font-medium mb-3"
          >
            ← Toutes les salles
          </button>
          <h1 className="text-3xl font-bold">{nomSalle || "Salle"}</h1>
          <p className="text-purple-100 text-sm mt-1">
            {ville ? "📍 " + ville + " · " : ""}
            Films à l&apos;affiche
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 pb-12">
        {chargement ? (
          <p className="text-center text-gray-500 py-16">Chargement...</p>
        ) : films.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <p className="text-5xl mb-3">🎬</p>
            <p className="font-bold">Aucun film pour cette salle</p>
            <Link
              href="/cinema"
              className="inline-block mt-4 text-purple-700 font-semibold text-sm"
            >
              ← Retour aux salles
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {films.map((f) => {
              const prix = Number(f.prix ?? f.prixBillet ?? 0);
              return (
                <Link
                  key={f.id}
                  href={"/cinema/" + f.id}
                  className="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md flex flex-col sm:flex-row"
                >
                  <div className="sm:w-44 h-40 bg-purple-50 flex items-center justify-center shrink-0">
                    {f.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.imageUrl}
                        alt={f.titre || f.nom || "Film"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl">🎥</span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-center">
                    <p className="font-bold text-lg">
                      {f.titre || f.nom || "Film"}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      📍 {f.ville || ville || "—"}
                      {f.cinema ? " · " + f.cinema : ""}
                      {f.genre ? " · " + f.genre : ""}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-lg font-bold text-purple-800">
                        {prix > 0
                          ? prix.toLocaleString() + " FCFA"
                          : "Sur demande"}
                      </p>
                      <span className="text-xs font-semibold text-white bg-purple-700 px-3 py-1.5 rounded-full">
                        Voir →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function SallePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50">
          <Header />
          <p className="text-center py-20 text-gray-500">Chargement...</p>
        </div>
      }
    >
      <SalleContent />
    </Suspense>
  );
}