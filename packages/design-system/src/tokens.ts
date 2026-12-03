const type = { display: 38, displayCompact: 32, heading: 25, section: 22, title: 18, metric: 28, body: 15, caption: 12, eyebrow: 11 } as const;
const weight = { light: '300', regular: '400', medium: '500' } as const;

export const tokens = {
  color: { canvas: '#F2F2F5', paper: '#FFFFFF', ink: '#28282E', muted: '#64646E', silver: '#D9D9E2', aura: '#C2B7D2', selected: '#E8E7EF', glass: '#FFFFFFD9', sage: '#8D9A86', danger: '#98525B' },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, huge: 48 },
  radius: { sm: 12, md: 18, lg: 24, pill: 999 },
  type,
  weight,
  typography: {
    display: { fontSize: type.display, lineHeight: 47, fontWeight: weight.light, letterSpacing: -1.35 },
    displayCompact: { fontSize: type.displayCompact, lineHeight: 40, fontWeight: weight.light, letterSpacing: -1 },
    heading: { fontSize: type.heading, lineHeight: 33, fontWeight: weight.light, letterSpacing: -0.5 },
    section: { fontSize: type.section, lineHeight: 28, fontWeight: weight.light, letterSpacing: -0.55 },
    title: { fontSize: type.title, lineHeight: 25, fontWeight: weight.light },
    metric: { fontSize: type.metric, lineHeight: 35, fontWeight: weight.light },
    body: { fontSize: type.body, lineHeight: 21, fontWeight: weight.regular },
    caption: { fontSize: type.caption, lineHeight: 17, fontWeight: weight.regular },
    eyebrow: { fontSize: type.eyebrow, lineHeight: 16, fontWeight: weight.medium, letterSpacing: 1.55 },
  },
  shadow: { shadowColor: '#393947', shadowOpacity: 0.09, shadowOffset: { width: 0, height: 5 }, shadowRadius: 14, elevation: 2 },
  glass: { shell: ['#FFFFFFD9', '#F4F2F985', '#DBDCE769', '#FFFFFFD9'] as const, glaze: ['#FFFFFFDE', '#FFFFFF12', '#FFFFFF00'] as const, shade: ['#FFFFFF00', '#B3B1C322'] as const, specular: ['#FFFFFF00','#FFFFFF99','#FFFFFF00'] as const, rim: '#FFFFFFE6', depth: '#E7E5EE', blush: '#E8DDE3', mist: '#D6DFE4', blur: 30, shadow: { shadowColor: '#555368', shadowOpacity: 0.17, shadowOffset: { width: 0, height: 6 }, shadowRadius: 13, elevation: 4 } },
  fit: { reference: '#656575', candidate: '#766789', candidateShade: '#ACA0BC', guide: '#534861' },
  motion: { press: 150, transition: 350, data: 650, ambient: 2400 },
} as const;
