// All art is hand-drawn SVG generated here: card glyphs, creature portraits,
// the three wardens and the flooded-lighthouse backdrop. No image files, no network.

const GLYPHS = {
  blade: 'M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z',
  shield: 'M50 6 L86 18 V48 C86 74 68 88 50 96 C32 88 14 74 14 48 V18 Z',
  lantern: 'M34 24 H66 L72 82 H28 Z M40 34 H60 L63 72 H37 Z M42 24 C42 8 58 8 58 24 L52 24 C52 14 48 14 48 24 Z M50 42 C56 50 56 58 50 66 C44 58 44 50 50 42 Z',
  flame: 'M50 6 C62 26 76 36 76 58 A26 26 0 1 1 24 58 C24 40 38 30 44 16 C48 26 54 30 58 30 C56 20 52 12 50 6 Z',
  wave: 'M6 62 C22 38 38 86 54 62 C68 42 80 44 94 58 L94 78 C78 62 66 96 50 76 C34 56 20 84 6 74 Z M20 30 C34 14 50 40 66 26 C76 17 86 20 94 28 L94 42 C78 28 64 52 48 38 C34 26 22 44 8 38 Z',
  bell: 'M50 10 C66 10 74 26 74 48 L82 72 H18 L26 48 C26 26 34 10 50 10 Z M42 82 A8 8 0 0 0 58 82 Z',
  hook: 'M62 8 V58 A20 20 0 1 1 22 58 L34 58 A8 8 0 1 0 50 58 V20 H76 V8 Z',
  feather: 'M78 8 C44 14 22 44 16 84 L30 78 C34 52 52 32 78 22 C66 48 44 66 24 72 L28 84 C58 76 84 48 88 12 Z',
  hammer: 'M22 30 L58 14 L70 38 L44 50 L78 84 L64 96 L32 58 L18 48 Z',
  verse: 'M50 22 C38 12 22 10 10 14 V84 C22 80 38 82 50 92 C62 82 78 80 90 84 V14 C78 10 62 12 50 22 Z M50 32 C40 24 28 22 18 25 V74 C28 71 40 73 50 80 C60 73 72 71 82 74 V25 C72 22 60 24 50 32 Z',
  eye: 'M6 50 C24 22 76 22 94 50 C76 78 24 78 6 50 Z M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z',
  anchor: 'M46 8 H54 V66 C66 62 76 52 78 40 L88 48 C84 72 68 88 50 88 C32 88 16 72 12 48 L22 40 C24 52 34 62 46 66 Z M34 18 H66 V26 H34 Z',
  storm: 'M56 4 L22 54 H44 L36 96 L78 40 H54 Z',
  flask: 'M42 8 H58 V34 L76 66 A18 18 0 0 1 60 92 H40 A18 18 0 0 1 24 66 L42 34 Z M34 62 H66 L72 74 H28 Z',
  leaf: 'M84 12 C44 16 18 44 16 86 C58 82 84 52 84 12 Z M24 78 C36 54 54 36 76 24',
  gem: 'M28 12 H72 L92 38 L50 92 L8 38 Z M24 24 L38 38 L50 78 L62 38 L76 24 L66 24 L58 33 L42 33 L34 24 Z',
  compass: 'M50 6 A44 44 0 1 0 50 94 A44 44 0 1 0 50 6 Z M64 36 L54 54 L36 64 L46 46 Z',
};

