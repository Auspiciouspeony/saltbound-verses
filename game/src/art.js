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
  captain: { body: '#c05a4e', dark: '#4a1e28', eye: '#ffd166', eyes: [104, 128, 92], shape: 'M116 44 C142 44 154 68 152 94 L176 196 L138 196 L120 138 L102 196 L56 196 L80 94 C78 68 90 44 116 44 Z M56 62 L116 14 L176 62 L154 74 C128 60 104 60 78 74 Z M150 92 L214 22 L228 36 L174 118 Z M80 116 H152 L156 134 H76 Z M92 92 a24 26 0 1 0 48 0 a24 26 0 1 0 -48 0' },
  choir: { body: '#5c4a8a', dark: '#2a2044', eye: '#e0aaff', shape: 'M116 8 C162 8 188 56 188 116 L202 190 H30 L44 116 C44 56 70 8 116 8 Z M82 92 a34 30 0 1 0 68 0 a34 30 0 1 0 -68 0 M70 150 H162 M78 168 H154' },
  pearl: { body: '#c9a7b8', dark: '#6b4258', eye: '#fff3b0', shape: 'M16 150 C10 70 70 22 116 22 C162 22 222 70 216 150 C170 122 62 122 16 150 Z M40 176 C80 148 152 148 192 176 L182 194 H50 Z M92 84 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0' },
  echo: { body: '#7ad0e8', dark: '#1c3a52', eye: '#ffffff', eyes: [104, 128, 80], shape: 'M116 14 C158 14 184 56 184 112 L196 178 H36 L48 112 C48 56 74 14 116 14 Z M116 44 a30 34 0 1 0 0.1 0 M84 150 C100 138 132 138 148 150 M70 122 C92 108 140 108 162 122' },
  spawn: { body: '#3a8a6b', dark: '#123528', eye: '#ffe066', eyes: [92, 140, 78], shape: 'M14 164 C52 108 84 66 140 58 L196 34 L184 74 C214 96 218 140 192 170 C140 198 52 196 14 164 Z M70 150 L92 122 L108 150 L128 120 L144 150 M46 96 C78 74 118 68 154 78' },
  warden: { body: '#8a6bc2', dark: '#2e1c4e', eye: '#ffd166', eyes: [104, 128, 88], shape: 'M116 38 C144 38 156 64 154 92 L178 196 L140 196 L120 136 L100 196 L54 196 L78 92 C76 64 88 38 116 38 Z M58 58 L116 8 L174 58 L150 70 C126 54 106 54 82 70 Z M92 92 a24 26 0 1 0 48 0 a24 26 0 1 0 -48 0 M116 118 V168' },
  bellboss: { body: '#a8842c', dark: '#4a380e', eye: '#ff5e3a', shape: 'M116 6 C176 6 206 70 206 140 L224 178 H8 L26 140 C26 70 56 6 116 6 Z M84 196 a32 18 0 0 0 64 0 Z M58 92 a14 20 0 1 0 28 0 a14 20 0 1 0 -28 0 M146 92 a14 20 0 1 0 28 0 a14 20 0 1 0 -28 0 M76 142 C96 158 136 158 156 142 L148 160 C128 172 104 172 84 160 Z' },
};

