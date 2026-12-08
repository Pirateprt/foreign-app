"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";

function normaliser(s: string) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function CinemaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const villeUrl = searchParams.get("ville") || "";
  const [liste, setListe] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);
  const [ville, setVille] = useState(villeUrl);
  const [recherche, setRecherche] = useState(villeUrl);

  useEffect(() => {
    setVille(villeUrl);
    setRecherche(villeUrl);
  }, [villeUrl]);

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

  const filmsFiltres = useMemo(() => {
    const v = normaliser(recherche);
    if (!v) return liste;
    return liste.filter(
      (f) =>
        normaliser(f.ville || "").includes(v) ||
        normaliser(f.cinema || f.salle || "").includes(v)
    );
  }, [liste, recherche]);

  const salles = useMemo(() => {
    const map = new Map<string, any>();
    for (const f of filmsFiltres) {
      const nomSalle = (f.cinema || f.salle || "Salle cinéma").trim();
      const key = normaliser(nomSalle);
      if (!map.has(key)) {
        map.set(key, {
          nom: nomSalle,
          ville: f.ville || "",
          imageUrl: f.imageUrl || "",
          nbFilms: 0,
        });
      }
      const s = map.get(key);
      s.nbFilms += 1;
      if (!s.imageUrl && f.imageUrl) s.imageUrl = f.imageUrl;
      if (!s.ville && f.ville) s.ville = f.ville;
    }
    return Array.from(map.values());
  }, [filmsFiltres]);

  function lancerRecherche(e: React.FormEvent) {
    e.preventDefault();
    setRecherche(ville.trim());
    const q = new URLSearchParams();
    if (ville.trim()) q.set("ville", ville.trim());
    router.push(q.toString() ? "/cinema?" + q.toString() : "/cinema");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="bg-gradient-to-r from-purple-900 to-purple-600 text-white">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-purple-200 text-sm font-medium mb-3"
          >
            ← Accueil
          </button>
          <h1 className="text-3xl font-bold">Cinéma</h1>
          <p className="text-purple-100 text-sm mt-1">
            Choisissez une salle, puis vos films
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 -mt-5 pb-12">
        <form
          onSubmit={lancerRecherche}
          className="bg-white rounded-2xl shadow-lg border p-4 mb-8 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            placeholder="Douala, Yaoundé, nom de salle..."
            className="flex-1 border rounded-xl px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl text-sm"
          >
            Rechercher
          </button>
        </form>

        <section className="mb-8">
          <h2 className="font-bold text-gray-900 text-lg mb-3">
            Une soirée cinéma avec FOREIGN
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">En famille</p>
              <p className="text-xs text-gray-500 mt-1">
                Films et salles pour tous les âges.
              </p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">En ville</p>
              <p className="text-xs text-gray-500 mt-1">
                Douala, Yaoundé et alentours.
              </p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Après le séjour</p>
              <p className="text-xs text-gray-500 mt-1">
                Complétez votre soirée près de l&apos;hôtel.
              </p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Sortie entre amis</p>
              <p className="text-xs text-gray-500 mt-1">
                Réservez vos places en quelques clics.
              </p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Nouveautés</p>
              <p className="text-xs text-gray-500 mt-1">
                Les films à l&apos;affiche près de chez vous.
              </p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">ForeignGold</p>
              <p className="text-xs text-gray-500 mt-1">
                Points à chaque réservation cinéma.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8 bg-purple-50 border border-purple-100 rounded-2xl p-5">
          <p className="font-semibold text-purple-900 text-sm">
            Conseil FOREIGN
          </p>
          <p className="text-sm text-purple-800/80 mt-1">
            Choisissez une salle proche de votre hébergement pour une soirée sans
            stress.
          </p>
        </section>

        <h2 className="font-bold text-gray-900 text-lg mb-4">
          Salles de cinéma
        </h2>

        {chargement ? (
          <p className="text-center text-gray-500 py-16">Chargement...</p>
        ) : salles.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <p className="text-5xl mb-3">🎬</p>
            <p className="font-bold">Aucune salle trouvée</p>
            <p className="text-sm text-gray-500 mt-2">
              Vérifie que le champ &quot;cinema&quot; est rempli dans Prisma.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {salles.map((s) => (
              <Link
                key={s.nom}
                href={"/cinema/salle/" + encodeURIComponent(s.nom)}
                className="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md flex flex-col sm:flex-row"
              >
                <div className="sm:w-48 h-40 bg-purple-50 flex items-center justify-center shrink-0">
                  {s.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.imageUrl}
                      alt={s.nom}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">🏛️</span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-center">
                  <p className="font-bold text-lg">{s.nom}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    📍 {s.ville || "—"} · {s.nbFilms} film
                    {s.nbFilms > 1 ? "s" : ""} à l&apos;affiche
                  </p>
                  <div className="mt-4">
                    <span className="text-xs font-semibold text-white bg-purple-700 px-3 py-1.5 rounded-full">
                      Voir les films →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default function CinemaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50">
          <Header />
          <p className="text-center py-20 text-gray-500">Chargement...</p>
        </div>
      }
    >
      <CinemaContent />
    </Suspense>
  );
}