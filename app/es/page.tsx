import type { Metadata } from "next";

import { Home } from "@/components/marketing/Home";
import { JsonLd } from "@/components/seo/JsonLd";
import { metaAlternates, ROUTES } from "@/lib/i18n/routes";
import { socialMetadata } from "@/lib/seo/pages";
import { organizationSchema, websiteSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  // Absolute: the layout template would append " · Metri" a second time.
  title: {
    absolute: "Metri · Tracker de fitness de código abierto para lifters",
  },
  description:
    "Metri es un compañero de entrenamiento de código abierto y sin conexión: calculadoras de fitness gratis (1RM, TDEE, macros, grasa corporal, FFMI), programas, biblioteca de ejercicios y una base de conocimiento basada en evidencia.",
  alternates: metaAlternates("home", "es"),
  ...socialMetadata({
    path: ROUTES.home.es,
    locale: "es",
    title: "Metri · Tracker de fitness de código abierto para lifters",
    description:
      "Calculadoras de fitness gratis, programas y una base de conocimiento. Sin conexión primero y de código abierto.",
  }),
};

const HomePageEs = () => (
  <>
    <JsonLd data={[organizationSchema(), websiteSchema()]} />
    <Home locale="es" />
  </>
);

export default HomePageEs;
