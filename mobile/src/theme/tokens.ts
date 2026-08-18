export const colors = {
  bg: '#131210',
  surface: '#1c1a16',
  surfaceAlt: '#242019',
  ink: '#f1ede2',
  inkSoft: '#a39b8b',
  accent: '#ffc94d',
  accentInk: '#241900',
  teal: '#57c9b6',
  rule: '#34302a',
  danger: '#e2604f',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
};

export const layout = {
  tabBarHeight: 44,
  // tabBarHeight + floating bottom margin + a little breathing room, so
  // scrollable screens don't render content underneath the floating tab bar.
  tabBarClearance: 92,
};

export const type = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 21, fontWeight: '700' as const },
  h3: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
};
