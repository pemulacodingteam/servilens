import { SITE } from "@/config/site";

// Organisasi dan situs untuk beranda. Hanya fakta yang sudah tampil di situs:
// nama, deskripsi, tim pembuat, logo. Tidak ada profil sosial atau kontak yang
// belum ada. Surel baru ikut bila SITE.contactEmail diisi.
export function buildHomeJsonLd(siteUrl: string): Record<string, unknown> {
  const base = siteUrl.replace(/\/$/, "");
  const organizationId = `${base}/#organisasi`;
  const email = SITE.contactEmail.trim();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: SITE.name,
        url: `${base}/`,
        description: SITE.description,
        logo: `${base}/brand/servilens-logo.webp`,
        founder: { "@type": "Organization", name: SITE.team },
        ...(email
          ? {
              email,
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email,
                availableLanguage: "id",
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${base}/#situs`,
        url: `${base}/`,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "id",
        publisher: { "@id": organizationId },
      },
    ],
  };
}
