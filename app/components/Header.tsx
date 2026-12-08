"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { lireSession, type SessionUser } from "../lib/auth";

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    setUser(lireSession());
  }, []);

  function deconnexion() {
    [
      "utilisateur",
      "user",
      "session",
      "utilisateurId",
      "userId",
      "role",
    ].forEach((k) => localStorage.removeItem(k));
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="font-bold text-purple-700 text-lg shrink-0">
          FOREIGN
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm text-gray-700">
          <Link href="/sejour" className="hover:text-purple-700">
            Séjour
          </Link>
          <Link href="/voiture" className="hover:text-purple-700">
            Voiture
          </Link>
          <Link href="/cinema" className="hover:text-purple-700">
            Cinéma
          </Link>
          <Link href="/attractions" className="hover:text-purple-700">
            Attractions
          </Link>
          <Link href="/evenementiel" className="hover:text-purple-700">
            Événementiel
          </Link>
        </nav>

        <div className="flex items-center gap-2 text-sm shrink-0">
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="bg-purple-700 text-white px-3 py-1.5 rounded-full font-medium"
            >
              Admin
            </Link>
          )}

          {user ? (
            <>
              <Link
                href="/mon-compte"
                className="font-medium text-gray-800 hover:text-purple-700"
              >
                {user.prenom || user.nom || "Mon compte"}
              </Link>
              <button
                type="button"
                onClick={deconnexion}
                className="text-gray-500 hover:text-gray-800"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <Link
              href="/connexion"
              className="bg-purple-700 text-white px-3 py-1.5 rounded-full font-medium"
            >
              Connexion
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}