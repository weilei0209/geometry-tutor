export type ParamSpec = {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  hint: string;
};

export type Formula = {
  id: string;
  category: string;
  name: string;
  expr: string;
  latex: string;
  params: ParamSpec[];
  knowledge: string[];
  challenge: string;
};

export type ParamValues = Record<string, number>;

export const FORMULA_LIBRARY: Formula[] = [
  {
    id: 'parabola',
    category: '解析几何',
    name: '抛物线',
    expr: 'y = a·x² + b·x + c',
    latex: 'y = ax^2 + bx + c',
    params: [
      { key: 'a', label: 'a', value: 0.3, min: -2, max: 2, step: 0.05, hint: '开口方向与宽窄' },
      { key: 'b', label: 'b', value: 0.5, min: -3, max: 3, step: 0.1, hint: '一次项 (轴的位置)' },
      { key: 'c', label: 'c', value: -1, min: -5, max: 5, step: 0.1, hint: 'y 轴截距' },
    ],
    knowledge: [
      '顶点坐标: (−b/2a, c−b²/4a)',
      '对称轴: x = −b/2a',
      'a > 0 开口向上, a < 0 开口向下',
      '|a| 越大开口越窄',
    ],
    challenge: '当 a = 1, b = -4, c = 3 时, 抛物线与 x 轴的交点是?',
  },
  {
    id: 'circle',
    category: '平面图形',
    name: '圆',
    expr: 'x² + y² = r²',
    latex: 'x^2 + y^2 = r^2',
    params: [
      { key: 'r', label: 'r', value: 3, min: 0.5, max: 8, step: 0.1, hint: '半径' },
      { key: 'h', label: 'h', value: 0, min: -6, max: 6, step: 0.1, hint: '圆心 x' },
      { key: 'k', label: 'k', value: 0, min: -6, max: 6, step: 0.1, hint: '圆心 y' },
    ],
    knowledge: [
      '标准方程: (x−h)² + (y−k)² = r²',
      '圆心 (h, k), 半径 r',
      '周长 C = 2πr',
      '面积 S = πr²',
    ],
    challenge: '半径为 5 的圆面积约是多少?',
  },
  {
    id: 'ellipse',
    category: '解析几何',
    name: '椭圆',
    expr: 'x²/a² + y²/b² = 1',
    latex: '\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1',
    params: [
      { key: 'a', label: 'a', value: 4, min: 0.5, max: 8, step: 0.1, hint: '长半轴' },
      { key: 'b', label: 'b', value: 2.5, min: 0.5, max: 8, step: 0.1, hint: '短半轴' },
    ],
    knowledge: [
      'a > b 时焦点在 x 轴',
      '焦距 c = √(a²−b²)',
      '离心率 e = c/a',
      '面积 S = πab',
    ],
    challenge: '当 a = b 时椭圆变成什么图形?',
  },
  {
    id: 'sin',
    category: '三角函数',
    name: '正弦曲线',
    expr: 'y = A·sin(ω·x + φ)',
    latex: 'y = A\\sin(\\omega x + \\varphi)',
    params: [
      { key: 'A', label: 'A', value: 2, min: -4, max: 4, step: 0.1, hint: '振幅' },
      { key: 'omega', label: 'ω', value: 1, min: 0.1, max: 4, step: 0.1, hint: '角频率' },
      { key: 'phi', label: 'φ', value: 0, min: -3.14, max: 3.14, step: 0.1, hint: '初相' },
    ],
    knowledge: [
      '振幅 = |A|',
      '周期 T = 2π/ω',
      '初相 φ 决定左右平移',
      '值域 [−|A|, |A|]',
    ],
    challenge: 'y = 2sin(2x) 的周期是多少?',
  },
  {
    id: 'line',
    category: '解析几何',
    name: '直线',
    expr: 'y = k·x + b',
    latex: 'y = kx + b',
    params: [
      { key: 'k', label: 'k', value: 1, min: -5, max: 5, step: 0.1, hint: '斜率' },
      { key: 'b', label: 'b', value: 0, min: -5, max: 5, step: 0.1, hint: 'y 轴截距' },
    ],
    knowledge: [
      'k = tan θ, θ 为倾角',
      'k > 0 上升, k < 0 下降',
      '两直线平行: k₁ = k₂',
      '两直线垂直: k₁·k₂ = −1',
    ],
    challenge: '斜率为 2 经过 (1, 3) 的直线方程?',
  },
  {
    id: 'hyperbola',
    category: '解析几何',
    name: '双曲线',
    expr: 'x²/a² − y²/b² = 1',
    latex: '\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1',
    params: [
      { key: 'a', label: 'a', value: 2, min: 0.5, max: 6, step: 0.1, hint: '实半轴' },
      { key: 'b', label: 'b', value: 1.5, min: 0.5, max: 6, step: 0.1, hint: '虚半轴' },
    ],
    knowledge: [
      '焦距 c = √(a² + b²)',
      '渐近线 y = ±(b/a)x',
      '离心率 e = c/a > 1',
      '顶点 (±a, 0)',
    ],
    challenge: 'y = ±x 是哪种双曲线的渐近线?',
  },
  {
    id: 'triangle',
    category: '平面图形',
    name: '三角形',
    expr: '边 a, b, c 与角',
    latex: '\\triangle ABC',
    params: [
      { key: 'a', label: 'a', value: 4, min: 1, max: 8, step: 0.1, hint: '边 BC' },
      { key: 'b', label: 'b', value: 5, min: 1, max: 8, step: 0.1, hint: '边 AC' },
      { key: 'c', label: 'c', value: 6, min: 1, max: 8, step: 0.1, hint: '边 AB' },
    ],
    knowledge: [
      '三角不等式: a+b>c',
      '余弦定理: c²=a²+b²−2ab·cosC',
      '海伦公式可求面积',
      '内角和 = 180°',
    ],
    challenge: '3, 4, 5 构成什么三角形?',
  },
];

