
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "../components/Header";

function calculerNiveau(nbReservations: number) {
  if (nbReservations >= 15) return 3;
  if (nbReservations >= 5) return 2;
  return 1;
}

export default function MonComptePage() {
  const router = useRouter();
  const [utilisateur, setUtilisateur] = useState<any>(null);
  const [points, setPoints] = useState(0);

  const [nbReservations, setNbReservations] = useState(0);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("utilisateur");
    if (!raw) {
      router.push("/connexion");
      return;
    }
    try {
      const u = JSON.parse(raw);
      setUtilisateur(u);
      setPoints(Number(u.points || u.soldePortefeuille || 0));
      chargerReservations(u.id);
    } catch {
      router.push("/connexion");
    }

  }, [router]);

  async function chargerReservations(utilisateurId: number | string) {
    try {
      const res = await fetch(
        "/api/reservations?utilisateurId=" +
          encodeURIComponent(String(utilisateurId))
      );
      if (!res.ok) {
        setNbReservations(0);
        return;
      }
      const data = await res.json();
      const rows = Array.isArray(data)
        ? data
        : Array.isArray(data?.reservations)
          ? data.reservations
          : [];

      const ok = rows.filter((r: any) => {
        const s = String(r.statut || "").toLowerCase();
        return (
          s.includes("confirm") ||
          s.includes("honore") ||
          s.includes("pay") ||
          s === "confirmee" ||
          s === "confirmée" ||
          !s // si pas de statut, on compte quand même
        );
      });
      setNbReservations(ok.length > 0 ? ok.length : rows.length);
    } catch {
      setNbReservations(0);
    } finally {
      setChargement(false);
    }
  }


  function deconnexion() {
    localStorage.removeItem("utilisateur");
    router.push("/");
  }

  if (!utilisateur) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <p className="text-center py-20 text-gray-500">Chargement...</p>
      </div>
    );
  }

  const niveau = calculerNiveau(nbReservations);
  const prenom =
    utilisateur.prenom ||

    utilisateur.nom ||
    utilisateur.email?.split("@")[0] ||
    "Voyageur";
  const initial = String(prenom).charAt(0).toUpperCase();

  const liens = [
    {
      section: "PAIEMENT",
      items: [
        {
          href: "/mon-compte/portefeuille",
          label: "Récompenses et portefeuille",
          icon: "🎁",
        },
        {
          href: "/mon-compte/paiement",
          label: "Moyen de paiement",
          icon: "💳",
        },
      ],

    },
    {
      section: "GÉRER MON COMPTE",
      items: [
        {
          href: "/mon-compte/profil",
          label: "Informations personnelles",
          icon: "👤",
        },
        {
          href: "/mon-compte/securite",
          label: "Paramètres de sécurité",
          icon: "🔒",
        },
        {
          href: "/reservations",
          label: "Mes réservations",
          icon: "📋",
        },
        {
          href: "/favoris",

          label: "Mes favoris",
          icon: "★",
        },
        {
          href: "/mon-compte/avis",
          label: "Mes avis / commentaires",
          icon: "✍️",
        },
        {
          href: "/mon-compte/voyageurs",
          label: "Autres voyageurs",
          icon: "👥",
        },
        {
          href: "/mon-compte/contact",
          label: "Contacter le service client",
          icon: "💬",
        },
      ],
    },
  ];


  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        {/* Carte profil */}
        <div className="bg-gradient-to-br from-purple-900 to-purple-600 text-white rounded-2xl p-5 mb-4 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-pink-400 flex items-center justify-center text-lg font-bold text-white">
              {initial}
            </div>
            <div>
              <p className="font-semibold text-lg capitalize">

                bonjour {prenom},
              </p>
              <p className="text-sm text-amber-300 font-medium">
                Niveau {chargement ? "…" : niveau} ForeignGold
              </p>
            </div>
          </div>

          <Link
            href="/foreign-gold"
            className="mt-4 flex items-center gap-3 bg-purple-500/40 hover:bg-purple-500/55 rounded-xl p-3 transition"
          >
            <span className="text-2xl">🎁</span>
            <div className="flex-1">
              <p className="font-semibold text-sm">Récompenses ForeignGold</p>

              <p className="text-xs text-purple-100">
                Solde portefeuille : {points} pts
              </p>
            </div>
            <span className="text-sm text-purple-100">Voir →</span>
          </Link>
        </div>

        {/* Compléter profil */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              Complétez votre profil
            </p>
            <p className="text-xs text-gray-500 mt-0.5">

              Réutilisez ces infos lors de vos prochaines réservations
            </p>
          </div>
          <Link
            href="/mon-compte/profil"
            className="shrink-0 bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl"
          >
            Compléter
          </Link>
        </div>

        {/* Menus */}
        {liens.map((bloc) => (
          <div key={bloc.section} className="mb-6">
            <p className="text-xs font-semibold text-gray-400 tracking-wide mb-2 px-1">

              {bloc.section}
            </p>
            <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
              {bloc.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50"
                >
                  <span className="text-lg w-7 text-center">{item.icon}</span>
                  <span className="flex-1 text-sm text-gray-800">
                    {item.label}
                  </span>
                  <span className="text-gray-300">›</span>
                </Link>

              ))}
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={deconnexion}
          className="w-full mt-2 border border-red-200 text-red-600 font-semibold py-3 rounded-xl text-sm hover:bg-red-50"
        >
          Déconnexion
        </button>
      </main>
    </div>
  );
}
