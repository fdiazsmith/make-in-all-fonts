// Font classification via keyword heuristics
// A font can have multiple tags, enabling subgrouping

export type FontTag =
  | 'Serif'
  | 'Sans'
  | 'Mono'
  | 'Slab'
  | 'Script'
  | 'Handwritten'
  | 'Display'
  | 'Decorative'
  | 'Blackletter'
  | 'Grotesque'
  | 'Humanist'
  | 'Geometric'
  | 'Rounded'
  | 'Condensed'
  | 'Wide'
  | 'Pixel'
  | 'Stencil'
  | 'Brush'
  | 'Calligraphic'
  | 'Inline'
  | 'Outline';

interface TagRule {
  tag: FontTag;
  keywords: string[];
  // Known font families that belong to this tag
  families?: string[];
}

const rules: TagRule[] = [
  {
    tag: 'Blackletter',
    keywords: ['fraktur', 'blackletter', 'textur', 'schwabacher', 'uncial'],
    families: ['Old English', 'Cloister Black'],
  },
  {
    tag: 'Mono',
    keywords: ['mono', 'code', 'console', 'terminal', 'courier', 'hack', 'fira code', 'source code'],
    families: ['Menlo', 'Monaco', 'Consolas', 'Inconsolata', 'JetBrains Mono', 'SF Mono', 'Cascadia Code', 'IBM Plex Mono', 'Roboto Mono', 'Noto Sans Mono', 'Ubuntu Mono', 'Fira Mono', 'Anonymous Pro', 'Droid Sans Mono'],
  },
  {
    tag: 'Script',
    keywords: ['script', 'cursive', 'signature', 'swash'],
    families: ['Zapfino', 'Edwardian Script', 'Palace Script', 'French Script', 'Segoe Script', 'Lucida Handwriting'],
  },
  {
    tag: 'Brush',
    keywords: ['brush', 'marker', 'ink', 'paint'],
  },
  {
    tag: 'Calligraphic',
    keywords: ['calligraph', 'chancery', 'italic'],
    families: ['Apple Chancery', 'Snell Roundhand', 'Zapf Chancery'],
  },
  {
    tag: 'Handwritten',
    keywords: ['hand', 'comic', 'crayon', 'sketch', 'doodle', 'casual', 'felt', 'chalk', 'pencil', 'scrawl', 'written'],
    families: ['Comic Sans', 'Comic Neue', 'Caveat', 'Patrick Hand', 'Indie Flower', 'Architects Daughter', 'Shadows Into Light', 'Kalam', 'Gloria Hallelujah', 'Permanent Marker', 'Chalkduster', 'Bradley Hand', 'Kristen ITC', 'Segoe Print'],
  },
  {
    tag: 'Pixel',
    keywords: ['pixel', 'bitmap', '8bit', '8-bit', 'retro', 'arcade'],
  },
  {
    tag: 'Stencil',
    keywords: ['stencil', 'cutout', 'army'],
  },
  {
    tag: 'Inline',
    keywords: ['inline', 'inlay', 'striped'],
  },
  {
    tag: 'Outline',
    keywords: ['outline', 'hollow', 'open'],
  },
  {
    tag: 'Slab',
    keywords: ['slab', 'egyptian', 'clarendon', 'memphis'],
    families: ['Rockwell', 'Courier New', 'Museo Slab', 'Roboto Slab', 'Zilla Slab', 'IBM Plex Serif Slab', 'Arvo', 'Crete Round'],
  },
  {
    tag: 'Grotesque',
    keywords: ['grotesk', 'grotesque', 'gothic', 'akzidenz', 'aktiv'],
    families: ['Helvetica', 'Arial', 'Univers', 'Franklin Gothic', 'News Gothic', 'Trade Gothic', 'Neue Haas', 'Nimbus Sans'],
  },
  {
    tag: 'Humanist',
    keywords: ['humanist', 'humanis'],
    families: ['Gill Sans', 'Frutiger', 'Myriad', 'Optima', 'Calibri', 'Lucida Grande', 'Lucida Sans', 'Segoe UI', 'Tahoma', 'Verdana', 'Trebuchet'],
  },
  {
    tag: 'Geometric',
    keywords: ['geometric', 'geo'],
    families: ['Futura', 'Avenir', 'Century Gothic', 'Montserrat', 'Poppins', 'Comfortaa', 'Quicksand', 'Josefin Sans', 'Nunito', 'Circular', 'Product Sans'],
  },
  {
    tag: 'Rounded',
    keywords: ['round', 'soft'],
    families: ['Nunito', 'Comfortaa', 'Varela Round'],
  },
  {
    tag: 'Condensed',
    keywords: ['condensed', 'compressed', 'narrow', 'compact', 'tight'],
  },
  {
    tag: 'Wide',
    keywords: ['wide', 'extended', 'expand', 'stretch'],
  },
  {
    tag: 'Display',
    keywords: ['display', 'poster', 'banner', 'headline', 'title', 'big', 'fat', 'ultra', 'black', 'heavy', 'impact', 'decorative', 'fancy', 'fun'],
    families: ['Impact', 'Cooper Black', 'Playfair Display', 'Lobster', 'Abril Fatface', 'Righteous', 'Passion One', 'Bungee'],
  },
  {
    tag: 'Decorative',
    keywords: ['ornament', 'woodcut', 'wood', 'vintage', 'antique', 'western', 'circus', 'tattoo', 'grunge', 'distress', 'stamp', 'engrav', 'art deco', 'nouveau'],
  },
  {
    tag: 'Sans',
    keywords: ['sans', 'grotesk', 'grotesque', 'gothic', 'helveti', 'arial'],
    families: [
      'Helvetica', 'Helvetica Neue', 'Arial', 'SF Pro', 'SF Pro Display', 'SF Pro Text',
      'Inter', 'Roboto', 'Open Sans', 'Lato', 'Poppins', 'Montserrat', 'Nunito',
      'Raleway', 'Ubuntu', 'Noto Sans', 'Source Sans', 'Work Sans', 'DM Sans',
      'Barlow', 'Manrope', 'Plus Jakarta Sans', 'Outfit', 'Figtree',
      'Segoe UI', 'Tahoma', 'Verdana', 'Trebuchet MS', 'Calibri', 'Candara',
      'Gill Sans', 'Futura', 'Avenir', 'Century Gothic', 'Frutiger', 'Myriad',
      'Franklin Gothic', 'Univers', 'Lucida Grande', 'Lucida Sans',
      'Geneva', 'Optima', 'Trade Gothic', 'News Gothic', 'Akzidenz-Grotesk',
    ],
  },
  {
    tag: 'Serif',
    keywords: ['serif', 'roman', 'antiqua', 'text'],
    families: [
      'Times', 'Times New Roman', 'Georgia', 'Garamond', 'Palatino',
      'Baskerville', 'Bodoni', 'Didot', 'Caslon', 'Cambria', 'Book Antiqua',
      'Constantia', 'Bookman', 'Century', 'Goudy', 'Minion', 'Sabon',
      'Bembo', 'Perpetua', 'Plantin', 'Utopia', 'Charter', 'Iowan Old Style',
      'New York', 'Cochin', 'Hoefler Text', 'Big Caslon', 'Superclarendon',
      'Noto Serif', 'Source Serif', 'IBM Plex Serif', 'Roboto Serif',
      'Playfair Display', 'Lora', 'Merriweather', 'PT Serif', 'Libre Baskerville',
      'Crimson', 'Cormorant', 'EB Garamond', 'Spectral', 'Bitter',
    ],
  },
];

