/** 每株菌的 Apple 风格配色方案（按 STRAINS 顺序索引） */
export interface StrainTheme {
  /** 主强调色：菌落、链接、进度条等 */
  accent: string;
  /** 辅助色：部分菌落与渐变细节 */
  secondary: string;
  /** 首页卡片背景 */
  cardBg: string;
  /** 档案页主视觉区背景 */
  visualBg: string;
  /** 光斑颜色 A */
  glowA: string;
  /** 光斑颜色 B */
  glowB: string;
}

const THEMES: StrainTheme[] = [
  {
    accent: '#0071E3',
    secondary: '#7B61FF',
    cardBg: 'linear-gradient(155deg,#E9F3FF 0%,#F8FBFF 52%,#E7F1FF 100%)',
    visualBg: 'linear-gradient(140deg,#D5E8FF 0%,#F5FAFF 46%,#E4E1FF 100%)',
    glowA: '#7CC0FF',
    glowB: '#C3B8FF',
  },
  {
    accent: '#0096C7',
    secondary: '#5AC8FA',
    cardBg: 'linear-gradient(155deg,#E7F5FA 0%,#F7FCFD 52%,#E6F3F8 100%)',
    visualBg: 'linear-gradient(140deg,#D1EDF6 0%,#F5FCFF 46%,#DDF4EA 100%)',
    glowA: '#7FD8E8',
    glowB: '#9FE8CF',
  },
  {
    accent: '#248A3D',
    secondary: '#30D158',
    cardBg: 'linear-gradient(155deg,#EAF7EA 0%,#F8FCF8 52%,#E9F5E8 100%)',
    visualBg: 'linear-gradient(140deg,#D5F1D8 0%,#F7FCF7 46%,#E3F4E0 100%)',
    glowA: '#8FE0A0',
    glowB: '#CDEBAF',
  },
  {
    accent: '#C77700',
    secondary: '#FFB340',
    cardBg: 'linear-gradient(155deg,#FFF3E1 0%,#FFFBF4 52%,#FDEFD9 100%)',
    visualBg: 'linear-gradient(140deg,#FFE5C0 0%,#FFFBF3 46%,#FFE9D6 100%)',
    glowA: '#FFC97A',
    glowB: '#FFB08F',
  },
  {
    accent: '#D6336C',
    secondary: '#FF6482',
    cardBg: 'linear-gradient(155deg,#FFEDF2 0%,#FFF8FA 52%,#FFEAF0 100%)',
    visualBg: 'linear-gradient(140deg,#FFD5E1 0%,#FFF8FA 46%,#FFE2E8 100%)',
    glowA: '#FF9FB6',
    glowB: '#FFB7C8',
  },
  {
    accent: '#5856D6',
    secondary: '#7D7AFF',
    cardBg: 'linear-gradient(155deg,#ECEFFF 0%,#F8F9FF 52%,#EBEDFF 100%)',
    visualBg: 'linear-gradient(140deg,#DBDEFF 0%,#F8F8FF 46%,#E7E4FF 100%)',
    glowA: '#A7A4FF',
    glowB: '#C9C0FF',
  },
  {
    accent: '#0A84C7',
    secondary: '#64D2FF',
    cardBg: 'linear-gradient(155deg,#E6F4FB 0%,#F7FCFE 52%,#E4F2FA 100%)',
    visualBg: 'linear-gradient(140deg,#D0EAF8 0%,#F7FCFF 46%,#E0F4F1 100%)',
    glowA: '#82D3EE',
    glowB: '#A6E6DF',
  },
  {
    accent: '#8944AB',
    secondary: '#BF5AF2',
    cardBg: 'linear-gradient(155deg,#F2EBFA 0%,#FBF8FE 52%,#F1E9FA 100%)',
    visualBg: 'linear-gradient(140deg,#E5D2F7 0%,#FAF7FE 46%,#EDE0FA 100%)',
    glowA: '#C9A0EA',
    glowB: '#D9BDF5',
  },
  {
    accent: '#9A6B3F',
    secondary: '#D9A05B',
    cardBg: 'linear-gradient(155deg,#F6F0E6 0%,#FCF9F4 52%,#F3EBDF 100%)',
    visualBg: 'linear-gradient(140deg,#EFE1CB 0%,#FCF8F2 46%,#F1E5D6 100%)',
    glowA: '#E4C08F',
    glowB: '#D8B8A0',
  },
  {
    accent: '#3A7D6B',
    secondary: '#66C2A5',
    cardBg: 'linear-gradient(155deg,#E8F4F0 0%,#F7FBF9 52%,#E6F2EE 100%)',
    visualBg: 'linear-gradient(140deg,#D3EAE2 0%,#F6FBF9 46%,#DCEBE6 100%)',
    glowA: '#8CD0BC',
    glowB: '#A8D8C4',
  },
  {
    accent: '#2F7D4F',
    secondary: '#8FD16A',
    cardBg: 'linear-gradient(155deg,#EDF7E6 0%,#F9FCF5 52%,#EAF4E1 100%)',
    visualBg: 'linear-gradient(140deg,#DCEFC9 0%,#FAFCF5 46%,#E4F1D8 100%)',
    glowA: '#A6D98A',
    glowB: '#CBE7A8',
  },
  {
    accent: '#C2410C',
    secondary: '#FB923C',
    cardBg: 'linear-gradient(155deg,#FFF0E4 0%,#FFF9F4 52%,#FFEBDA 100%)',
    visualBg: 'linear-gradient(140deg,#FFD9BE 0%,#FFF9F4 46%,#FFE3CE 100%)',
    glowA: '#FFB58A',
    glowB: '#FFC7A8',
  },
  {
    accent: '#0E7490',
    secondary: '#67E8F9',
    cardBg: 'linear-gradient(155deg,#E3F6FA 0%,#F6FCFE 52%,#E0F2F8 100%)',
    visualBg: 'linear-gradient(140deg,#C8ECF5 0%,#F6FCFF 46%,#D8F1F0 100%)',
    glowA: '#7FD9EA',
    glowB: '#9BE4E2',
  },
  {
    accent: '#7C3AED',
    secondary: '#C084FC',
    cardBg: 'linear-gradient(155deg,#F0EAFE 0%,#FAF8FF 52%,#EDE6FD 100%)',
    visualBg: 'linear-gradient(140deg,#E0D4FC 0%,#F9F7FF 46%,#EADFFA 100%)',
    glowA: '#C2A6F5',
    glowB: '#D6BDF7',
  },
  {
    accent: '#B91C5C',
    secondary: '#FB7FB0',
    cardBg: 'linear-gradient(155deg,#FFEAF2 0%,#FFF8FB 52%,#FFE6EF 100%)',
    visualBg: 'linear-gradient(140deg,#FFD0E0 0%,#FFF7FB 46%,#FFDFE9 100%)',
    glowA: '#FF9EBF',
    glowB: '#FFB8D2',
  },
  {
    accent: '#3B6FD4',
    secondary: '#7DD3FC',
    cardBg: 'linear-gradient(155deg,#E8F0FF 0%,#F7FAFF 52%,#E5EDFD 100%)',
    visualBg: 'linear-gradient(140deg,#D3E1FF 0%,#F6F9FF 46%,#DDEBFB 100%)',
    glowA: '#8FB4F8',
    glowB: '#A9D8F7',
  },
  {
    accent: '#4D7C0F',
    secondary: '#A3E635',
    cardBg: 'linear-gradient(155deg,#F1F7E2 0%,#FBFDF6 52%,#EDF5DB 100%)',
    visualBg: 'linear-gradient(140deg,#E3EFC4 0%,#FBFDF5 46%,#EBF3D3 100%)',
    glowA: '#C3DE8C',
    glowB: '#D6E9A8',
  },
  {
    accent: '#0F766E',
    secondary: '#5EEAD4',
    cardBg: 'linear-gradient(155deg,#E4F6F3 0%,#F7FCFB 52%,#E1F1EE 100%)',
    visualBg: 'linear-gradient(140deg,#CBEDE6 0%,#F7FCFB 46%,#D9EFEA 100%)',
    glowA: '#8CDCD0',
    glowB: '#A6E6DC',
  },
  {
    accent: '#A16207',
    secondary: '#FACC15',
    cardBg: 'linear-gradient(155deg,#FBF4DC 0%,#FEFCF3 52%,#F8EFD2 100%)',
    visualBg: 'linear-gradient(140deg,#F3E4B8 0%,#FEFBF2 46%,#F6EBCB 100%)',
    glowA: '#E8CC82',
    glowB: '#EFD896',
  },
];

export function getStrainTheme(index: number): StrainTheme {
  return THEMES[((index % THEMES.length) + THEMES.length) % THEMES.length];
}
