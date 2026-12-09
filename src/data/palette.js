// Synergy · La place des échanges — 12-ink manufacturing palette & camera/light constants (DESIGN_SPEC.md §1–2)

export const INK = Object.freeze({
  encre:   '#292631', // Titres, traits de coupe et caractères des fiches
  acier:   '#667799', // Toit du panneau, veste et repères Synergy
  ardoise: '#9297A1', // Zinc imprimé, ardoises secondaires
  brume:   '#CAD5E3', // Papier bleuté, plans lointains et remplissage froid
  ivoire:  '#F2EADC', // Bristol des billets, tranches éclairées
  sable:   '#DFD1B9', // Pavé clair et fond de place
  chanvre: '#AF9276', // Pavé sombre, liège et bois imprimé
  lie:     '#594453', // Ombres prune-brun, sous-faces
  sauge:   '#869780', // Haies en papier et cachet terminé
  tuile:   '#AD6554', // Auvent, fleurs et contrepoint du bleu
  miel:    '#D6A75F', // Lanterne, rosettes et carnet du personnage
  pin:     '#4F6862', // Fonds des feuillages et contreformes
});

export const WORLD = Object.freeze({
  seed: 1305,
  heroHeight: 3.6,
  bounds: { x0: -76, x1: 76, z0: -80, z1: 58 },
  walkArea: { x0: -14, x1: 14, z0: -7, z1: 9 },
  camBox: { x0: -3, x1: 3, z0: -2, z1: 2 },
  heroStart: { x: -2, z: 5, yaw: Math.PI }, // faces north (-z)
  boardPos: { x: 0, z: -7 },
  readPoint: { x: 0, z: -4.8 },
  promptOpenDist: 4.8,
  promptCloseDist: 5.6,
});

// Light: fixed early-spring daylight, key 52° left of camera axis, 46° elevation, Lie-tinted soft shadows
const az = (52 * Math.PI) / 180;
const el = (46 * Math.PI) / 180;
export const LIGHT_CFG = Object.freeze({
  keyDir: [-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)],
  key: '#FFF1DE',
  keyIntensity: 3.0,
  fill: INK.brume,
  fillIntensity: 0.78,
  fillDir: [0.35, 0.45, 1.0],
  sky: '#EFE9DE',
  ground: INK.chanvre,
  skyIntensity: 0.42,
  leak: INK.lie,
  softness: 0.25,
  maxPenumbra: 1.3,
  shadowExtent: 46,
  mapSize: 4096,
});

// Lens: fov 26, pitch 48, dist 58, focus centered on hero-board corridor
export const VIEW_CFG = Object.freeze({
  fov: 26,
  pitch: 48,
  dist: 58,
  yaw: 0,
  target: [0, 1.8, -1],
  follow: [0, -2.2],
  closer: 1.28,
});

export const LENS_CFG = Object.freeze({
  haze: INK.brume,
  hazeStart: 44,
  hazeEnd: 96,
  hazeAmount: 0.18,
  focusBand: 0.40,
  ramp: 0.28,
  maxBlur: 15,
  tint: [1.0, 0.995, 0.99],
  saturation: 0.97,
  greenDesat: 0.14,
  exposure: 0.88,
  contrast: 1.12,
  vignette: 0.03,
  vignetteColor: INK.lie,
  shadowTint: INK.lie,
});
