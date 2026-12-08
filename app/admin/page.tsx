"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { estAdmin } from "../lib/auth";

const blocs = [
  {
    href: "/admin/utilisateurs",
    titre: "Utilisateurs",
    desc: "Gérer les rôles (voyageur / admin)",
  },
  {
    href: "/admin/sejour",
    titre: "Séjours / Hôtels",
    desc: "Ajouter ou modifier les établissements",
  },
  {
    href: "/admin/voiture",
    titre: "Voitures",
    desc: "Gérer le parc de location",
  },
  {
    href: "/admin/cinema",
    titre: "Cinéma",
    desc: "Salles et films à l'affiche",
  },
  {
    href: "/admin/attractions",
    titre: "Attractions",
    desc: "Gérer les attractions",
  },
  {
    href: "/admin/evenementiel",
    titre: "Événementiel",
    desc: "Salles et événements",
  },
];

export default function AdminPage() {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!estAdmin()) {
      router.replace("/");
      return;
    }
    setOk(true);
  }, [router]);

  if (!ok) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Vérification des droits admin...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold">Espace Admin</h1>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          Gérez les services FOREIGN et les comptes utilisateurs
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {blocs.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="block bg-white border rounded-2xl p-5 hover:border-purple-400 hover:shadow-sm transition"
            >
              <p className="font-semibold text-gray-900">{b.titre}</p>
              <p className="text-sm text-gray-500 mt-1">{b.desc}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}