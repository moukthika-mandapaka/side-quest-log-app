export const COLORS = {
  // Backgrounds — parchment layers
  bg: '#F5ECD7',
  bgCard: '#FDF6E8',
  bgDeep: '#EDE0C4',

  // Rich earthy accents
  sienna:     '#C1623F',  // terracotta / mood
  siennaLight:'#F2C4A8',
  siennaPale: '#FDF0E8',

  moss:       '#5C7A4E',  // deep forest green / energy
  mossLight:  '#B8D4A8',
  mossPale:   '#EAF2E4',

  wheat:      '#C8922A',  // golden amber / productivity
  wheatLight: '#F5D98C',
  wheatPale:  '#FDF6DA',

  teal:       '#3D7A78',  // deep teal / focus
  tealLight:  '#9FD0CE',
  tealPale:   '#E0F2F1',

  rose:       '#B85C6E',  // dusty rose / accent
  roseLight:  '#E8B4BE',
  rosePale:   '#FAEAED',

  // Text
  inkDark:    '#2C1F0E',
  inkMid:     '#5C3D2E',
  inkLight:   '#9C7B65',
  inkFaint:   '#C4A882',

  // Borders
  border:     'rgba(92,61,46,0.15)',
  borderMid:  'rgba(92,61,46,0.25)',

  white:      '#FFFFFF',
  cream:      '#FAF7F0',
};

export const METRICS = {
  mood:         { label: 'Mood',         color: COLORS.sienna, light: COLORS.siennaLight, pale: COLORS.siennaPale },
  productivity: { label: 'Productivity', color: COLORS.wheat,  light: COLORS.wheatLight,  pale: COLORS.wheatPale  },
  focus:        { label: 'Focus',        color: COLORS.teal,   light: COLORS.tealLight,   pale: COLORS.tealPale   },
  energy:       { label: 'Energy',       color: COLORS.moss,   light: COLORS.mossLight,   pale: COLORS.mossPale   },
};

export const FONTS = {
  display:     'Lora_500Medium',
  displayBold: 'Lora_700Bold',
  displayItalic:'Lora_400Regular_Italic',
  body:        'Nunito_400Regular',
  bodyMedium:  'Nunito_600SemiBold',
  bodyBold:    'Nunito_700Bold',
};

export const RADIUS = {
  sm:  10,
  md:  16,
  lg:  22,
  xl:  32,
  full: 999,
};

export const SHADOW = {
  soft: {
    shadowColor: '#5C3D2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  card: {
    shadowColor: '#5C3D2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
};
