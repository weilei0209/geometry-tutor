// Chalkboard skin — responsive for iPad
function ChalkboardSkin({ tweaks }) {
  const [formulaId, setFormulaId] = React.useState('parabola');
  const formula = FORMULA_LIBRARY.find(f => f.id === formulaId);
  const [params, setParams] = React.useState(() => {
    const o = {}; formula.params.forEach(p => o[p.key] = p.value); return o;
  });
  const [animating, setAnimating] = React.useState(null);
  const [vp, setVp] = React.useState(() => ({
    w: window.innerWidth,
    h: window.innerHeight,
  }));

  React.useEffect(() => {
    const o = {}; formula.params.forEach(p => o[p.key] = p.value); setParams(o);
  }, [formulaId]);

  React.useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  React.useEffect(() => {
    if (!animating) return;
    const p = formula.params.find(x => x.key === animating);
    if (!p) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const v = p.min + (p.max - p.min) * (Math.sin(elapsed * 1.2) * 0.5 + 0.5);
      setParams(s => ({ ...s, [animating]: Math.round(v / p.step) * p.step }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animating, formula]);

  const palettes = {
    classic: {
      bg1: '#2a4a3a', bg2: '#1a2e25', border: 'linear-gradient(135deg, #6b3e1a, #4a2a10)',
      curve: '#fff8dc', accent: '#ffd166', warn: '#ff8c69',
    },
    midnight: {
      bg1: '#1a2540', bg2: '#0d1424', border: 'linear-gradient(135deg, #3a3050, #1f1830)',
      curve: '#e8f0ff', accent: '#7dd3fc', warn: '#f0abfc',
    },
    slate: {
      bg1: '#2a2a2e', bg2: '#161618', border: 'linear-gradient(135deg, #444, #222)',
      curve: '#fafafa', accent: '#facc15', warn: '#fb923c',
    },
  };
  const pal = palettes[tweaks.palette] || palettes.classic;

  // Responsive layout decisions
  const isPortrait = vp.h > vp.w;
  const isCompact = vp.w < 900;
  const padding = isCompact ? 14 : 26;
  const borderWidth = isCompact ? 8 : 14;
  const innerWidth = vp.w - padding * 2 - borderWidth * 2;

  // Title and font scale
  const titleSize = isCompact ? 32 : 42;
  const subSize = isCompact ? 15 : 18;
  const sectionSize = isCompact ? 19 : 22;
  const bodyFontSize = isCompact ? 16 : 17;

  // Plot canvas dimensions
  const plotWidth = innerWidth - 32; // panel padding
  const plotHeight = isPortrait
    ? Math.min(420, Math.round(vp.h * 0.35))
    : Math.min(440, Math.round(vp.h * 0.45));

  const theme = {
    bgFill: pal.bg1,
    grid: 'rgba(255, 248, 220, ' + (tweaks.gridDensity * 0.08) + ')',
    gridWidth: 0.6,
    axis: 'rgba(255, 248, 220, 0.55)',
    axisWidth: 1.4,
    axisText: 'rgba(255, 248, 220, 0.6)',
    axisFont: (isCompact ? '13px' : '12px') + ' "Caveat", cursive',
    curve: pal.curve,
    curveWidth: tweaks.curveWidth,
    accent: pal.accent,
    hoverLine: 'rgba(255, 209, 102, 0.5)',
    tooltipBg: 'rgba(0, 0, 0, 0.78)',
    tooltipText: pal.accent,
    fg: pal.curve,
    subtle: 'rgba(255, 248, 220, 0.55)',
    inputBg: 'rgba(255, 248, 220, 0.08)',
    inputBorder: 'rgba(255, 248, 220, 0.25)',
    mathFont: '"Caveat", cursive',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    bodyFont: '"Caveat", "Patrick Hand", cursive',
    canvasRadius: 2,
    labelFont: 'italic 14px "Caveat", cursive',
  };

  const wrap = {
    width: '100%', minHeight: '100vh', padding: padding,
    background: `radial-gradient(ellipse at center, ${pal.bg1} 0%, ${pal.bg2} 100%)`,
    boxShadow: 'inset 0 0 100px rgba(0,0,0,0.35)',
    fontFamily: '"Caveat", "Patrick Hand", cursive', color: pal.curve,
    boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: isCompact ? 12 : 18,
    border: `${borderWidth}px solid`, borderImage: pal.border + ' 1',
    position: 'relative',
  };
  const chalkDust = tweaks.chalkDust ? {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)',
    backgroundSize: '4px 4px', mixBlendMode: 'screen',
  } : { display: 'none' };
  const panel = {
    background: 'rgba(255, 248, 220, 0.04)',
    border: '1.5px dashed rgba(255, 248, 220, 0.22)',
    borderRadius: 4, padding: isCompact ? 12 : 16,
  };

  const derived = computeDerived(formula, params);
  const showKnowledge = tweaks.showKnowledge;
  const showChallenge = tweaks.showChallenge;

  // Bottom layout: portrait/compact = single column, landscape = 2 or 3 columns
  let bottomCols;
  if (isPortrait || isCompact) {
    bottomCols = '1fr';
  } else if (showKnowledge) {
    bottomCols = '1fr 1fr 1fr';
  } else {
    bottomCols = '1fr 1fr';
  }

  // Touch-friendly button sizes (>= 44px on small screens)
  const tapMin = isCompact ? 44 : 32;

  return (
    <div style={wrap}>
      <div style={chalkDust} />

      {/* Header */}
      <div style={{
        display: 'flex',
        flexDirection: isCompact ? 'column' : 'row',
        justifyContent: 'space-between',
        alignItems: isCompact ? 'flex-start' : 'baseline',
        position: 'relative', gap: 12,
      }}>
        <div>
          <div style={{
            fontFamily: '"Caveat", cursive', fontSize: titleSize,
            lineHeight: 1, color: pal.curve, textShadow: '0 0 20px rgba(255,248,220,0.15)',
          }}>
            ✦ 几何课堂
          </div>
          <div style={{ fontSize: subSize, color: pal.accent, marginTop: 4 }}>
            ~ {formula.category} · {formula.name} ~
          </div>
        </div>
        <div style={{
          display: 'flex', gap: 8, flexWrap: 'wrap',
          maxWidth: '100%', justifyContent: isCompact ? 'flex-start' : 'flex-end',
        }}>
          {FORMULA_LIBRARY.map(f => (
            <button key={f.id} onClick={() => setFormulaId(f.id)}
              style={{
                background: f.id === formulaId ? 'rgba(255, 209, 102, 0.2)' : 'transparent',
                color: f.id === formulaId ? pal.accent : pal.curve,
                border: '1.5px dashed ' + (f.id === formulaId ? pal.accent : 'rgba(255,248,220,0.3)'),
                borderRadius: 18, padding: isCompact ? '8px 16px' : '5px 14px',
                fontFamily: '"Caveat", cursive', fontSize: isCompact ? 19 : 17,
                cursor: 'pointer', minHeight: tapMin,
              }}>
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {/* Plot */}
      <div style={{ ...panel, position: 'relative' }}>
        <div style={{
          display: 'flex',
          flexDirection: isCompact ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isCompact ? 'flex-start' : 'baseline',
          marginBottom: 8, gap: 4,
        }}>
          <div style={{ fontSize: sectionSize, color: pal.accent }}>→ 图象</div>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isCompact ? 13 : 14, color: pal.curve, wordBreak: 'break-all',
          }}>
            {liveExpression(formula, params)}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <PlotCanvas formula={formula} params={params} theme={theme}
            width={plotWidth} height={plotHeight} />
        </div>
        {!isCompact && (
          <div style={{ position: 'absolute', top: 12, right: 16, fontSize: 14, color: 'rgba(255,248,220,0.45)' }}>
            拖动 · 双指缩放 · 触摸看坐标
          </div>
        )}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: bottomCols, gap: isCompact ? 12 : 18, flex: 1 }}>
        {/* Formula */}
        <div style={panel}>
          <div style={{ fontSize: sectionSize, color: pal.accent, marginBottom: 10 }}>📐 公式</div>
          <div style={{
            fontFamily: '"Caveat", cursive', fontSize: isCompact ? 26 : 28, lineHeight: 1.3,
            padding: '14px 16px', textAlign: 'center',
            background: 'rgba(255, 248, 220, 0.04)',
            border: '1px dashed ' + pal.accent + '66', borderRadius: 4, color: pal.curve,
            wordBreak: 'break-word',
          }}>
            {formula.expr}
          </div>
          <div style={{ marginTop: 12, fontSize: 16, color: 'rgba(255,248,220,0.65)' }}>代入 →</div>
          <div style={{
            fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: pal.accent,
            marginTop: 4, padding: '8px 10px', background: 'rgba(0,0,0,0.18)', borderRadius: 3,
            wordBreak: 'break-word',
          }}>
            {liveExpression(formula, params)}
          </div>
          {showChallenge && (
            <>
              <div style={{ marginTop: 14, fontSize: 18, color: pal.warn }}>★ 试一试</div>
              <div style={{ fontSize: bodyFontSize, lineHeight: 1.4, color: pal.curve }}>{formula.challenge}</div>
            </>
          )}
        </div>

        {/* Params */}
        <div style={panel}>
          <div style={{ fontSize: sectionSize, color: pal.accent, marginBottom: 12 }}>⚙ 关键参数</div>
          {formula.params.map(p => (
            <div key={p.key} style={{ marginBottom: isCompact ? 18 : 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontFamily: theme.mathFont, fontSize: isCompact ? 22 : 18, color: theme.fg, fontStyle: 'italic' }}>
                  {p.label}
                </span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="number"
                    value={params[p.key]}
                    step={p.step}
                    onChange={e => setParams(s => ({ ...s, [p.key]: parseFloat(e.target.value) || 0 }))}
                    style={{
                      width: isCompact ? 80 : 64,
                      height: isCompact ? 36 : 'auto',
                      background: theme.inputBg,
                      border: `1px solid ${theme.inputBorder}`, color: theme.fg,
                      fontFamily: theme.monoFont, fontSize: isCompact ? 15 : 13,
                      padding: '3px 8px', borderRadius: 4, textAlign: 'right',
                    }}
                  />
                  <button
                    title="动画演示"
                    onClick={() => setAnimating(animating === p.key ? null : p.key)}
                    style={{
                      width: tapMin, height: tapMin, borderRadius: tapMin / 2,
                      background: animating === p.key ? pal.accent : 'transparent',
                      color: animating === p.key ? pal.bg2 : pal.curve,
                      border: '1.5px dashed ' + (animating === p.key ? pal.accent : 'rgba(255,248,220,0.3)'),
                      cursor: 'pointer', fontSize: 14, padding: 0, lineHeight: 1,
                    }}>
                    {animating === p.key ? '■' : '▶'}
                  </button>
                </div>
              </div>
              <input
                type="range" min={p.min} max={p.max} step={p.step} value={params[p.key]}
                onChange={e => setParams(s => ({ ...s, [p.key]: parseFloat(e.target.value) }))}
                style={{
                  accentColor: pal.accent, width: '100%', color: pal.accent,
                  height: isCompact ? 8 : 4,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: theme.monoFont, fontSize: isCompact ? 12 : 10, color: theme.subtle, marginTop: 2 }}>
                <span>{p.min}</span>
                <span style={{ fontFamily: theme.bodyFont, fontStyle: 'italic' }}>{p.hint}</span>
                <span>{p.max}</span>
              </div>
            </div>
          ))}
          <button onClick={() => {
            setAnimating(null);
            const o = {}; formula.params.forEach(p => o[p.key] = p.value); setParams(o);
          }} style={{
            marginTop: 4, background: 'transparent',
            border: '1.5px dashed rgba(255,248,220,0.4)',
            color: pal.curve, padding: isCompact ? '10px 18px' : '6px 14px',
            borderRadius: 18, fontFamily: '"Caveat", cursive',
            fontSize: isCompact ? 18 : 16, cursor: 'pointer', minHeight: tapMin,
          }}>↺ 擦掉重写</button>
        </div>

        {/* Knowledge */}
        {showKnowledge && (
          <div style={panel}>
            <div style={{ fontSize: sectionSize, color: pal.accent, marginBottom: 10 }}>✦ 笔记</div>
            {formula.knowledge.map((k, i) => (
              <div key={i} style={{
                fontSize: bodyFontSize, lineHeight: 1.45, padding: '6px 0',
                borderBottom: '1px dashed rgba(255,248,220,0.12)', color: pal.curve,
              }}>
                <span style={{ color: pal.accent, marginRight: 6 }}>·</span>{k}
              </div>
            ))}
            <div style={{ marginTop: 14, fontSize: 18, color: pal.warn, marginBottom: 4 }}>实时</div>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: isCompact ? 13 : 12, lineHeight: 1.7 }}>
              {derived.map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'rgba(255,248,220,0.6)' }}>{k}</span>
                  <span style={{ color: pal.accent, fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

window.ChalkboardSkin = ChalkboardSkin;
