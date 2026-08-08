import type { NextConfig } from "next";

const hoteSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  images: {
    // Les visuels sont servis depuis le bucket public Supabase. L'hôte est dérivé
    // de la variable d'environnement plutôt qu'écrit en dur : sans ça, changer de
    // projet Supabase casserait toutes les images sans aucun message d'erreur.
    remotePatterns: hoteSupabase
      ? [{ protocol: "https", hostname: hoteSupabase, pathname: "/storage/v1/object/public/**" }]
      : [],
    // Les réalisations d'IGRID sont des visuels de graphiste : à 75, les aplats de
    // couleur et les dégradés de leurs mockups montrent des bandes.
    qualities: [75, 90],
  },
};

export default nextConfig;
