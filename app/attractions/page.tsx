
"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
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

const CATEGORIES = [

  { key: "nature_cote", titre: "Nature & côte", sousTitre: "Plages, parcs et paysages" },
  { key: "ville_culture", titre: "Ville & culture", sousTitre: "Musées, sites et découverte" },
  { key: "aventure", titre: "Aventure", sousTitre: "Sensations et activités fortes" },
  { key: "famille", titre: "Famille", sousTitre: "Sorties pour tous les âges" },
  { key: "detente", titre: "Détente", sousTitre: "Calme et bien-être" },
];

function Carrousel({
  titre,
  sousTitre,
  items,
}: {
  titre: string;
  sousTitre: string;
  items: any[];
}) {

  const ref = useRef<HTMLDivElement>(null);
  if (!items.length) return null;

  function scroll(dir: "left" | "right") {
    ref.current?.scrollBy({
      left: dir === "left" ? -260 : 260,
      behavior: "smooth",
    });
  }

  return (
    <section className="mb-8">
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <h2 className="font-bold text-gray-900 text-lg">{titre}</h2>
          <p className="text-sm text-gray-500">{sousTitre}</p>
        </div>

        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => scroll("left")} className="w-9 h-9 rounded-full border bg-white shadow-sm">‹</button>
          <button type="button" onClick={() => scroll("right")} className="w-9 h-9 rounded-full border bg-white shadow-sm">›</button>
        </div>
      </div>
      <div ref={ref} className="flex gap-3 overflow-x-auto pb-2 scroll-smooth" style={{ scrollbarWidth: "none" }}>
        {items.map((a) => {
          const prix = Number(a.prix ?? 0);
          return (
            <Link key={a.id} href={"/attractions/" + a.id} className="shrink-0 w-56 bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md">

              <div className="h-32 bg-purple-50 flex items-center justify-center">
                {a.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.imageUrl} alt={a.nom || ""} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">🎢</span>
                )}
              </div>
              <div className="p-3">
                <p className="font-semibold text-sm line-clamp-1">{a.nom || "Attraction"}</p>
                <p className="text-xs text-gray-500 mt-0.5">📍 {a.ville || "—"}</p>
                <p className="text-sm font-bold text-purple-800 mt-1">

                  {prix > 0 ? prix.toLocaleString() + " FCFA" : "Sur demande"}
                  <span className="font-normal text-gray-400 text-xs"> / pers.</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function AttractionsContent() {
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
        const res = await fetch("/api/attractions");
        if (!res.ok) {
          setListe([]);
          return;
        }

        const data = await res.json();
        setListe(Array.isArray(data) ? data : data?.attractions || []);
      } catch {
        setListe([]);
      } finally {
        setChargement(false);
      }
    })();
  }, []);

  const filtree = useMemo(() => {
    const v = normaliser(recherche);
    if (!v) return liste;
    return liste.filter((e) => normaliser(e.ville || "").includes(v));
  }, [liste, recherche]);

  function parCat(key: string) {
    return filtree.filter(
      (h) => String(h.categorie || 

"").toLowerCase().trim() === key
    );
  }

  function lancerRecherche(e: React.FormEvent) {
    e.preventDefault();
    setRecherche(ville.trim());
    const q = new URLSearchParams();
    if (ville.trim()) q.set("ville", ville.trim());
    router.push(q.toString() ? "/attractions?" + q.toString() : "/attractions");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <div className="bg-gradient-to-r from-purple-900 to-purple-600 text-white">
        <div className="max-w-3xl mx-auto 

px-4 py-8">
          <button type="button" onClick={() => router.push("/")} className="text-purple-200 text-sm font-medium mb-3">
            ← Accueil
          </button>
          <h1 className="text-3xl font-bold">Attractions</h1>
          <p className="text-purple-100 text-sm mt-1">Que faire pendant votre séjour</p>
        </div>
      </div>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 -mt-5 pb-12">
        <form onSubmit={lancerRecherche} className="bg-white rounded-2xl shadow-lg border p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <input

            type="text"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
            placeholder="Douala, Yaoundé, Kribi..."
            className="flex-1 border rounded-xl px-4 py-3 text-sm"
          />
          <button type="submit" className="bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl text-sm">
            Rechercher
          </button>
        </form>

        <section className="mb-8">
          <h2 className="font-bold text-gray-900 text-lg mb-3">Que faire avec FOREIGN ?</h2>
          <div className="grid grid-cols-1 

sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Nature & côte</p>
              <p className="text-xs text-gray-500 mt-1">Plages, randonnées et paysages.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Ville & culture</p>
              <p className="text-xs text-gray-500 mt-1">Sites, musées et ambiance locale.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Aventure</p>

              <p className="text-xs text-gray-500 mt-1">Activités fortes et sensations.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Famille</p>
              <p className="text-xs text-gray-500 mt-1">Sorties pour petits et grands.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Détente</p>
              <p className="text-xs text-gray-500 mt-1">Moments calmes et bien-être.</p>
            </div>
            <div className="bg-white 

rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Points ForeignGold</p>
              <p className="text-xs text-gray-500 mt-1">Gagnez des points à chaque activité.</p>
            </div>
          </div>
        </section>

        {!chargement &&
          CATEGORIES.map((c) => (
            <Carrousel key={c.key} titre={c.titre} sousTitre={c.sousTitre} items={parCat(c.key)} />
          ))}

        <section className="mb-8 bg-purple-50 border border-purple-100 rounded-2xl p-5">
          <p className="font-semibold text-

purple-900 text-sm">Conseil FOREIGN</p>
          <p className="text-sm text-purple-800/80 mt-1">
            Réservez des activités dans la même ville que votre hôtel.
          </p>
        </section>

        {recherche && (
          <p className="text-sm text-gray-600 mb-4">
            Résultats pour{" "}
            <span className="font-semibold capitalize text-purple-800">{recherche}</span>
            {" • "}
            {filtree.length} attraction{filtree.length > 1 ? "s" : ""}
          </p>
        )}

        <h2 className="font-bold text-gray-900 text-lg mb-4">Toutes les attractions</h2>
        {chargement ? (
          <p className="text-center text-gray-500 py-16">Chargement...</p>
        ) : filtree.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <p className="text-5xl mb-3">🎢</p>
            <p className="font-bold">Aucune attraction pour cette ville</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtree.map((a) => {
              const prix = Number(a.prix ?? 0);
              return (
                <Link
                  key={a.id}

                  href={"/attractions/" + a.id}
                  className="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md flex flex-col sm:flex-row"
                >
                  <div className="sm:w-48 h-44 bg-purple-50 flex items-center justify-center shrink-0">
                    {a.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.imageUrl} alt={a.nom || ""} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl">🎢</span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex 

flex-col justify-center">
                    <p className="font-bold text-lg">{a.nom || "Attraction"}</p>
                    <p className="text-sm text-gray-500 mt-1">📍 {a.ville || "—"}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-lg font-bold text-purple-800">
                        {prix > 0 ? prix.toLocaleString() + " FCFA" : "Sur demande"}
                        <span className="font-normal text-gray-400 text-xs"> / pers.</span>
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

export default function AttractionsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50">
          <Header />
          <p className="text-center py-20 

text-gray-500">Chargement...</p>
        </div>
      }
    >
      <AttractionsContent />
    </Suspense>
  );
}
