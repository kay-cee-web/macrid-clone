/** The main Dexisphere app, for settings that live there (mailboxes, Facebook pages). */
export const DEXISPHERE_APP_URL = (process.env.NEXT_PUBLIC_MACRID_APP_URL || "https://app.dexisphere.com").replace(/\/$/, "");

/** @deprecated Use dexisphereAppLink instead. */
export const MACRID_APP_URL = DEXISPHERE_APP_URL;

export const dexisphereAppLink = (path: string) => `${DEXISPHERE_APP_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** The public Dexisphere site: the marketing home, the privacy policy, the terms. The bare domain 308s to www. */
export const DEXISPHERE_SITE_URL = (process.env.NEXT_PUBLIC_DEXISPHERE_SITE_URL || "https://www.dexisphere.com").replace(/\/$/, "");

export const dexisphereSiteLink = (path: string) =>
  `${DEXISPHERE_SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Public API documentation. The Developers tab prefers the URL the API returns; this is the fallback. */
export const DEXISPHERE_DOCS_URL = "https://api.dexisphere.com/docs";

/** @deprecated Use dexisphereAppLink instead. */
export const macridAppLink = dexisphereAppLink;
