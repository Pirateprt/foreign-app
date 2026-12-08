
import Header from "../components/Header";
import Footer from "../components/Footer";
import { prisma } from "../lib/prisma";
import Link from "next/link";

type Props = {
  searchParams: Promise<{ ville?: string }>;
};

export default async function RecherchePage({ searchParams }: Props) {
  const params = await searchParams;
  const ville = (params.ville || "").trim();

  if (!ville) {
    return (
      <main className="min-h-screen bg-purple-50 flex flex-col">
        <Header />

        <section className="max-w-4xl mx-auto px-4 py-16 flex-1 text-center">
          <h1 className="text-2xl font-bold text-purple-900 mb-4">
            Recherche
          </h1>
          <p className="text-gray-500">Indiquez une ville pour rechercher.</p>
          <Link href="/" className="text-purple-700 underline mt-4 inline-block">
            Retour à l'accueil
          </Link>
        </section>
        <Footer />
      </main>
    );
  }

  const villeLower = ville.toLowerCase();

  const [etablissements, voitures, attractions, evenements] =
    await Promise.all([
      prisma.etablissement.findMany({ take: 50 }),
      prisma.voiture.findMany({ take: 50 }),
      prisma.attraction.findMany({ take: 50 }),
      prisma.evenement.findMany({ take: 50 }),
    ]);

  const hotels = etablissements.filter((e) =>
    (e.ville || "").toLowerCase().includes(villeLower)
  );
  const cars = voitures.filter((v) =>
    (v.ville || "").toLowerCase().includes(villeLower)
  );
  const attrs = attractions.filter((a) =>
    (a.ville || 

"").toLowerCase().includes(villeLower)
  );
  const events = evenements.filter((e) =>
    (e.ville || "").toLowerCase().includes(villeLower)
  );

  return (
    <main className="min-h-screen bg-purple-50 flex flex-col">
      <Header />

      <section className="max-w-5xl mx-auto px-4 py-10 flex-1 w-full">
        <h1 className="text-3xl font-bold text-purple-900 mb-2">
          Résultats pour « {ville} »
        </h1>
        <p className="text-gray-500 mb-8">
          {hotels.length + cars.length + attrs.length + events.length} résultat(s)

        </p>

        {/* Séjours */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            🏨 Séjours ({hotels.length})
          </h2>
          {hotels.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucun séjour trouvé</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {hotels.map((h) => (
                <Link
                  key={h.id}
                  href={`/sejour/${h.id}`}
                  className="bg-white rounded-xl p-4 shadow hover:shadow-md transition"
                >

                  <p className="font-semibold text-purple-900">{h.nom}</p>
                  <p className="text-sm text-gray-500">{h.ville}</p>
                  <p className="text-purple-700 font-medium mt-2">
                    {h.prixParNuit.toLocaleString("fr-FR")} FCFA / nuit
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Voitures */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            🚗 Voitures ({cars.length})

          </h2>
          {cars.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucune voiture trouvée</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {cars.map((v) => (
                <Link
                  key={v.id}
                  href={`/voiture/${v.id}`}
                  className="bg-white rounded-xl p-4 shadow hover:shadow-md transition"
                >
                  <p className="font-semibold text-purple-900">
                    {v.marque} {v.modele}
                  </p>
                  <p className="text-sm text-gray-500">{v.ville}</p>
                  <p className="text-purple-700 

font-medium mt-2">
                    {v.prixParJour.toLocaleString("fr-FR")} FCFA / jour
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Attractions */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            🎡 Attractions ({attrs.length})
          </h2>
          {attrs.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucune attraction trouvée</p>
          ) : (

            <div className="grid gap-4 md:grid-cols-2">
              {attrs.map((a) => (
                <Link
                  key={a.id}
                  href={`/attractions/${a.id}`}
                  className="bg-white rounded-xl p-4 shadow hover:shadow-md transition"
                >
                  <p className="font-semibold text-purple-900">{a.nom}</p>
                  <p className="text-sm text-gray-500">{a.ville}</p>
                  <p className="text-purple-700 font-medium mt-2">
                    {a.prix.toLocaleString("fr-FR")} FCFA
                  </p>
                </Link>
              ))}
            </div>

          )}
        </div>

        {/* Événements */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            🎉 Événements ({events.length})
          </h2>
          {events.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucun événement trouvé</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {events.map((e) => (
                <Link
                  key={e.id}
                  href={`/evenementiel/${e.id}`}
                  className="bg-white rounded-xl p-4 shadow hover:shadow-md transition"

                >
                  <p className="font-semibold text-purple-900">{e.nom}</p>
                  <p className="text-sm text-gray-500">{e.ville}</p>
                  <p className="text-purple-700 font-medium mt-2">
                    {e.prixParJour.toLocaleString("fr-FR")} FCFA / jour
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link href="/" className="text-purple-700 underline">
          ← Retour à l'accueil
        </Link>

      </section>

      <Footer />
    </main>
  );
}
