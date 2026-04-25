// Shared geometry engine — formula parsing, evaluation, and rendering.
// Three skins import the same engine and dress it differently.

// ─── Formula library ────────────────────────────────────────────────
const FORMULA_LIBRARY = [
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

// ─── Curve sampling ─────────────────────────────────────────────────
function sampleCurve(formulaId, p, xMin, xMax, samples = 240) {
  const pts = [];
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

// 圆/椭圆/双曲线用参数方程
function sampleCircle(p, samples = 120) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    pts.push([p.h + p.r * Math.cos(t), p.k + p.r * Math.sin(t)]);
  }
  return pts;
}
function sampleEllipse(p, samples = 160) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    pts.push([p.a * Math.cos(t), p.b * Math.sin(t)]);
  }
  return pts;
}
function sampleHyperbola(p, samples = 120) {
  const left = [], right = [];
  for (let i = -samples; i <= samples; i++) {
    const t = (i / samples) * 1.6; // limit so it doesn't fly off
    right.push([p.a * Math.cosh(t), p.b * Math.sinh(t)]);
    left.push([-p.a * Math.cosh(t), p.b * Math.sinh(t)]);
  }
  return [left, right];
}

// ─── PlotCanvas — react component, theme-aware ──────────────────────
function PlotCanvas({ formula, params, theme, width = 560, height = 380, onHoverPoint }) {
  const canvasRef = React.useRef(null);
  const [hover, setHover] = React.useState(null);
  const [view, setView] = React.useState({ cx: 0, cy: 0, scale: 32 }); // pixels per unit
  const dragRef = React.useRef(null);

  // Convert world↔screen
  const w2s = React.useCallback((x, y) => [
    width / 2 + (x - view.cx) * view.scale,
    height / 2 - (y - view.cy) * view.scale,
  ], [view, width, height]);
  const s2w = React.useCallback((sx, sy) => [
    (sx - width / 2) / view.scale + view.cx,
    -(sy - height / 2) / view.scale + view.cy,
  ], [view, width, height]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Background
    if (theme.bgFill) {
      ctx.fillStyle = theme.bgFill;
      ctx.fillRect(0, 0, width, height);
    }

    // Grid
    const step = view.scale; // 1 unit
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = theme.gridWidth || 0.5;
    ctx.beginPath();
    const xStart = Math.floor((0 - width / 2) / view.scale + view.cx) - 1;
    const xEnd = Math.ceil((width - width / 2) / view.scale + view.cx) + 1;
    for (let i = xStart; i <= xEnd; i++) {
      const [sx] = w2s(i, 0);
      ctx.moveTo(sx, 0); ctx.lineTo(sx, height);
    }
    const yStart = Math.floor(view.cy - (height / 2) / view.scale) - 1;
    const yEnd = Math.ceil(view.cy + (height / 2) / view.scale) + 1;
    for (let j = yStart; j <= yEnd; j++) {
      const [, sy] = w2s(0, j);
      ctx.moveTo(0, sy); ctx.lineTo(width, sy);
    }
    ctx.stroke();

    // Axes
    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = theme.axisWidth || 1.5;
    ctx.beginPath();
    const [, oy] = w2s(0, 0);
    const [ox] = w2s(0, 0);
    ctx.moveTo(0, oy); ctx.lineTo(width, oy);
    ctx.moveTo(ox, 0); ctx.lineTo(ox, height);
    ctx.stroke();

    // Axis labels (numbers)
    ctx.fillStyle = theme.axisText;
    ctx.font = theme.axisFont || '11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (let i = xStart; i <= xEnd; i++) {
      if (i === 0) continue;
      const [sx, sy] = w2s(i, 0);
      ctx.fillText(String(i), sx, sy + 14);
    }
    ctx.textAlign = 'right';
    for (let j = yStart; j <= yEnd; j++) {
      if (j === 0) continue;
      const [sx, sy] = w2s(0, j);
      ctx.fillText(String(j), sx - 6, sy + 4);
    }

    // Curve
    const xMin = (0 - width / 2) / view.scale + view.cx;
    const xMax = (width - width / 2) / view.scale + view.cx;

    const drawPath = (pts, color, lineWidth) => {
      if (!pts.length) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      let first = true;
      for (const [x, y] of pts) {
        const [sx, sy] = w2s(x, y);
        if (sy < -1000 || sy > height + 1000) { first = true; continue; }
        if (first) { ctx.moveTo(sx, sy); first = false; }
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    };

    if (formula.id === 'parabola' || formula.id === 'line' || formula.id === 'sin') {
      drawPath(sampleCurve(formula.id, params, xMin, xMax), theme.curve, theme.curveWidth || 2.5);
    } else if (formula.id === 'circle') {
      drawPath(sampleCircle(params), theme.curve, theme.curveWidth || 2.5);
      // mark center
      const [scx, scy] = w2s(params.h, params.k);
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(scx, scy, 3, 0, Math.PI * 2); ctx.fill();
    } else if (formula.id === 'ellipse') {
      drawPath(sampleEllipse(params), theme.curve, theme.curveWidth || 2.5);
      // foci
      const c = Math.sqrt(Math.max(0, params.a ** 2 - params.b ** 2));
      ctx.fillStyle = theme.accent;
      const [f1x, f1y] = w2s(c, 0);
      const [f2x, f2y] = w2s(-c, 0);
      ctx.beginPath(); ctx.arc(f1x, f1y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(f2x, f2y, 3, 0, Math.PI * 2); ctx.fill();
    } else if (formula.id === 'hyperbola') {
      const [left, right] = sampleHyperbola(params);
      drawPath(left, theme.curve, theme.curveWidth || 2.5);
      drawPath(right, theme.curve, theme.curveWidth || 2.5);
      // asymptotes
      ctx.strokeStyle = theme.accent;
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath();
      const slope = params.b / params.a;
      const [ax1, ay1] = w2s(xMin, slope * xMin);
      const [ax2, ay2] = w2s(xMax, slope * xMax);
      const [bx1, by1] = w2s(xMin, -slope * xMin);
      const [bx2, by2] = w2s(xMax, -slope * xMax);
      ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2);
      ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (formula.id === 'triangle') {
      // Place triangle so c is on x-axis from (0,0) to (c,0); compute A by law of cosines
      const c = params.c, b = params.b, a = params.a;
      const cosA = (b * b + c * c - a * a) / (2 * b * c);
      const Ax = b * cosA;
      const Ay = b * Math.sqrt(Math.max(0, 1 - cosA * cosA));
      // Center at origin
      const cx = (0 + c + Ax) / 3;
      const cy = (0 + 0 + Ay) / 3;
      const pts = [[0 - cx, 0 - cy], [c - cx, 0 - cy], [Ax - cx, Ay - cy], [0 - cx, 0 - cy]];
      drawPath(pts, theme.curve, theme.curveWidth || 2.5);
      // Vertex labels
      ctx.fillStyle = theme.axisText;
      ctx.font = theme.labelFont || 'italic 14px serif';
      const labels = ['B', 'C', 'A'];
      pts.slice(0, 3).forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        ctx.fillText(labels[i], sx + 8, sy + 4);
      });
    }

    // Hover crosshair + coordinate
    if (hover) {
      const [sx, sy] = w2s(hover.x, hover.y);
      ctx.strokeStyle = theme.hoverLine;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, 0); ctx.lineTo(sx, height);
      ctx.moveTo(0, sy); ctx.lineTo(width, sy);
      ctx.stroke();
      ctx.setLineDash([]);
      // dot
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
      // label
      const text = `(${hover.x.toFixed(2)}, ${hover.y.toFixed(2)})`;
      ctx.font = theme.axisFont || '12px ui-monospace, monospace';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = theme.tooltipBg;
      const tx = Math.min(sx + 10, width - tw - 14);
      const ty = Math.max(sy - 28, 4);
      ctx.fillRect(tx, ty, tw + 10, 20);
      ctx.fillStyle = theme.tooltipText;
      ctx.textAlign = 'left';
      ctx.fillText(text, tx + 5, ty + 14);
    }
  }, [formula, params, view, hover, theme, width, height, w2s]);

  const onMouseMove = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    if (dragRef.current) {
      const dx = sx - dragRef.current.sx;
      const dy = sy - dragRef.current.sy;
      setView(v => ({
        ...v,
        cx: dragRef.current.cx - dx / v.scale,
        cy: dragRef.current.cy + dy / v.scale,
      }));
      return;
    }
    const [wx, wy] = s2w(sx, sy);
    setHover({ x: wx, y: wy });
    onHoverPoint && onHoverPoint({ x: wx, y: wy });
  };
  const onMouseLeave = () => { setHover(null); dragRef.current = null; };
  const onMouseDown = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    dragRef.current = {
      sx: e.clientX - rect.left,
      sy: e.clientY - rect.top,
      cx: view.cx,
      cy: view.cy,
    };
  };
  const onMouseUp = () => { dragRef.current = null; };

  // Touch handlers for iPad
  const pinchRef = React.useRef(null);
  const onTouchStart = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches.length === 1) {
      const t0 = e.touches[0];
      dragRef.current = {
        sx: t0.clientX - rect.left,
        sy: t0.clientY - rect.top,
        cx: view.cx,
        cy: view.cy,
      };
      const [wx, wy] = s2w(t0.clientX - rect.left, t0.clientY - rect.top);
      setHover({ x: wx, y: wy });
    } else if (e.touches.length === 2) {
      dragRef.current = null;
      const t0 = e.touches[0], t1 = e.touches[1];
      const dx = t0.clientX - t1.clientX, dy = t0.clientY - t1.clientY;
      pinchRef.current = { dist: Math.hypot(dx, dy), scale: view.scale };
    }
  };
  const onTouchMove = (e) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    if (e.touches.length === 1 && dragRef.current) {
      const t0 = e.touches[0];
      const sx = t0.clientX - rect.left, sy = t0.clientY - rect.top;
      const dx = sx - dragRef.current.sx;
      const dy = sy - dragRef.current.sy;
      setView(v => ({
        ...v,
        cx: dragRef.current.cx - dx / v.scale,
        cy: dragRef.current.cy + dy / v.scale,
      }));
      const [wx, wy] = s2w(sx, sy);
      setHover({ x: wx, y: wy });
    } else if (e.touches.length === 2 && pinchRef.current) {
      const t0 = e.touches[0], t1 = e.touches[1];
      const dx = t0.clientX - t1.clientX, dy = t0.clientY - t1.clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchRef.current.dist;
      setView(v => ({ ...v, scale: Math.max(8, Math.min(120, pinchRef.current.scale * ratio)) }));
    }
  };
  const onTouchEnd = () => {
    dragRef.current = null;
    pinchRef.current = null;
    setTimeout(() => setHover(null), 1500);
  };

  const onWheel = (e) => {
    e.preventDefault();
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [wx, wy] = s2w(sx, sy);
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    setView(v => {
      const newScale = Math.max(8, Math.min(120, v.scale * factor));
      // keep wx,wy under cursor
      const newCx = wx - (sx - width / 2) / newScale;
      const newCy = wy + (sy - height / 2) / newScale;
      return { cx: newCx, cy: newCy, scale: newScale };
    });
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onWheel={onWheel}
      style={{ display: 'block', cursor: dragRef.current ? 'grabbing' : 'crosshair', borderRadius: theme.canvasRadius || 0, touchAction: 'none' }}
    />
  );
}

