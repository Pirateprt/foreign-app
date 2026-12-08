
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Props = {
  typeService: string;
  prixUnitaire: number;
  labelUnite?: string;
  ville?: string;
};

export default function BoutonReserver({
  typeService,
  prixUnitaire,
  labelUnite = "nuit",
  ville = "",
}: Props) {
  const router = useRouter();
  const [dateDebut, setDateDebut] = useState("");

  const [dateFin, setDateFin] = useState("");
  const [nbUnites, setNbUnites] = useState(1);

  useEffect(() => {
    if (dateDebut && dateFin) {
      const debut = new Date(dateDebut);
      const fin = new Date(dateFin);
      const diff = Math.ceil(
        (fin.getTime() - debut.getTime()) / (1000 * 60 * 60 * 24)
      );
      setNbUnites(diff > 0 ? diff : 1);
    } else {
      setNbUnites(1);
    }
  }, [dateDebut, dateFin]);

  const total = prixUnitaire * nbUnites;

  function handleReserver() {

    if (!dateDebut) {
      alert("Choisissez une date de début");
      return;
    }

    const params = new URLSearchParams({
      type: typeService,
      montant: String(prixUnitaire),
      debut: dateDebut,
      fin: dateFin || dateDebut,
      unites: String(nbUnites),
    });

    if (ville) {
      params.set("ville", ville);
    }

    router.push(`/reservation?${params.toString()}`);
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date de début
        </label>
        <input
          type="date"
          value={dateDebut}
          onChange={(e) => setDateDebut(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date de fin

        </label>
        <input
          type="date"
          value={dateFin}
          onChange={(e) => setDateFin(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none"
        />
      </div>

      <div className="bg-purple-50 rounded-xl p-3 text-sm">
        <p className="text-gray-600">
          {nbUnites} {labelUnite}
          {nbUnites > 1 ? "s" : ""} × {prixUnitaire.toLocaleString("fr-FR")} FCFA
        </p>
        <p className="text-lg font-bold text-purple-700">
          Total : {total.toLocaleString("fr-FR")} 

FCFA
        </p>
      </div>

      <button
        onClick={handleReserver}
        className="w-full bg-purple-700 text-white py-3 rounded-xl font-medium hover:bg-purple-800 transition"
      >
        Réserver
      </button>
    </div>
  );
}