// Painted detail strokes per species: feathers, coat buttons, barnacles, runes.
const DETAILS = {
  gull: 'M60 150 C96 118 150 112 184 132 M74 166 C104 142 146 138 172 150 M150 30 L196 52 L158 66',
  husk: 'M70 60 a9 9 0 1 0 .1 0 M150 52 a7 7 0 1 0 .1 0 M116 128 a11 11 0 1 0 .1 0 M84 150 a6 6 0 1 0 .1 0',
  eel: 'M40 150 C76 116 66 84 104 66 M150 96 C168 112 160 136 134 144 M176 40 L196 18 L196 52',
  sailor: 'M92 110 H140 M96 140 H136 M116 96 V188 M86 34 L116 12 L146 34',
  spider: 'M92 58 C104 46 128 46 140 58 M92 118 C104 108 128 108 140 118',
  ghoul: 'M84 44 C100 34 132 34 148 44 M92 132 H140 M100 150 H132',
  cultist: 'M116 34 V78 M92 150 C106 140 126 140 140 150 M84 172 H148',
  kelp: 'M70 170 C84 150 70 128 84 108 M150 176 C140 152 156 132 146 110 M104 60 a8 8 0 1 0 .1 0',
  captain: 'M104 118 h8 M104 140 h8 M104 162 h8 M84 100 L148 100 M62 62 L116 22 L170 62 M196 44 L214 26',
  choir: 'M76 128 H156 M84 150 H148 M96 170 H136 M116 30 V60',
  pearl: 'M52 128 C84 104 148 104 180 128 M76 96 C96 80 136 80 156 96',
  echo: 'M62 96 C88 82 144 82 170 96 M74 168 C98 156 134 156 158 168',
  spawn: 'M40 132 C76 112 128 108 172 124 M60 170 C96 156 140 156 176 168',
  warden: 'M84 146 H148 M92 168 H140 M116 20 V44',
  bellboss: 'M44 118 C80 98 152 98 188 118 M60 148 C92 132 140 132 172 148 M116 20 V48',
};

export function creatureArt(art, size = 190) {
  const c = CREATURES[art] ?? CREATURES.ghoul;
  const id = `g-${art}-${size}`;
  const eyes = c.eyes ?? [96, 136, 86];
  return `<svg class="creature" width="${size}" height="${Math.round(size * 0.86)}" viewBox="0 0 232 200" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.body}"/><stop offset=".55" stop-color="${c.body}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <radialGradient id="${id}-halo" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="${c.eye}" stop-opacity=".28"/><stop offset="1" stop-color="${c.eye}" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="116" cy="100" r="104" fill="url(#${id}-halo)"/>
    <ellipse cx="116" cy="190" rx="92" ry="11" fill="rgba(0,0,0,.5)"/>
    <ellipse cx="116" cy="188" rx="70" ry="7" fill="rgba(120,210,240,.20)"/>
    <path d="${c.shape}" fill="url(#${id})" stroke="rgba(255,240,210,.5)" stroke-width="3.5" stroke-linejoin="round" fill-rule="evenodd"/>
    <path d="${DETAILS[art] ?? ''}" fill="none" stroke="rgba(8,10,20,.55)" stroke-width="5" stroke-linecap="round"/>
    <path d="${DETAILS[art] ?? ''}" fill="none" stroke="${c.eye}" stroke-width="2" stroke-linecap="round" opacity=".65"/>
    <circle cx="${eyes[0]}" cy="${eyes[2]}" r="10" fill="${c.eye}" opacity=".35"/>
    <circle cx="${eyes[1]}" cy="${eyes[2]}" r="10" fill="${c.eye}" opacity=".35"/>
    <circle cx="${eyes[0]}" cy="${eyes[2]}" r="6.5" fill="${c.eye}"><animate attributeName="opacity" values="1;.55;1" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="${eyes[1]}" cy="${eyes[2]}" r="6.5" fill="${c.eye}"><animate attributeName="opacity" values="1;.55;1" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="${eyes[0]}" cy="${eyes[2]}" r="2.4" fill="#fff8e6"/>
    <circle cx="${eyes[1]}" cy="${eyes[2]}" r="2.4" fill="#fff8e6"/>
  </svg>`;
}