export function glyph(name, size = 44, color = 'currentColor') {
  const path = GLYPHS[name] ?? GLYPHS.verse;
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="${color}" fill-rule="evenodd"/></svg>`;
}

// Creature portraits: layered silhouettes, glowing eyes, per-species shapes.
const CREATURES = {
  gull: { body: '#dfe9f2', dark: '#5b7186', eye: '#c2504d', eyes: [128, 152, 74], shape: 'M28 168 C14 104 58 52 118 46 L150 30 L138 58 L214 44 L162 84 C198 104 206 150 182 176 C140 198 60 196 28 168 Z M52 138 C84 96 148 88 186 116 C146 108 92 116 52 138 Z M70 168 L46 196 L96 182 Z' },
  husk: { body: '#8a7a5c', dark: '#4c4130', eye: '#ff9e5e', shape: 'M30 176 C18 96 62 34 124 30 C186 34 214 100 202 176 L172 156 L150 182 L124 158 L96 184 L70 158 L46 182 Z M64 96 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M132 84 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0' },
  eel: { body: '#3f8f7a', dark: '#173f36', eye: '#ffe98a', shape: 'M14 168 C60 120 44 76 96 58 C150 40 196 74 188 118 C182 150 140 158 116 138 C146 128 150 96 124 84 C92 70 66 104 84 140 C96 166 60 190 14 168 Z M168 52 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0' },
  sailor: { body: '#6b7f96', dark: '#2c3a4a', eye: '#9be7ff', shape: 'M84 188 L92 96 L64 60 L86 30 H146 L168 60 L140 96 L150 188 L124 188 L116 126 L108 188 Z M74 34 L116 6 L158 34 L146 44 H86 Z' },
  spider: { body: '#7a5c8f', dark: '#38284a', eye: '#ff6b9d', shape: 'M116 58 a46 46 0 1 0 0.1 0 M116 118 a34 34 0 1 0 0.1 0 M72 84 L18 44 M72 112 L10 104 M76 140 L24 178 M160 84 L214 44 M160 112 L222 104 M156 140 L208 178' },
  ghoul: { body: '#9aa78e', dark: '#46523e', eye: '#c6ff7a', shape: 'M116 16 C160 16 182 58 182 108 L196 168 H36 L50 108 C50 58 72 16 116 16 Z M92 168 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M66 96 a10 14 0 1 0 20 0 a10 14 0 1 0 -20 0 M146 96 a10 14 0 1 0 20 0 a10 14 0 1 0 -20 0' },
  cultist: { body: '#4a5f8a', dark: '#1e2a44', eye: '#7ae0ff', shape: 'M116 10 C156 30 176 74 172 128 L186 190 H46 L60 128 C56 74 76 30 116 10 Z M84 84 a32 36 0 1 0 64 0 a32 36 0 1 0 -64 0' },
  kelp: { body: '#4d7a4a', dark: '#223d24', eye: '#ffe066', shape: 'M40 192 C30 130 66 118 52 66 C44 34 74 14 92 40 C104 58 84 76 96 104 C106 128 132 112 128 76 C125 44 158 30 170 58 C180 82 152 100 166 132 C178 160 196 168 194 192 Z' },
  captain: { body: '#9a5050', dark: '#40202a', eye: '#ffd166', eyes: [104, 128, 92], shape: 'M116 44 C140 44 152 66 150 92 L168 196 L132 196 L118 140 L104 196 L64 196 L82 92 C80 66 92 44 116 44 Z M62 60 L116 18 L170 60 L152 70 C128 58 104 58 80 70 Z M148 96 L208 30 L222 42 L172 118 Z M84 118 H150 L154 134 H80 Z M92 92 a24 26 0 1 0 48 0 a24 26 0 1 0 -48 0' },
  choir: { body: '#5c4a8a', dark: '#2a2044', eye: '#e0aaff', shape: 'M116 8 C162 8 188 56 188 116 L202 190 H30 L44 116 C44 56 70 8 116 8 Z M82 92 a34 30 0 1 0 68 0 a34 30 0 1 0 -68 0 M70 150 H162 M78 168 H154' },
  pearl: { body: '#c9a7b8', dark: '#6b4258', eye: '#fff3b0', shape: 'M16 150 C10 70 70 22 116 22 C162 22 222 70 216 150 C170 122 62 122 16 150 Z M40 176 C80 148 152 148 192 176 L182 194 H50 Z M92 84 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0' },
  bellboss: { body: '#a8842c', dark: '#4a380e', eye: '#ff5e3a', shape: 'M116 6 C176 6 206 70 206 140 L224 178 H8 L26 140 C26 70 56 6 116 6 Z M84 196 a32 18 0 0 0 64 0 Z M58 92 a14 20 0 1 0 28 0 a14 20 0 1 0 -28 0 M146 92 a14 20 0 1 0 28 0 a14 20 0 1 0 -28 0 M76 142 C96 158 136 158 156 142 L148 160 C128 172 104 172 84 160 Z' },
};

export function creatureArt(art, size = 190) {
  const c = CREATURES[art] ?? CREATURES.ghoul;
  const id = `g-${art}-${size}`;
  return `<svg class="creature" width="${size}" height="${Math.round(size * 0.86)}" viewBox="0 0 232 200" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.body}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient></defs>
    <ellipse cx="116" cy="190" rx="86" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="${c.shape}" fill="url(#${id})" stroke="rgba(0,0,0,.55)" stroke-width="3" stroke-linejoin="round" fill-rule="evenodd"/>
    <circle cx="${(c.eyes ?? [96, 136, 86])[0]}" cy="${(c.eyes ?? [96, 136, 86])[2]}" r="6" fill="${c.eye}"><animate attributeName="opacity" values="1;.55;1" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="${(c.eyes ?? [96, 136, 86])[1]}" cy="${(c.eyes ?? [96, 136, 86])[2]}" r="6" fill="${c.eye}"><animate attributeName="opacity" values="1;.55;1" dur="2.6s" repeatCount="indefinite"/></circle>
  </svg>`;
}

export function heroArt(hero, size = 170) {
  const cloak = hero.id === 'ondine' ? '#14524e' : hero.id === 'cask' ? '#3d2c5c' : '#5c3a1e';
  const trim = hero.color;
  return `<svg class="creature hero-art" width="${size}" height="${Math.round(size * 1.08)}" viewBox="0 0 200 216" aria-hidden="true">
    <defs><linearGradient id="hero-${hero.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${cloak}"/><stop offset="1" stop-color="#10131f"/>
    </linearGradient></defs>
    <ellipse cx="100" cy="206" rx="66" ry="9" fill="rgba(0,0,0,.5)"/>
    <path d="M100 14 C136 14 152 52 148 96 L164 198 H36 L52 96 C48 52 64 14 100 14 Z" fill="url(#hero-${hero.id})" stroke="rgba(0,0,0,.6)" stroke-width="3"/>
    <path d="M72 62 a28 32 0 1 0 56 0 a28 32 0 1 0 -56 0" fill="#0b0e18"/>
    <circle cx="90" cy="62" r="4.5" fill="${trim}"><animate attributeName="opacity" values="1;.5;1" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="110" cy="62" r="4.5" fill="${trim}"><animate attributeName="opacity" values="1;.5;1" dur="3s" repeatCount="indefinite"/></circle>
    <path d="M52 128 C76 112 124 112 148 128 L144 146 C120 132 80 132 56 146 Z" fill="${trim}" opacity=".85"/>
    <g transform="translate(138,86) scale(.62)"><path d="${GLYPHS[hero.glyph]}" fill="${trim}"/></g>
    <circle cx="169" cy="118" r="26" fill="${trim}" opacity=".18"/>
  </svg>`;
}

// The flooded lighthouse interior behind every screen: arches, rising water, drifting motes.
export function backdrop(floor = 0) {
  const hue = 222 - floor * 2;
  let motes = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 620;
    motes += `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="rgba(190,225,255,${0.12 + (i % 4) * 0.05})"><animate attributeName="cy" values="${y};${y - 26};${y}" dur="${6 + (i % 5)}s" repeatCount="indefinite"/></circle>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 46% 13%)"/><stop offset=".62" stop-color="hsl(${hue + 14} 52% 9%)"/><stop offset="1" stop-color="#05070f"/>
      </linearGradient>
      <radialGradient id="lamp" cx=".5" cy=".18" r=".75">
        <stop offset="0" stop-color="rgba(255,190,90,.34)"/><stop offset=".55" stop-color="rgba(255,170,70,.08)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#sea)"/>
    <rect width="1280" height="800" fill="url(#lamp)"/>
    <g fill="none" stroke="rgba(140,175,220,.16)" stroke-width="26">
      <path d="M90 800 V300 A150 190 0 0 1 390 300 V800"/>
      <path d="M490 800 V240 A150 200 0 0 1 790 240 V800"/>
      <path d="M890 800 V300 A150 190 0 0 1 1190 300 V800"/>
    </g>
    <g stroke="rgba(120,200,230,.2)" stroke-width="3" fill="none">
      <path d="M0 700 C160 676 320 724 480 700 C640 676 800 724 960 700 C1080 682 1180 712 1280 696"/>
      <path d="M0 742 C180 720 340 762 520 742 C700 722 860 762 1040 742 C1140 730 1220 750 1280 740"/>
    </g>
    ${motes}
  </svg>`;
}

export const NODE_GLYPHS = {
  battle: 'blade', elite: 'storm', boss: 'bell', event: 'eye',
  rest: 'flame', shop: 'gem', treasure: 'compass',
};
export const NODE_LABELS = {
  battle: 'Battle', elite: 'ELITE', boss: 'THE BELL', event: 'Strange Room',
  rest: 'Rest Site', shop: 'Merchant', treasure: 'Treasure',
};
