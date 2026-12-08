"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";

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

async function resoudreNom(typeService: string, serviceId: number) {
  const type = (typeService || "").toLowerCase();
  if (!serviceId) return "";

  try {
    if (type.includes("sejour") || type.includes("hotel") || type.includes("etab")) {
      const res = await fetch("/api/etablissements");
      const data = await res.json();
      const liste = Array.isArray(data) ? data : data?.etablissements || [];
      const item = liste.find((x: any) => Number(x.id) === serviceId);
      return item?.nom || "";
    }
    if (type.includes("voiture")) {
      const res = await fetch("/api/voitures");
      const data = await res.json();
      const liste = Array.isArray(data) ? data : data?.voitures || [];
      const item = liste.find((x: any) => Number(x.id) === serviceId);
      if (!item) return "";
      return (
        item.nom ||
        [item.marque, item.modele].filter(Boolean).join(" ") ||
        ""
      );
    }
    if (type.includes("cinema") || type.includes("film")) {
      const res = await fetch("/api/films");
      const data = await res.json();
      const liste = Array.isArray(data) ? data : data?.films || [];
      const item = liste.find((x: any) => Number(x.id) === serviceId);
      return item?.titre || item?.nom || "";
    }
    if (type.includes("attraction")) {
      const res = await fetch("/api/attractions");
      const data = await res.json();
      const liste = Array.isArray(data) ? data : data?.attractions || [];
      const item = liste.find((x: any) => Number(x.id) === serviceId);
      return item?.nom || "";
    }
    if (type.includes("even")) {
      const res = await fetch("/api/evenements");
      const data = await res.json();
      const liste = Array.isArray(data) ? data : data?.evenements || [];
      const item = liste.find((x: any) => Number(x.id) === serviceId);
      return item?.nom || item?.titre || "";
    }
  } catch {
    /* ignore */
  }
  return "";
}

export default function MesReservationsPage() {
  const router = useRouter();
  const [liste, setListe] = useState<any[]>([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const uid = lireUserId();
        const res = await fetch(
          "/api/reservations?utilisateurId=" + uid,
          { credentials: "include" }
        );
        if (!res.ok) {
          setListe([]);
          return;
        }
        const data = await res.json();
        const arr = Array.isArray(data)
          ? data
          : data?.reservations || data?.data || [];

        const enrichis = await Promise.all(
          arr.map(async (r: any) => {
            const typeService = r.typeService || r.type || "";
            const serviceId = Number(
              r.serviceId || r.idService || 0
            );
            let nom =
              r.nomService ||
              r.nom ||
              r.titre ||
              r.etablissement?.nom ||
              "";

            if (!nom && serviceId) {
              nom = await resoudreNom(typeService, serviceId);
            }

            const montant = Number(
              r.montantTotal ??
                r.total ??
                r.prixTotal ??
                r.montant ??
                r.prix ??
                r.prixUnitaire ??
                0
            );

            return {
              ...r,
              nomAffiche: nom || "Réservation #" + r.id,
              typeService,
              montant,
            };
          })
        );

        setListe(enrichis);
      } catch {
        setListe([]);
      } finally {
        setChargement(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8">
        <button
          type="button"
          onClick={() => router.push("/mon-compte")}
          className="text-purple-700 text-sm font-medium mb-3"
        >
          ← Mon compte
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          Mes réservations
        </h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Historique de vos réservations
        </p>

        {chargement ? (
          <p className="text-center text-gray-500 py-12">Chargement...</p>
        ) : liste.length === 0 ? (
          <div className="bg-white rounded-2xl border p-10 text-center">
            <p className="font-semibold">Aucune réservation</p>
          </div>
        ) : (
          <div className="space-y-3">
            {liste.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border p-4 shadow-sm"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-bold">{r.nomAffiche}</p>
                    <p className="text-xs text-gray-500 capitalize mt-0.5">
                      {r.typeService}
                    </p>
                    {(r.dateDebut || r.dateFin) && (
                      <p className="text-xs text-gray-400 mt-1">
                        {r.dateDebut
                          ? String(r.dateDebut).slice(0, 10)
                          : ""}
                        {r.dateFin
                          ? " → " + String(r.dateFin).slice(0, 10)
                          : ""}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-purple-700">
                      {Number(r.montant || 0).toLocaleString()} FCFA
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {r.statut || "confirmée"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}