export function heroArt(hero, size = 170) {
  const cloak = hero.id === 'ondine' ? '#1a7a70' : hero.id === 'cask' ? '#5c4390' : '#9a5c26';
  const deep = hero.id === 'ondine' ? '#0a2e30' : hero.id === 'cask' ? '#221640' : '#3a2210';
  const trim = hero.color;
  return `<svg class="creature hero-art" width="${size}" height="${Math.round(size * 1.08)}" viewBox="0 0 200 216" aria-hidden="true">
    <defs><linearGradient id="hero-${hero.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${cloak}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient>
    <radialGradient id="hero-glow-${hero.id}" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="${trim}" stop-opacity=".55"/><stop offset="1" stop-color="${trim}" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="100" cy="104" r="98" fill="url(#hero-glow-${hero.id})"/>
    <ellipse cx="100" cy="206" rx="70" ry="9" fill="rgba(0,0,0,.5)"/>
    <ellipse cx="100" cy="204" rx="52" ry="6" fill="rgba(255,200,110,.25)"/>
    <path d="M100 12 C138 12 154 52 150 98 L166 200 H34 L50 98 C46 52 62 12 100 12 Z" fill="url(#hero-${hero.id})" stroke="rgba(255,240,210,.55)" stroke-width="3.5"/>
    <path d="M74 96 L100 196 L126 96 C114 86 86 86 74 96 Z" fill="${trim}" opacity=".28"/>
    <path d="M70 60 a30 34 0 1 0 60 0 a30 34 0 1 0 -60 0" fill="#e8b98d"/>
    <path d="M70 58 a30 34 0 0 1 60 0 C118 40 82 40 70 58 Z" fill="#3a2415"/>
    <path d="M70 60 a30 34 0 0 1 60 0" fill="none" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="89" cy="62" r="5" fill="${trim}"><animate attributeName="opacity" values="1;.5;1" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="111" cy="62" r="5" fill="${trim}"><animate attributeName="opacity" values="1;.5;1" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="89" cy="62" r="1.8" fill="#fff8e6"/><circle cx="111" cy="62" r="1.8" fill="#fff8e6"/>
    <path d="M50 126 C76 108 124 108 150 126 L146 148 C120 132 80 132 54 148 Z" fill="${trim}"/>
    <path d="M58 168 H142" stroke="${trim}" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    <circle cx="164" cy="112" r="34" fill="url(#hero-glow-${hero.id})"/>
    <g transform="translate(134,62) scale(.82)"><path d="${GLYPHS[hero.glyph]}" fill="${trim}" stroke="rgba(0,0,0,.4)" stroke-width="3"/></g>
    <path d="M150 96 L140 150" stroke="${trim}" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

// The flooded lighthouse behind every screen: a great moon, the tower with
// its sweeping beam, rim-lit arches, hanging lanterns and layered sea.
export function backdrop(floor = 0) {
  const hue = 214 - floor * 2;
  let motes = '';
  for (let i = 0; i < 34; i++) {
    const x = (i * 173) % 1280;
    const y = (i * 97) % 600;
    motes += `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" fill="rgba(200,232,255,${0.14 + (i % 4) * 0.06})"><animate attributeName="cy" values="${y};${y - 30};${y}" dur="${6 + (i % 5)}s" repeatCount="indefinite"/></circle>`;
  }
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = (i * 211 + 40) % 1280;
    const y = (i * 67) % 330;
    stars += `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 2.2 : 1.2}" fill="rgba(230,242,255,${0.35 + (i % 4) * 0.14})"/>`;
  }
  const lanterns = [150, 400, 640, 880, 1130].map((x, i) => `
    <line x1="${x}" y1="0" x2="${x}" y2="${86 + (i % 3) * 34}" stroke="rgba(200,215,240,.35)" stroke-width="2"/>
    <circle cx="${x}" cy="${104 + (i % 3) * 34}" r="30" fill="rgba(255,190,90,.20)"/>
    <circle cx="${x}" cy="${104 + (i % 3) * 34}" r="9" fill="#ffd98a"/>
    <circle cx="${x}" cy="${104 + (i % 3) * 34}" r="4" fill="#fff6dc"/>`).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 58% 20%)"/><stop offset=".45" stop-color="hsl(${hue + 16} 62% 14%)"/><stop offset=".78" stop-color="hsl(${hue + 24} 66% 10%)"/><stop offset="1" stop-color="#04101e"/>
      </linearGradient>
      <radialGradient id="lamp" cx=".5" cy=".16" r=".8">
        <stop offset="0" stop-color="rgba(255,198,100,.42)"/><stop offset=".5" stop-color="rgba(255,175,75,.12)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
      <radialGradient id="moon-halo" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="rgba(220,238,255,.5)"/><stop offset="1" stop-color="rgba(220,238,255,0)"/>
      </radialGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="rgba(255,220,150,.34)"/><stop offset="1" stop-color="rgba(255,220,150,0)"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#sea)"/>
    ${stars}
    <circle cx="1086" cy="118" r="150" fill="url(#moon-halo)"/>
    <circle cx="1086" cy="118" r="56" fill="#eaf3ff"/>
    <circle cx="1064" cy="100" r="11" fill="rgba(160,185,215,.5)"/>
    <circle cx="1104" cy="136" r="8" fill="rgba(160,185,215,.45)"/>
    <circle cx="1096" cy="92" r="6" fill="rgba(160,185,215,.4)"/>
    <g opacity=".9">
      <polygon points="640,150 1280,60 1280,300" fill="url(#beam)"><animate attributeName="opacity" values=".55;.95;.55" dur="7s" repeatCount="indefinite"/></polygon>
      <polygon points="640,150 0,330 0,90" fill="url(#beam)" transform="rotate(180 640 150)"><animate attributeName="opacity" values=".95;.5;.95" dur="7s" repeatCount="indefinite"/></polygon>
      <path d="M604 800 L622 210 H658 L676 800 Z" fill="rgba(6,12,26,.72)"/>
      <path d="M618 330 H662 L664 392 H616 Z M614 500 H666 L668 566 H612 Z" fill="rgba(255,190,90,.20)"/>
      <rect x="614" y="158" width="52" height="54" rx="8" fill="rgba(10,18,36,.9)" stroke="rgba(255,205,120,.8)" stroke-width="3"/>
      <circle cx="640" cy="185" r="17" fill="#ffe2a0"/>
      <circle cx="640" cy="185" r="34" fill="rgba(255,205,120,.35)"/>
      <path d="M606 160 L640 116 L674 160 Z" fill="rgba(6,12,26,.9)" stroke="rgba(255,205,120,.55)" stroke-width="3"/>
    </g>
    <rect width="1280" height="800" fill="url(#lamp)"/>
    <g fill="none" stroke="rgba(150,195,240,.30)" stroke-width="30">
      <path d="M90 800 V300 A150 190 0 0 1 390 300 V800"/>
      <path d="M490 800 V240 A150 200 0 0 1 790 240 V800"/>
      <path d="M890 800 V300 A150 190 0 0 1 1190 300 V800"/>
    </g>
    <g fill="none" stroke="rgba(255,214,150,.34)" stroke-width="4">
      <path d="M90 800 V300 A150 190 0 0 1 390 300 V800"/>
      <path d="M490 800 V240 A150 200 0 0 1 790 240 V800"/>
      <path d="M890 800 V300 A150 190 0 0 1 1190 300 V800"/>
    </g>
    ${lanterns}
    <g fill="rgba(10,60,86,.55)">
      <path d="M0 668 C170 640 330 692 500 668 C670 644 830 692 1000 668 C1120 652 1210 676 1280 662 V800 H0 Z"/>
    </g>
    <g stroke="rgba(150,225,245,.5)" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M0 668 C170 640 330 692 500 668 C670 644 830 692 1000 668 C1120 652 1210 676 1280 662"/>
      <path d="M0 716 C190 692 350 736 530 714 C710 692 870 736 1050 714 C1150 702 1230 720 1280 712" opacity=".7"/>
      <path d="M0 762 C210 740 380 778 560 758 C740 738 900 778 1080 758 C1170 748 1240 762 1280 756" opacity=".45"/>
    </g>
    <g stroke="rgba(255,220,160,.35)" stroke-width="5" stroke-linecap="round">
      <path d="M600 700 h80 M576 734 h128 M606 768 h68"/>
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
