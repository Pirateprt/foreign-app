
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Props = {
  ville: string;
};

export default function SuggestionsVille({ ville }: Props) {
  const [data, setData] = useState<any>(null);
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    if (!ville || !ville.trim()) {
      setData(null);
      return;
    }

    setChargement(true);
    fetch("/api/suggestions?ville=" + encodeURIComponent(ville.trim()))
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(() => setData(null))
      .finally(() => setChargement(false));
  }, [ville]);

  if (!ville || !ville.trim()) return null;

  if (chargement) {
    return (
      <section className="mt-10">
        <p className="text-sm text-gray-500">Chargement des suggestions...</p>
      </section>
    );
  }

  if (!data) return null;

  const hasAny =
    (data.voitures?.length || 0) +
      (data.salles?.length || 0) +
      (data.attractions?.length || 0) +
      (data.evenements?.length || 0) >
    0;

  if (!hasAny) {
    return (
      <section className="mt-10 bg-white rounded-xl border border-gray-100 p-6 text-center">
        <p className="font-semibold text-gray-900">
          Rien d&apos;autre pour le moment à {ville}
        </p>
        <p className="text-sm text-gray-500 mt-1">

          Explorez nos autres services depuis le menu.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 space-y-8">
      <div>
        <h2 className="text-lg font-bold text-gray-900">
          Aussi disponible à{" "}
          <span className="text-purple-700 capitalize">{ville}</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Suggestions pour compléter votre séjour
        </p>

      </div>

      {/* Voitures */}
      {data.voitures?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">🚗 Voitures</h3>
            <Link
              href={"/voiture?ville=" + encodeURIComponent(ville)}
              className="text-sm text-purple-700 font-medium"
            >
              Voir tout
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.voitures.map((v: any) => (

              <Link
                key={v.id}
                href={"/voiture/" + v.id}
                className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md"
              >
                <p className="font-semibold text-gray-900 text-sm">
                  {(v.marque || "") + " " + (v.modele || "")}
                </p>
                {(v.prixParJour != null || v.prix != null) && (
                  <p className="text-xs text-purple-800 mt-1">
                    {Number(v.prixParJour ?? v.prix).toLocaleString()} FCFA / jour
                  </p>
                )}
              </Link>

            ))}
          </div>
        </div>
      )}

      {/* Salles cinéma */}
      {data.salles?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">🎬 Cinéma</h3>
            <Link
              href={"/cinema?ville=" + encodeURIComponent(ville)}
              className="text-sm text-purple-700 font-medium"
            >
              Voir tout
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.salles.map((s: any) => (
              <Link
                key={s.nom}
                href={
                  "/cinema/salle/" +
                  encodeURIComponent(s.nom) +
                  "?ville=" +
                  encodeURIComponent(ville)
                }
                className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md"
              >
                <p className="font-semibold text-gray-900 text-sm">{s.nom}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {s.nb} film{s.nb > 1 ? "s" : ""} à l&apos;affiche

                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Attractions */}
      {data.attractions?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">🎢 Attractions</h3>
            <Link
              href={"/attractions?ville=" + encodeURIComponent(ville)}
              className="text-sm text-purple-700 font-medium"
            >
              Voir tout

            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.attractions.map((a: any) => (
              <Link
                key={a.id}
                href={"/attractions/" + a.id}
                className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md"
              >
                <p className="font-semibold text-gray-900 text-sm">
                  {a.nom || "Attraction"}
                </p>
                {a.prix != null && (
                  <p className="text-xs text-purple-800 mt-1">
                    {Number(a.prix).toLocaleString()} FCFA

                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Événements */}
      {data.evenements?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">🎉 Événements</h3>
            <Link
              href={"/evenementiel?ville=" + encodeURIComponent(ville)}
              className="text-sm text-purple-700 font-medium"
            >

              Voir tout
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.evenements.map((ev: any) => (
              <Link
                key={ev.id}
                href={"/evenementiel/" + ev.id}
                className="bg-white border border-gray-100 rounded-xl p-4 hover:shadow-md"
              >
                <p className="font-semibold text-gray-900 text-sm">
                  {ev.titre || ev.nom || "Événement"}
                </p>
                {ev.prix != null && (
                  <p className="text-xs text-purple-800 mt-1">
                    

{Number(ev.prix).toLocaleString()} FCFA
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
