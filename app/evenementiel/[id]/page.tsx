"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import FormAvis from "../../components/FormAvis";
import { lireUserId } from "../../lib/auth";

function extrairePrix(e: any): number {
  if (!e) return 0;
  const n = Number(
    e.prixParJour ?? e.prix ?? e.prixLocation ?? e.tarif ?? e.montant ?? 0
  );
  return Number.isNaN(n) ? 0 : n;
}

export default function EvenementDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const search = useSearchParams();
  const [item, setItem] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [showAvis, setShowAvis] = useState(false);
  const prixUrl = Number(search.get("prix") || 0);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/evenements");
        const data = await res.json();
        const liste = Array.isArray(data)
          ? data
          : data?.evenements || data?.data || [];
        const found = liste.find((x: any) => String(x.id) === String(id));
        setItem(found || null);
      } catch {
        setItem(null);
      }
    })();
  }, [id]);

  const prix = Math.max(extrairePrix(item), prixUrl);

  function reserver() {
    if (!item && !id) return;
    const q = new URLSearchParams({
      type: "evenementiel",
      typeService: "evenementiel",
      idService: String(item?.id || id),
      serviceId: String(item?.id || id),
      nom: item?.nom || item?.titre || "Événement",
      prix: String(prix),
      prixUnitaire: String(prix),
      total: String(prix),
      ville: item?.ville || "",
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
          typeService: "evenementiel",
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
          onClick={() => router.push("/evenementiel")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Événementiel
        </button>

        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
          {(item.imageUrl || item.image) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl || item.image}
              alt={item.nom || ""}
              className="w-full h-52 object-cover"
            />
          )}
          <div className="p-5">
            <h1 className="text-xl font-bold">{item.nom || item.titre}</h1>
            {item.ville && (
              <p className="text-sm text-gray-500 mt-1">📍 {item.ville}</p>
            )}
            {item.description && (
              <p className="text-sm text-gray-600 mt-2">{item.description}</p>
            )}
            <p className="text-lg font-bold text-purple-700 mt-3">
              {prix > 0
                ? `${prix.toLocaleString()} FCFA / jour`
                : "Prix non renseigné"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-4 mt-4 shadow-sm">
          <button
            type="button"
            onClick={reserver}
            disabled={prix <= 0}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
          >
            Réserver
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
    typeService="evenementiel"
    serviceId={Number(item.id)}
    nomService={item.nom || item.titre || ""}
  />
) : null}
      </main>
      <Footer />
    </div>
  );
}