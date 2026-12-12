const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Adds the site's base path (see astro.config.ts) to a root-relative path such as '/notes/'. */
export const withBase = (path: string) => `${base}${path}`;
