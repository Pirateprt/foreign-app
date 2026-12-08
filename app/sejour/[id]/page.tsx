"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import BoutonFavori from "../../components/BoutonFavori";

function lireUserId(): number {
  if (typeof window === "undefined") return 6;
  try {
    const keys = ["utilisateurId", "userId", "uid", "user", "utilisateur"];
    for (const k of keys) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      try {
        const p = JSON.parse(raw);
        const id = Number(p?.id ?? p?.idUtilisateur ?? p);
        if (id) return id;
      } catch {
        const id = Number(raw);
        if (id) return id;
      }
    }
  } catch {
    /* ignore */
  }
  return 6;
}

export default function SejourDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [item, setItem] = useState<any>(null);
  const [arrivee, setArrivee] = useState("");
  const [depart, setDepart] = useState("");
  const [note, setNote] = useState(5);
  const [commentaire, setCommentaire] = useState("");
  const [msgAvis, setMsgAvis] = useState("");
  const [showAvis, setShowAvis] = useState(false);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/etablissements");
        const data = await res.json();
        const liste = Array.isArray(data) ? data : data?.etablissements || [];
        setItem(liste.find((x: any) => String(x.id) === String(id)) || null);
      } catch {
        setItem(null);
      } finally {
        setChargement(false);
      }
    })();
  }, [id]);

  const prix = Number(item?.prixParNuit ?? item?.prix ?? 0);
  let nuits = 1;
  if (arrivee && depart) {
    const a = new Date(arrivee).getTime();
    const d = new Date(depart).getTime();
    if (d > a) nuits = Math.max(1, Math.round((d - a) / 86400000));
  }
  const total = prix * nuits;

  function reserver() {
    const q = new URLSearchParams({
      type: "sejour",
      idService: String(id),
      serviceId: String(id),
      nom: item?.nom || "",
      prix: String(prix),
      dateDebut: arrivee,
      dateFin: depart,
      utilisateurId: String(lireUserId()),
    });
    router.push("/reservation?" + q.toString());
  }

  async function publierAvis() {
    setMsgAvis("");
    if (!commentaire.trim()) {
      setMsgAvis("Écrivez un commentaire.");
      return;
    }
    try {
      const res = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilisateurId: lireUserId(),
          typeService: "sejour",
          serviceId: Number(id),
          nomService: item?.nom || "Hôtel",
          note,
          commentaire: commentaire.trim(),
        }),
      });
      if (!res.ok) {
        setMsgAvis("Impossible d'envoyer l'avis");
        return;
      }
      setMsgAvis("Avis publié");
      setCommentaire("");
      setShowAvis(false);
    } catch {
      setMsgAvis("Erreur réseau");
    }
  }

  if (chargement) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <p className="text-center py-20 text-gray-500">Chargement...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <p className="text-center py-20">Séjour introuvable</p>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/sejour")}
          className="text-purple-700 text-sm font-medium mb-4"
        >
          ← Séjours
        </button>

        <div className="bg-white rounded-2xl border overflow-hidden shadow-sm mb-6">
          {item.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.nom}
              className="w-full h-56 object-cover"
            />
          )}
          <div className="p-5">
            <h1 className="text-2xl font-bold">{item.nom}</h1>
            <p className="text-sm text-gray-500 mt-1">
              📍 {item.ville || "—"}
            </p>
            {item.description && (
              <p className="text-sm text-gray-600 mt-3">{item.description}</p>
            )}
            <p className="text-purple-700 font-bold text-xl mt-4">
              {prix.toLocaleString()} FCFA
              <span className="text-sm font-normal text-gray-500"> / nuit</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5 shadow-sm mb-4">
          <p className="font-semibold mb-3">Réserver</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-gray-500">Arrivée</label>
              <input
                type="date"
                value={arrivee}
                onChange={(e) => setArrivee(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Départ</label>
              <input
                type="date"
                value={depart}
                onChange={(e) => setDepart(e.target.value)}
                className="w-full border rounded-xl px-3 py-2 text-sm mt-1"
              />
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-3">
            {nuits} nuit{nuits > 1 ? "s" : ""} · Total{" "}
            <span className="font-bold text-purple-700">
              {total.toLocaleString()} FCFA
            </span>
          </p>
          <button
            type="button"
            onClick={reserver}
            className="w-full bg-purple-700 text-white font-semibold py-3 rounded-xl"
          >
            Réserver
          </button>

          <div className="mt-4 flex flex-row flex-wrap items-center gap-4">
            <BoutonFavori
              typeService="sejour"
              idService={Number(id)}
              nomService={item.nom}
            />
            <button
              type="button"
              onClick={() => setShowAvis((v) => !v)}
              className="text-sm font-medium text-purple-700"
            >
              Laisser un avis
            </button>
          </div>
        </div>

        {showAvis && (
          <div className="bg-white rounded-2xl border p-5 shadow-sm mb-4">
            <p className="font-semibold mb-3">Votre avis</p>
            <label className="text-xs text-gray-500">Note (1-5)</label>
            <select
              value={note}
              onChange={(e) => setNote(Number(e.target.value))}
              className="w-full border rounded-xl px-3 py-2 text-sm mt-1 mb-3"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
            <label className="text-xs text-gray-500">Commentaire</label>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              className="w-full border rounded-xl px-3 py-2 text-sm mt-1 mb-3"
              rows={3}
            />
            <button
              type="button"
              onClick={publierAvis}
              className="bg-purple-700 text-white text-sm font-semibold px-5 py-2 rounded-xl"
            >
              Publier
            </button>
            {msgAvis && (
              <p className="text-sm mt-2 text-gray-600">{msgAvis}</p>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}