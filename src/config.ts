// Site-wide settings. Edit these first.

export const site = {
  title: 'Aporia Labs',
  tagline: 'Working notes from not knowing.',
  description:
    "My notes on large language models, written on weekends while I'm still figuring things out, including what didn't work.",
  author: 'Kavya B S', // used in the BibTeX block and the RSS feed

  // Hero background. The procedural scene to draw: 'desk' (animated: coding at a desk),
  // 'orion' (night sky) or 'landscape' (daytime hills).
  heroScene: 'desk' as 'desk' | 'orion' | 'landscape',
  // To use your own image instead, add public/hero.jpg and set this to '/hero.jpg'.
  heroImage: null as string | null,

  socials: [
    { label: 'X', href: 'https://x.com/KavyaSalawadagi' },
    { label: 'GitHub', href: 'https://github.com/KavyaBS123' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kavya-b-s/' },
    { label: 'Email', href: 'mailto:kavyabsalawadagi@gmail.com' },
    { label: 'RSS', href: '/rss.xml' },
  ],
};
