export const palette = {
  background: '#F6F2EA',
  paper: '#FFFDF8',
  sand: '#F1E7D8',
  line: '#E5D7C4',
  ink: '#172033',
  muted: '#5F6B7A',
  teal: '#146C63',
  tealSoft: '#DCEFEA',
  orange: '#C96B1B',
  orangeSoft: '#FCE6C9',
  coral: '#E46A3C',
  roseSoft: '#F9E0D8',
  blue: '#2D6CDF',
  blueSoft: '#DCE9FF',
  green: '#2F855A',
  greenSoft: '#DDF4E4',
  plum: '#7C4DFF',
  plumSoft: '#EDE6FF',
  tab: '#9A876D',
  white: '#FFFFFF',
};

const tintColorLight = palette.teal;

export default {
  light: {
    text: palette.ink,
    background: palette.background,
    tint: tintColorLight,
    tabIconDefault: palette.tab,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: palette.ink,
    background: palette.background,
    tint: tintColorLight,
    tabIconDefault: palette.tab,
    tabIconSelected: tintColorLight,
  },
};