export function classifyFont(family: string): FontTag[] {
  const tags: Set<FontTag> = new Set();
  const lower = family.toLowerCase();

  for (const rule of rules) {
    // Check keywords
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) {
        tags.add(rule.tag);
        break;
      }
    }
    // Check known families (partial match)
    if (rule.families) {
      for (const known of rule.families) {
        if (lower.includes(known.toLowerCase()) || known.toLowerCase().includes(lower)) {
          tags.add(rule.tag);
          break;
        }
      }
    }
  }

  // Sans and Serif are mutually exclusive — if both matched, resolve
  if (tags.has('Sans') && tags.has('Serif')) {
    // "Sans Serif" or "Sans" in name → Sans wins; otherwise Serif
    if (lower.includes('sans')) {
      tags.delete('Serif');
    } else {
      tags.delete('Sans');
    }
  }

  // Slab implies Serif if no Sans
  if (tags.has('Slab') && !tags.has('Sans')) {
    tags.add('Serif');
  }

  // Script/Handwritten/Brush/Calligraphic are not Sans or Serif
  const scriptLike: FontTag[] = ['Script', 'Handwritten', 'Brush', 'Calligraphic'];
  if (scriptLike.some(t => tags.has(t))) {
    tags.delete('Sans');
    tags.delete('Serif');
  }

  return Array.from(tags).sort();
}

// Build a group key from tags, e.g. "Sans > Grotesque > Condensed"
export function groupKey(tags: FontTag[]): string {
  if (tags.length === 0) return 'Uncategorized';
  return tags.join(' > ');
}

// Get all unique group keys for a set of classified fonts
export interface ClassifiedFont {
  family: string;
  tags: FontTag[];
  key: string;
}

export function classifyFonts(families: string[]): Map<string, ClassifiedFont[]> {
  const groups = new Map<string, ClassifiedFont[]>();

  for (const family of families) {
    const tags = classifyFont(family);
    const key = groupKey(tags);
    const entry: ClassifiedFont = { family, tags, key };

    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(entry);
  }

  // Sort groups: primary categories first, then subgroups, uncategorized last
  const sorted = new Map(
    [...groups.entries()].sort((a, b) => {
      if (a[0] === 'Uncategorized') return 1;
      if (b[0] === 'Uncategorized') return -1;
      return a[0].localeCompare(b[0]);
    })
  );

  return sorted;
}