// Parameter slider+number combo (theme-aware)
function ParamControl({ param, value, onChange, theme }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontFamily: theme.mathFont, fontSize: 16, color: theme.fg, fontStyle: 'italic' }}>
          {param.label}
        </span>
        <input
          type="number"
          value={value}
          step={param.step}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          style={{
            width: 64,
            background: theme.inputBg,
            border: `1px solid ${theme.inputBorder}`,
            color: theme.fg,
            fontFamily: theme.monoFont,
            fontSize: 13,
            padding: '3px 6px',
            borderRadius: 3,
            textAlign: 'right',
          }}
        />
      </div>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ accentColor: theme.accent, width: '100%' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: theme.monoFont, fontSize: 10, color: theme.subtle }}>
        <span>{param.min}</span>
        <span style={{ fontFamily: theme.bodyFont, fontStyle: 'italic' }}>{param.hint}</span>
        <span>{param.max}</span>
      </div>
    </div>
  );
}

// Compute derived geometry info to display
function computeDerived(formula, p) {
  if (formula.id === 'parabola') {
    const vx = -p.b / (2 * p.a || 1e-9);
    const vy = p.c - (p.b * p.b) / (4 * (p.a || 1e-9));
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

// Format expression with current values substituted
function liveExpression(formula, p) {
  const fmt = (n) => {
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

Object.assign(window, {
  FORMULA_LIBRARY,
  PlotCanvas,
  ParamControl,
  computeDerived,
  liveExpression,
});
