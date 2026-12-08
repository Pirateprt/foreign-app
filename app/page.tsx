
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "./components/Header";
import Footer from "./components/Footer";

const SERVICES = [
  {
    href: "/sejour",
    titre: "Séjour",
    desc: "Hôtels et hébergements",
    emoji: "🏨",
    couleur: "bg-purple-50 border-purple-100",
  },
  {
    href: "/voiture",
    titre: "Voiture",

    desc: "Location de véhicules",
    emoji: "🚗",
    couleur: "bg-amber-50 border-amber-100",
  },
  {
    href: "/cinema",
    titre: "Cinéma",
    desc: "Salles et films",
    emoji: "🎬",
    couleur: "bg-rose-50 border-rose-100",
  },
  {
    href: "/attractions",
    titre: "Attractions",
    desc: "Activités et loisirs",
    emoji: "🎢",
    couleur: "bg-sky-50 border-sky-100",
  },
  {
    href: "/evenementiel",

    titre: "Événementiel",
    desc: "Concerts et événements",
    emoji: "🎉",
    couleur: "bg-emerald-50 border-emerald-100",
  },
];

export default function AccueilPage() {
  const router = useRouter();
  const [type, setType] = useState("sejour");
  const [ville, setVille] = useState("");
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");
  const [hotels, setHotels] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/etablissements");
        if (!res.ok) return;
        const data = await res.json();
        const rows = Array.isArray(data)
          ? data
          : Array.isArray(data?.etablissements)
            ? data.etablissements
            : [];
        setHotels(rows.slice(0, 6));
      } catch {
        setHotels([]);
      }
    })();
  }, []);

  function rechercher(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (ville.trim()) q.set("ville", ville.trim());
    if (debut) q.set("debut", debut);
    if (fin) q.set("fin", fin);


    const base =
      type === "voiture"
        ? "/voiture"
        : type === "cinema"
          ? "/cinema"
          : type === "attraction"
            ? "/attractions"
            : type === "evenement"
              ? "/evenementiel"
              : "/sejour";

    const qs = q.toString();
    router.push(qs ? base + "?" + qs : base);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <div className="flex-1">
        <section className="bg-gradient-to-br from-purple-900 via-purple-700 to-purple-600 text-white">
          <div className="max-w-3xl mx-auto px-4 pt-10 pb-16">
            <p className="text-sm font-medium text-purple-200 mb-2">
              FOREIGN — voyagez autrement
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-3">
              Séjours, voitures, cinéma et plus encore
            </h1>
            <p className="text-purple-100 text-sm sm:text-base max-w-xl mb-8">
              Réservez en un seul endroit. Cumulez des points ForeignGold à
              chaque réservation.
            </p>


            <form
              onSubmit={rechercher}
              className="bg-white rounded-2xl shadow-xl p-4 sm:p-5 text-gray-900 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Que cherchez-vous ?
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"

                  >
                    <option value="sejour">Séjour / Hôtel</option>
                    <option value="voiture">Voiture</option>
                    <option value="cinema">Cinéma</option>
                    <option value="attraction">Attraction</option>
                    <option value="evenement">Événement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={ville}

                    onChange={(e) => setVille(e.target.value)}
                    placeholder="Ex. Douala, Yaoundé..."
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              {(type === "sejour" || type === "voiture") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Date début
                    </label>
                    <input

                      type="date"
                      value={debut}
                      onChange={(e) => setDebut(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Date fin
                    </label>
                    <input
                      type="date"
                      value={fin}
                      onChange={(e) => setFin(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-

sm"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-purple-700 hover:bg-purple-800 text-white font-semibold py-3 rounded-xl"
              >
                Rechercher
              </button>
            </form>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 -mt-6 pb-8">
          <div className="grid grid-cols-2 

sm:grid-cols-3 gap-3">
            {SERVICES.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className={
                  "rounded-2xl border p-4 shadow-sm hover:shadow-md transition " +
                  s.couleur
                }
              >
                <span className="text-3xl block mb-2">{s.emoji}</span>
                <p className="font-semibold text-gray-900 text-sm">{s.titre}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.desc}</p>
              </Link>
            ))}
          </div>
        </section>


        <section className="max-w-3xl mx-auto px-4 pb-10">
          <div className="flex items-end justify-between mb-4 gap-3">
            <div>
              <h2 className="font-bold text-gray-900 text-lg">
                Séjours populaires
              </h2>
              <p className="text-sm text-gray-500">
                Hébergements disponibles sur FOREIGN
              </p>
            </div>
            <Link
              href="/sejour"
              className="text-sm font-semibold text-purple-700 shrink-0"
            >

              Voir tout →
            </Link>
          </div>

          {hotels.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
              Aucun hébergement pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hotels.map((h) => {
                const prix = Number(h.prixParNuit ?? h.prix ?? 0);
                return (
                  <Link
                    key={h.id}
                    href={"/sejour/" + h.id}

                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition"
                  >
                    <div className="h-40 bg-gray-100 flex items-center justify-center">
                      {h.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={h.imageUrl}
                          alt={h.nom || ""}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-5xl">🏨</span>
                      )}
                    </div>

                    <div className="p-4">
                      <p className="font-semibold text-gray-900">
                        {h.nom || "Hébergement"}
                      </p>
                      <p className="text-xs text-gray-500 capitalize mt-0.5">
                        {h.ville || "—"}
                      </p>
                      <p className="text-sm font-bold text-purple-800 mt-2">
                        {prix > 0
                          ? prix.toLocaleString() + " FCFA"
                          : "Prix sur demande"}
                        <span className="font-normal text-gray-500 text-xs">
                          {" "}
                          / nuit
                        </span>
                      </p>

                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="max-w-3xl mx-auto px-4 pb-8">
          <div className="bg-white rounded-2xl border border-gray-100 divide-y">
            <Link
              href="/voiture"
              className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50"
            >
              <span className="text-2xl">🚗</span>
              <div className="flex-1">

                <p className="font-semibold text-sm text-gray-900">
                  Louez une voiture
                </p>
                <p className="text-xs text-gray-500">
                  Sélection de véhicules dans votre ville
                </p>
              </div>
              <span className="text-gray-300">›</span>
            </Link>
            <Link
              href="/attractions"
              className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50"
            >
              <span className="text-2xl">🎯</span>
              <div className="flex-1">

                <p className="font-semibold text-sm text-gray-900">
                  Trouvez des activités
                </p>
                <p className="text-xs text-gray-500">
                  Attractions et expériences
                </p>
              </div>
              <span className="text-gray-300">›</span>
            </Link>
            <Link
              href="/evenementiel"
              className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50"
            >
              <span className="text-2xl">🎉</span>
              <div className="flex-1">
                <p className="font-semibold 

text-sm text-gray-900">
                  Événements à venir
                </p>
                <p className="text-xs text-gray-500">
                  Concerts, soirées et plus
                </p>
              </div>
              <span className="text-gray-300">›</span>
            </Link>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 pb-8">
          <h2 className="font-bold text-gray-900 text-lg mb-4">
            Pourquoi FOREIGN ?
          </h2>
          <div className="grid grid-cols-1 

sm:grid-cols-3 gap-3">
            {[
              {
                t: "Tout en un",
                d: "Séjour, voiture, cinéma, attractions et événements.",
              },
              {
                t: "Suggestions intelligentes",
                d: "Des idées selon la ville de votre séjour.",
              },
              {
                t: "ForeignGold",
                d: "Points et niveaux pour récompenser vos réservations.",
              },
            ].map((a) => (
              <div
                key={a.t}
                className="bg-white 

rounded-2xl border border-gray-100 p-4 shadow-sm"
              >
                <p className="font-semibold text-gray-900 text-sm">{a.t}</p>
                <p className="text-xs text-gray-500 mt-1">{a.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ForeignGold — couleurs forcées */}
        <section className="max-w-3xl mx-auto px-4 pb-8">
          <div
            style={{
              background: "linear-gradient(90deg, #6b21a8, #7c3aed)",
              borderRadius: 16,
              padding: 24,

              color: "#fff",
            }}
          >
            <p style={{ fontSize: 13, opacity: 0.85, margin: 0 }}>
              Programme fidélité
            </p>
            <p style={{ fontSize: 24, fontWeight: 700, margin: "6px 0 0" }}>
              ForeignGold
            </p>
            <p
              style={{
                fontSize: 14,
                opacity: 0.9,
                margin: "8px 0 20px",
                maxWidth: 360,
              }}
            >
              Gagnez des points à chaque réservation et montez en niveau.

            </p>
            <Link
              href="/foreign-gold"
              style={{
                display: "inline-block",
                backgroundColor: "#ffffff",
                color: "#6b21a8",
                fontWeight: 700,
                fontSize: 14,
                padding: "12px 24px",
                borderRadius: 12,
                textDecoration: "none",
              }}
            >
              Découvrir
            </Link>
          </div>
        </section>
      </div>

      <Footer />

    </div>
  );
}
