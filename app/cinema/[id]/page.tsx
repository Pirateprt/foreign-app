"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FormAvis from "../../components/FormAvis";
import { lireUserId } from "../../lib/auth";

function extrairePrix(f: any): number {
  return Number(f?.prix ?? f?.prixBillet ?? f?.tarif ?? 0) || 0;
}

export default function CinemaDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [item, setItem] = useState<any>(null);
  const [quantite, setQuantite] = useState(1);
  const [msg, setMsg] = useState("");
  const [showAvis, setShowAvis] = useState(false);

  useEffect(() => {
    setShowAvis(false);
    (async () => {
      try {
        const res = await fetch("/api/films");
        const data = await res.json();
        const liste = Array.isArray(data) ? data : data?.films || [];
        const found = liste.find((x: any) => String(x.id) === String(id));
        setItem(found || null);
      } catch {
        setItem(null);
      }
    })();
  }, [id]);

  const prix = extrairePrix(item);
  const total = prix * quantite;

  function reserver() {
    if (!item) return;
    const q = new URLSearchParams({
      type: "cinema",
      typeService: "cinema",
      idService: String(item.id),
      serviceId: String(item.id),
      nom: item.titre || item.nom || "Film",
      prix: String(prix),
      prixUnitaire: String(prix),
      quantite: String(quantite),
      total: String(total),
      ville: item.ville || item.salle || "",
    });
    router.push("/reservation?" + q.toString());
  }

  async function favori() {
    setMsg("");
    try {
      const res = await fetch("/api/favoris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: lireUserId(),
          typeService: "cinema",
          serviceId: Number(id),
        }),
      });
      setMsg(res.ok ? "Ajouté aux favoris" : "Erreur favoris");
    } catch {
      setMsg("Erreur réseau");
    }
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <p className="text-center py-20 text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/cinema")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Cinéma
        </button>

        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          {(item.imageUrl || item.image) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl || item.image}
              alt={item.titre || item.nom || ""}
              className="w-full h-52 object-cover"
            />
          )}
          <div className="p-5">
            <h1 className="text-xl font-bold">{item.titre || item.nom}</h1>
            {(item.salle || item.ville) && (
              <p className="text-sm text-gray-500 mt-1">
                🎬 {item.salle || item.ville}
              </p>
            )}
            {item.description && (
              <p className="text-sm text-gray-600 mt-2">{item.description}</p>
            )}
            <p className="text-lg font-bold text-purple-700 mt-3">
              {prix.toLocaleString()} FCFA / ticket
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-4 mt-4 shadow-sm">
          <label className="text-sm text-gray-600">Nombre de tickets</label>
          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              onClick={() => setQuantite((q) => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-full border text-lg font-bold"
            >
              −
            </button>
            <span className="text-lg font-semibold w-8 text-center">
              {quantite}
            </span>
            <button
              type="button"
              onClick={() => setQuantite((q) => Math.min(20, q + 1))}
              className="w-10 h-10 rounded-full border text-lg font-bold"
            >
              +
            </button>
          </div>
          <p className="text-purple-700 font-bold mt-3">
            Total : {total.toLocaleString()} FCFA
          </p>
          <button
            type="button"
            onClick={reserver}
            className="mt-3 w-full bg-purple-700 text-white font-semibold py-3 rounded-xl"
          >
            Réserver {quantite} ticket{quantite > 1 ? "s" : ""}
          </button>
          <div className="flex flex-wrap gap-4 justify-center mt-3 text-sm">
            <button
              type="button"
              onClick={favori}
              className="text-purple-700 font-medium"
            >
              Ajouter aux favoris
            </button>
            <button
              type="button"
              onClick={() => setShowAvis((v) => !v)}
              className="text-purple-700 font-medium"
            >
              Laisser un avis
            </button>
          </div>
          {msg && (
            <p className="text-center text-sm text-gray-600 mt-2">{msg}</p>
          )}
        </div>

        {showAvis ? (
          <FormAvis
            typeService="cinema"
            serviceId={Number(item.id)}
            nomService={item.titre || item.nom || ""}
          />
        ) : null}
      </main>
      <Footer />
    </div>
  );
}