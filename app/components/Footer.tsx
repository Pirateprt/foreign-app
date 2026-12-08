
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-100 border-t border-gray-200 mt-8">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm mb-8">
          <div>
            <p className="font-semibold text-gray-900 mb-2">Découvrir</p>
            <ul className="space-y-1.5 text-gray-600">
              <li>
                <Link href="/sejour" className="hover:text-purple-700">
                  Séjours
                </Link>
              </li>

              <li>
                <Link href="/voiture" className="hover:text-purple-700">
                  Voitures
                </Link>
              </li>
              <li>
                <Link href="/cinema" className="hover:text-purple-700">
                  Cinéma
                </Link>
              </li>
              <li>
                <Link href="/attractions" className="hover:text-purple-700">
                  Attractions
                </Link>
              </li>
              <li>
                <Link href="/evenementiel" className="hover:text-purple-700">

                  Événementiel
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-gray-900 mb-2">Assistance</p>
            <ul className="space-y-1.5 text-gray-600">
              <li>
                <Link
                  href="/mon-compte/contact"
                  className="hover:text-purple-700"
                >
                  Service client
                </Link>
              </li>
              <li>

                <Link href="/mon-compte" className="hover:text-purple-700">
                  Mon compte
                </Link>
              </li>
              <li>
                <Link href="/reservations" className="hover:text-purple-700">
                  Mes réservations
                </Link>
              </li>
              <li>
                <Link href="/foreign-gold" className="hover:text-purple-700">
                  ForeignGold
                </Link>
              </li>
            </ul>
          </div>

          <div>

            <p className="font-semibold text-gray-900 mb-2">À propos</p>
            <ul className="space-y-1.5 text-gray-600">
              <li>
                <span className="text-gray-500">Qui sommes-nous</span>
              </li>
              <li>
                <span className="text-gray-500">Conditions d&apos;utilisation</span>
              </li>
              <li>
                <span className="text-gray-500">Confidentialité</span>
              </li>
            </ul>
          </div>

          <div>

            <p className="font-semibold text-gray-900 mb-2">Partenaires</p>
            <ul className="space-y-1.5 text-gray-600">
              <li>
                <Link href="/admin" className="hover:text-purple-700">
                  Espace admin
                </Link>
              </li>
              <li>
                <span className="text-gray-500">Devenir partenaire</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6 text-center">
          <p className="font-bold text-

purple-800 text-lg">FOREIGN</p>
          <p className="text-xs text-gray-500 mt-2 max-w-md mx-auto">
            Séjours, voitures, cinéma, attractions et événements — une seule
            appli pour vos expériences.
          </p>
          <p className="text-xs text-gray-400 mt-4">
            © {new Date().getFullYear()} FOREIGN. Tous droits réservés.
          </p>
          <p className="text-xs text-gray-400 mt-1">FCFA • Cameroun</p>
        </div>
      </div>
    </footer>
  );
}
