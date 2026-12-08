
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

  { key: "citadine", titre: "Citadine", sousTitre: "Idéale en ville" },
  { key: "suv", titre: "SUV / familiale", sousTitre: "Espace et confort" },
  { key: "luxe", titre: "Luxe", sousTitre: "Haut de gamme" },
  { key: "4x4", titre: "4x4", sousTitre: "Longs trajets" },
  { key: "utilitaire", titre: "Utilitaire", sousTitre: "Volume et transport" },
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
          <button
            type="button"
            onClick={() => scroll("left")}
            className="w-9 h-9 rounded-full border bg-white shadow-sm"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="w-9 h-9 rounded-full border bg-white shadow-sm"
          >
            ›
          </button>
        </div>
      </div>
      <div
        ref={ref}

        className="flex gap-3 overflow-x-auto pb-2 scroll-smooth"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((v) => {
          const nom =
            [v.marque, v.modele].filter(Boolean).join(" ") ||
            v.modele ||
            v.nom ||
            "Véhicule";
          const prix = Number(v.prixParJour ?? v.prix ?? 0);
          return (
            <Link
              key={v.id}
              href={"/voiture/" + v.id}
              className="shrink-0 w-56 bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md"
            >

              <div className="h-32 bg-purple-50 flex items-center justify-center">
                {v.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={v.imageUrl}
                    alt={nom}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">🚗</span>
                )}
              </div>
              <div className="p-3">
                <p className="font-semibold text-sm line-clamp-1">{nom}</p>
                <p className="text-xs text-gray-500 mt-0.5">

                  📍 {v.ville || "—"}
                </p>
                <p className="text-sm font-bold text-purple-800 mt-1">
                  {prix > 0 ? prix.toLocaleString() + " FCFA" : "Sur demande"}
                  <span className="font-normal text-gray-400 text-xs">
                    {" "}
                    / jour
                  </span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function VoitureContent() {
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
        const res = await fetch("/api/voitures");
        if (!res.ok) {
          setListe([]);
          return;
        }
        const data = await res.json();
        setListe(Array.isArray(data) ? data : data?.voitures || []);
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

  // Voiture utilise le champ "type" (pas categorie)
  function parCat(key: string) {
    return filtree.filter(
      (h) => String(h.type || h.categorie || "").toLowerCase().trim() === key
    );
  }

  function lancerRecherche(e: React.FormEvent) {
    e.preventDefault();
    setRecherche(ville.trim());
    const q = new URLSearchParams();
    if (ville.trim()) q.set("ville", ville.trim());
    router.push(q.toString() ? "/voiture?" + q.toString() : "/voiture");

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
          <h1 className="text-3xl font-bold">Voitures</h1>
          <p className="text-purple-100 text-

sm mt-1">
            Location simple pour vos trajets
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
            placeholder="Douala, Yaoundé..."
            className="flex-1 border rounded-

xl px-4 py-3 text-sm"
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
            Louer avec FOREIGN
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl border p-4 shadow-sm">

              <p className="font-semibold text-sm">Citadine</p>
              <p className="text-xs text-gray-500 mt-1">Parfaite en ville.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">SUV / familiale</p>
              <p className="text-xs text-gray-500 mt-1">Espace famille.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Luxe</p>
              <p className="text-xs text-gray-500 mt-1">Confort premium.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">

              <p className="font-semibold text-sm">4x4</p>
              <p className="text-xs text-gray-500 mt-1">Longs trajets.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">Utilitaire</p>
              <p className="text-xs text-gray-500 mt-1">Volume et transport.</p>
            </div>
            <div className="bg-white rounded-2xl border p-4 shadow-sm">
              <p className="font-semibold text-sm">ForeignGold</p>
              <p className="text-xs text-gray-500 mt-1">
                Points à chaque location.
              </p>
            </div>

          </div>
        </section>

        {!chargement &&
          CATEGORIES.map((c) => (
            <Carrousel
              key={c.key}
              titre={c.titre}
              sousTitre={c.sousTitre}
              items={parCat(c.key)}
            />
          ))}

        <section className="mb-8 bg-purple-50 border border-purple-100 rounded-2xl p-5">
          <p className="font-semibold text-purple-900 text-sm">
            Conseil FOREIGN
          </p>
          <p className="text-sm text-

purple-800/80 mt-1">
            Réservez une voiture dans la même ville que votre hébergement.
          </p>
        </section>

        {recherche && (
          <p className="text-sm text-gray-600 mb-4">
            Résultats pour{" "}
            <span className="font-semibold capitalize text-purple-800">
              {recherche}
            </span>
            {" • "}
            {filtree.length} véhicule{filtree.length > 1 ? "s" : ""}
          </p>
        )}

        <h2 className="font-bold text-

gray-900 text-lg mb-4">
          Tous les véhicules
        </h2>
        {chargement ? (
          <p className="text-center text-gray-500 py-16">Chargement...</p>
        ) : filtree.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center">
            <p className="text-5xl mb-3">🚗</p>
            <p className="font-bold">Aucun véhicule pour cette ville</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtree.map((v) => {
              const nom =
                [v.marque, v.modele].filter(Boolean).join(" ") ||
                v.modele ||

                v.nom ||
                "Véhicule";
              const prix = Number(v.prixParJour ?? v.prix ?? 0);
              return (
                <Link
                  key={v.id}
                  href={"/voiture/" + v.id}
                  className="bg-white rounded-2xl border overflow-hidden shadow-sm hover:shadow-md flex flex-col sm:flex-row"
                >
                  <div className="sm:w-48 h-44 bg-purple-50 flex items-center justify-center shrink-0">
                    {v.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={v.imageUrl}

                        alt={nom}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-6xl">🚗</span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-center">
                    <p className="font-bold text-lg">{nom}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      📍 {v.ville || "—"}
                      {v.type ? " • " + v.type : ""}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-lg font-

bold text-purple-800">
                        {prix > 0
                          ? prix.toLocaleString() + " FCFA"
                          : "Sur demande"}
                        <span className="font-normal text-gray-400 text-xs">
                          {" "}
                          / jour
                        </span>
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

export default function VoiturePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50">
          <Header />
          <p className="text-center py-20 text-gray-500">Chargement...</p>
        </div>
      }
    >
      <VoitureContent />

    </Suspense>
  );
}
