"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { lireUserId } from "../lib/auth";

function paramFromUrl(name: string): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get(name) || "";
}

function ReservationInner() {
  const router = useRouter();
  const sp = useSearchParams();

  const [type, setType] = useState("sejour");
  const [idService, setIdService] = useState(0);
  const [nom, setNom] = useState("Service");
  const [prix, setPrix] = useState(0);
  const [ville, setVille] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [quantite, setQuantite] = useState(1);
  const [totalFixe, setTotalFixe] = useState(0);

  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");
  const [ok, setOk] = useState(false);

  const [solde, setSolde] = useState(0);
  const [utiliserSolde, setUtiliserSolde] = useState(false);

  useEffect(() => {
    const g = (key: string) => sp.get(key) || paramFromUrl(key) || "";

    const t = g("type") || g("typeService") || "sejour";
    setType(t);
    setIdService(Number(g("idService") || g("serviceId") || g("id") || 0));
    setNom(g("nom") || g("nomService") || "Service");
    setPrix(Number(g("prix") || g("prixUnitaire") || 0));
    setVille(g("ville") || "");
    setDateDebut(g("dateDebut") || g("debut") || "");
    setDateFin(g("dateFin") || g("fin") || "");
    setQuantite(Math.max(1, Number(g("quantite") || 1)));
    setTotalFixe(Number(g("total") || 0));
  }, [sp]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          "/api/portefeuille?utilisateurId=" + lireUserId()
        );
        if (!res.ok) return;
        const d = await res.json();
        setSolde(Number(d.soldePortefeuille || 0));
      } catch {
        /* ignore */
      }
    })();
  }, []);

  const estTicket = type === "cinema" || type === "attraction";
  const estDate = type === "sejour" || type === "voiture";

  const nuits = useMemo(() => {
    if (!dateDebut || !dateFin) return 1;
    const a = new Date(dateDebut).getTime();
    const b = new Date(dateFin).getTime();
    if (!(b > a)) return 1;
    return Math.max(1, Math.round((b - a) / 86400000));
  }, [dateDebut, dateFin]);

  const total = useMemo(() => {
    if (totalFixe > 0) return totalFixe;
    if (estTicket) return (prix || 0) * quantite;
    if (estDate) return (prix || 0) * nuits;
    // evenementiel ou autre : prix unique
    return prix || 0;
  }, [totalFixe, estTicket, estDate, prix, quantite, nuits]);

  const deduit = utiliserSolde ? Math.min(solde, total) : 0;
  const resteAPayer = Math.max(0, total - deduit);

  async function confirmer() {
    setErreur("");
    const sid = idService || Number(paramFromUrl("idService") || 0);
    if (!sid) {
      setErreur("Service manquant. Revenez au détail et recliquez Réserver.");
      return;
    }
    if (estDate && (!dateDebut || !dateFin)) {
      setErreur("Indiquez les dates de début et de fin.");
      return;
    }

    setLoading(true);
    try {
      const utilisateurId = lireUserId();

      if (utiliserSolde && solde > 0 && total > 0) {
        const rSolde = await fetch("/api/portefeuille", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "utiliser",
            utilisateurId,
            montant: total,
          }),
        });
        if (!rSolde.ok) {
          const t = await rSolde.json().catch(() => ({}));
          setErreur(t.message || "Impossible d'utiliser le solde.");
          setLoading(false);
          return;
        }
      }

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          utilisateurId,
          typeService: type,
          type,
          serviceId: sid,
          idService: sid,
          nomService: nom,
          nom,
          dateDebut: dateDebut || null,
          dateFin: dateFin || null,
          quantite: estTicket ? quantite : 1,
          montant: total,
          montantTotal: total,
          prix,
          ville,
          statut: "confirmee",
          soldeUtilise: deduit,
          resteAPayer,
        }),
      });

      if (!res.ok) {
        const t = await res.json().catch(() => ({}));
        setErreur(t.message || "Réservation impossible.");
        return;
      }

      setOk(true);
      setTimeout(() => router.push("/reservations"), 1200);
    } catch {
      setErreur("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  }

  const labelDuree =
    type === "sejour"
      ? `${nuits} nuit(s)`
      : type === "voiture"
        ? `${nuits} jour(s)`
        : estTicket
          ? `${quantite} ticket(s)`
          : "1 location";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Retour
        </button>

        <h1 className="text-2xl font-bold">Confirmation de réservation</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Vérifiez les détails avant de confirmer
        </p>

        {erreur && (
          <div className="mb-4 bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">
            {erreur}
          </div>
        )}
        {ok && (
          <div className="mb-4 bg-green-50 text-green-700 text-sm rounded-xl px-4 py-3">
            Réservation confirmée ! Redirection...
          </div>
        )}

        <div className="bg-white rounded-2xl border p-5 shadow-sm">
          <p className="text-xs text-gray-500">Service</p>
          <p className="font-bold text-lg">{nom}</p>
          <p className="text-sm text-gray-500 capitalize">{type}</p>
          {ville && (
            <p className="text-sm text-gray-500 mt-1">📍 {ville}</p>
          )}

          {/* Dates pour séjour / voiture */}
          {estDate && (
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs text-gray-500">Date de début</label>
                <input
                  type="date"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Date de fin</label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* Quantité tickets cinéma / attraction */}
          {estTicket && (
            <div className="mt-4">
              <label className="text-xs text-gray-500">Nombre de tickets</label>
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
            </div>
          )}

          <div className="border-t mt-4 pt-4 text-sm text-gray-600 space-y-1">
            <p>Prix unitaire : {(prix || 0).toLocaleString()} FCFA</p>
            <p>Quantité / durée : {labelDuree}</p>
            <p className="font-semibold text-gray-800">
              Montant total : {total.toLocaleString()} FCFA
            </p>
          </div>

          {/* Solde portefeuille */}
          {solde > 0 && (
            <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50 p-4">
              <p className="text-sm font-medium text-gray-800">
                Souhaitez-vous utiliser votre solde portefeuille (
                {solde.toLocaleString()} FCFA) pour cette réservation ?
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setUtiliserSolde(true)}
                  className={
                    "flex-1 py-2 rounded-xl text-sm font-semibold border " +
                    (utiliserSolde
                      ? "bg-purple-700 text-white border-purple-700"
                      : "bg-white text-purple-700 border-purple-300")
                  }
                >
                  Oui
                </button>
                <button
                  type="button"
                  onClick={() => setUtiliserSolde(false)}
                  className={
                    "flex-1 py-2 rounded-xl text-sm font-semibold border " +
                    (!utiliserSolde
                      ? "bg-purple-700 text-white border-purple-700"
                      : "bg-white text-purple-700 border-purple-300")
                  }
                >
                  Non, plus tard
                </button>
              </div>
              {utiliserSolde && (
                <div className="mt-3 text-sm text-gray-700 space-y-1">
                  <p>
                    Solde utilisé :{" "}
                    <strong>{deduit.toLocaleString()} FCFA</strong>
                  </p>
                  <p>
                    Reste à payer :{" "}
                    <strong className="text-purple-700">
                      {resteAPayer.toLocaleString()} FCFA
                    </strong>
                  </p>
                </div>
              )}
            </div>
          )}

          <p className="text-lg font-bold text-purple-700 mt-4">
            {utiliserSolde
              ? `À régler : ${resteAPayer.toLocaleString()} FCFA`
              : `Montant total : ${total.toLocaleString()} FCFA`}
          </p>

          <button
            type="button"
            onClick={confirmer}
            disabled={loading || ok}
            className="mt-4 w-full bg-purple-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
          >
            {loading ? "Confirmation..." : "Confirmer la réservation"}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function ReservationPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center">Chargement...</div>}
    >
      <ReservationInner />
    </Suspense>
  );
}