export type Pt = [number, number];

export function sampleCurve(formulaId: string, p: ParamValues, xMin: number, xMax: number, samples = 240): Pt[] {
  const pts: Pt[] = [];
  const dx = (xMax - xMin) / samples;
  if (formulaId === 'parabola') {
    for (let i = 0; i <= samples; i++) {
      const x = xMin + i * dx;
      pts.push([x, p.a * x * x + p.b * x + p.c]);
    }
  } else if (formulaId === 'line') {
    pts.push([xMin, p.k * xMin + p.b]);
    pts.push([xMax, p.k * xMax + p.b]);
  } else if (formulaId === 'sin') {
    for (let i = 0; i <= samples; i++) {
      const x = xMin + i * dx;
      pts.push([x, p.A * Math.sin(p.omega * x + p.phi)]);
    }
  }
  return pts;
}

export function sampleCircle(p: ParamValues, samples = 120): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    pts.push([p.h + p.r * Math.cos(t), p.k + p.r * Math.sin(t)]);
  }
  return pts;
}

export function sampleEllipse(p: ParamValues, samples = 160): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    pts.push([p.a * Math.cos(t), p.b * Math.sin(t)]);
  }
  return pts;
}

export function sampleHyperbola(p: ParamValues, samples = 120): [Pt[], Pt[]] {
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = -samples; i <= samples; i++) {
    const t = (i / samples) * 1.6;
    right.push([p.a * Math.cosh(t), p.b * Math.sinh(t)]);
    left.push([-p.a * Math.cosh(t), p.b * Math.sinh(t)]);
  }
  return [left, right];
}

export function computeDerived(formula: Formula, p: ParamValues): [string, string][] {
  if (formula.id === 'parabola') {
    const a = p.a || 1e-9;
    const vx = -p.b / (2 * a);
    const vy = p.c - (p.b * p.b) / (4 * a);
    const disc = p.b * p.b - 4 * p.a * p.c;
    return [
      ['顶点', `(${vx.toFixed(2)}, ${vy.toFixed(2)})`],
      ['对称轴', `x = ${vx.toFixed(2)}`],
      ['判别式', disc.toFixed(2) + (disc > 0 ? ' (两根)' : disc === 0 ? ' (一根)' : ' (无根)')],
    ];
  }
  if (formula.id === 'circle') {
    return [
      ['圆心', `(${p.h}, ${p.k})`],
      ['半径', String(p.r)],
      ['周长', (2 * Math.PI * p.r).toFixed(2)],
      ['面积', (Math.PI * p.r * p.r).toFixed(2)],
    ];
  }
  if (formula.id === 'ellipse') {
    const c = Math.sqrt(Math.max(0, p.a ** 2 - p.b ** 2));
    return [
      ['长半轴', String(p.a)],
      ['短半轴', String(p.b)],
      ['焦距 c', c.toFixed(2)],
      ['离心率', (c / p.a).toFixed(3)],
    ];
  }
  if (formula.id === 'sin') {
    return [
      ['振幅', String(Math.abs(p.A))],
      ['周期', (2 * Math.PI / p.omega).toFixed(2)],
      ['初相', p.phi.toFixed(2)],
    ];
  }
  if (formula.id === 'line') {
    return [
      ['斜率', String(p.k)],
      ['倾角', (Math.atan(p.k) * 180 / Math.PI).toFixed(1) + '°'],
      ['x 截距', p.k !== 0 ? (-p.b / p.k).toFixed(2) : '无'],
    ];
  }
  if (formula.id === 'hyperbola') {
    const c = Math.sqrt(p.a ** 2 + p.b ** 2);
    return [
      ['实半轴', String(p.a)],
      ['焦距 c', c.toFixed(2)],
      ['渐近线斜率', '±' + (p.b / p.a).toFixed(2)],
      ['离心率', (c / p.a).toFixed(3)],
    ];
  }
  if (formula.id === 'triangle') {
    const a = p.a, b = p.b, c = p.c;
    const s = (a + b + c) / 2;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    return [
      ['周长', (a + b + c).toFixed(2)],
      ['面积', area.toFixed(2)],
      ['半周长', s.toFixed(2)],
    ];
  }
  return [];
}

export function liveExpression(formula: Formula, p: ParamValues): string {
  const fmt = (n: number) => {
    const s = n.toFixed(2).replace(/\.?0+$/, '');
    return s || '0';
  };
  if (formula.id === 'parabola') return `y = ${fmt(p.a)}x² + ${fmt(p.b)}x + ${fmt(p.c)}`;
  if (formula.id === 'line') return `y = ${fmt(p.k)}x + ${fmt(p.b)}`;
  if (formula.id === 'sin') return `y = ${fmt(p.A)}·sin(${fmt(p.omega)}x + ${fmt(p.phi)})`;
  if (formula.id === 'circle') return `(x − ${fmt(p.h)})² + (y − ${fmt(p.k)})² = ${fmt(p.r * p.r)}`;
  if (formula.id === 'ellipse') return `x²/${fmt(p.a * p.a)} + y²/${fmt(p.b * p.b)} = 1`;
  if (formula.id === 'hyperbola') return `x²/${fmt(p.a * p.a)} − y²/${fmt(p.b * p.b)} = 1`;
  if (formula.id === 'triangle') return `△ABC: a=${fmt(p.a)}, b=${fmt(p.b)}, c=${fmt(p.c)}`;
  return formula.expr;
}
