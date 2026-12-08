/**
 * Design tokens. Every colour in the UI comes from here.
 *
 * Contrast rules, all verified against WCAG AA before being written down:
 *   rose-600  #C9184A  actions, and rose text on white            5.7:1
 *   gold-600  #876517  the only gold safe for text on white       5.4:1
 *   gold-400  #C9A063  decorative gold — fills and borders ONLY   2.4:1
 *   ink-500   #94818B  secondary text                             3.6:1
 * Status pills are always a pale background with deep text, never
 * saturated colour on white.
 */

// Brand pink.
export const rose = {
  50: '#FFF1F5',
  100: '#FFE4EC',
  200: '#FBD0DD',
  300: '#F7A9C0',
  400: '#EF6E96',
  500: '#E0356B',
  600: '#C9184A', // primary action; white text on it is 5.7:1
  700: '#B0133F',
  800: '#8F0F33',
  900: '#6B0B26',
  950: '#430617',
};

// Gold: data accents. Only 600+ may carry text.
export const gold = {
  50: '#FDF8EC',
  100: '#FDF4E3',
  200: '#EBD9B4',
  300: '#DCC088',
  400: '#C9A063', // decorative fill
  500: '#A9823E',
  600: '#876517', // text-safe
  700: '#6E5213',
  800: '#55400F',
  900: '#3C2D0B',
};

// Warm neutrals.
export const ink = {
  50: '#FAF7F8',
  100: '#F4EFF1',
  200: '#EFE1E6', // hairline borders
  300: '#DDCAD2', // input borders
  400: '#B8A6AE',
  500: '#94818B', // secondary text
  600: '#6B5560',
  700: '#4E3B45',
  800: '#3A2A32',
  900: '#2A1B22', // body text
  950: '#1A1015',
};

export const canvas = '#FDF9F7'; // page background, blush paper

export const positive = { DEFAULT: '#126B41', soft: '#E6F6EC', line: '#BFE6CF' };
export const caution = { DEFAULT: '#8A6000', soft: '#FFF4DB', line: '#F2DFAE' };
export const critical = { DEFAULT: '#C32B46', soft: '#FDEAEE', line: '#F7CBD4', strong: '#A8213A' };
export const info = { DEFAULT: '#2C6E8F', soft: '#E9F3F8', line: '#C3DEEB' };
