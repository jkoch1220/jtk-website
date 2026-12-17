import { kontakt } from "./kontakt";

// Strukturierte Daten (JSON-LD). Alles hier steht auch sichtbar auf der Seite. Ohne Straße und Postleitzahl: Die
// Adresse ist privat und steht nur im Impressum, deshalb Organization statt LocalBusiness. Kein FAQPage: Google zeigt
// FAQ-Ergebnisse seit dem 7. Mai 2026 nicht mehr an.
// Prüfen nach jeder Änderung: https://validator.schema.org und https://search.google.com/test/rich-results
const knoten = (site: URL, name: string) => ({ "@id": `${site.href}#${name}` });
const ganz = (site: URL, pfad: string) => new URL(pfad, site).href;

/** Startseite: Name der Website, Firma, Person. bild = Porträt im Hero */
export function startseitenDaten(site: URL, bild?: string) {
  const firma = knoten(site, "firma");
  const person = knoten(site, "person");
  const profile = kontakt.profile.length ? { sameAs: kontakt.profile } : {};
  const portraet = bild ? { image: ganz(site, bild) } : {};
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        ...knoten(site, "website"),
        url: site.href,
        name: kontakt.firma,
        inLanguage: "de-DE",
        publisher: firma,
      },
      {
        "@type": "Organization",
        ...firma,
        name: kontakt.firma,
        url: site.href,
        logo: ganz(site, "/icon-512.png"),
        ...(kontakt.telefonLink ? { telephone: kontakt.telefonLink.replace("tel:", "") } : {}),
        email: kontakt.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: kontakt.ort,
          addressRegion: "Nordrhein-Westfalen",
          addressCountry: "DE",
        },
        areaServed: [
          { "@type": "City", name: "Düsseldorf" },
          { "@type": "AdministrativeArea", name: "Nordrhein-Westfalen" },
        ],
        founder: person,
        // genau die vier Leistungen der Seite
        knowsAbout: ["Individuelle Software, ERP und CRM", "Schnittstellen", "KI-Automation", "KI-Telefonassistenten"],
        ...profile,
      },
      {
        "@type": "Person",
        ...person,
        name: kontakt.name,
        jobTitle: "IT-Berater",
        worksFor: firma,
        ...portraet,
        ...profile,
      },
    ],
  };
}

/** Unterseiten mit Rücknavigation (Projekte, Check). bild = wichtigstes Bild der Seite, z. B. ein echter Screenshot */
export function unterseitenDaten(site: URL, seite: { pfad: string; name: string; beschreibung: string; bild?: string }) {
  const url = ganz(site, seite.pfad);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: seite.name,
        description: seite.beschreibung,
        inLanguage: "de-DE",
        isPartOf: { "@type": "WebSite", ...knoten(site, "website"), url: site.href, name: kontakt.firma },
        author: { "@type": "Person", name: kontakt.name, url: site.href },
        ...(seite.bild ? { primaryImageOfPage: { "@type": "ImageObject", url: ganz(site, seite.bild) } } : {}),
        breadcrumb: { "@id": `${url}#pfad` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#pfad`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Startseite", item: site.href },
          { "@type": "ListItem", position: 2, name: seite.name },
        ],
      },
    ],
  };
}
