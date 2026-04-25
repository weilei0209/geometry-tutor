export type Theme = {
  bgFill: string;
  grid: string;
  gridWidth: number;
  axis: string;
  axisWidth: number;
  axisText: string;
  axisFont: string;
  curve: string;
  curveWidth: number;
  accent: string;
  hoverLine: string;
  tooltipBg: string;
  tooltipText: string;
  fg: string;
  subtle: string;
  inputBg: string;
  inputBorder: string;
  mathFont: string;
  monoFont: string;
  bodyFont: string;
  canvasRadius: number;
  labelFont: string;
};

export type Tweaks = {
  palette: 'classic' | 'midnight' | 'slate';
  curveWidth: number;
  gridDensity: number;
  showKnowledge: boolean;
  showChallenge: boolean;
  chalkDust: boolean;
};

export const DEFAULT_TWEAKS: Tweaks = {
  palette: 'classic',
  curveWidth: 2.6,
  gridDensity: 1,
  showKnowledge: true,
  showChallenge: true,
  chalkDust: true,
};
