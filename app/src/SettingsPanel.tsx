import type { Tweaks } from './theme';

type Props = {
  tweaks: Tweaks;
  onChange: (t: Tweaks) => void;
  onClose: () => void;
  accent: string;
  fg: string;
  bg: string;
};

const PALETTES: { id: Tweaks['palette']; name: string }[] = [
  { id: 'classic', name: '经典绿板' },
  { id: 'midnight', name: '深夜蓝板' },
  { id: 'slate', name: '石板灰' },
];

export function SettingsPanel({ tweaks, onChange, onClose, accent, fg, bg }: Props) {
  const set = <K extends keyof Tweaks>(key: K, value: Tweaks[K]) =>
    onChange({ ...tweaks, [key]: value });

  const overlay: React.CSSProperties = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100, padding: 16,
  };
  const panel: React.CSSProperties = {
    background: bg,
    border: '2px dashed ' + accent + '88',
    borderRadius: 8, padding: 24, minWidth: 280, maxWidth: 460,
    width: '100%', color: fg,
    fontFamily: '"Caveat", "Patrick Hand", cursive',
    boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
  };
  const row: React.CSSProperties = {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    margin: '14px 0', gap: 12, flexWrap: 'wrap',
  };
  const label: React.CSSProperties = { fontSize: 18, color: fg };
  const btnBase: React.CSSProperties = {
    background: 'transparent', color: fg,
    border: '1.5px dashed rgba(255,248,220,0.4)',
    borderRadius: 16, padding: '6px 14px',
    fontFamily: '"Caveat", cursive', fontSize: 16,
    cursor: 'pointer', minHeight: 36,
  };
  const btnActive = (active: boolean): React.CSSProperties => ({
    ...btnBase,
    background: active ? accent + '33' : 'transparent',
    borderStyle: 'dashed',
    borderColor: active ? accent : 'rgba(255,248,220,0.3)',
    color: active ? accent : fg,
  });

  return (
    <div style={overlay} onClick={onClose}>
      <div style={panel} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
          <div style={{ fontSize: 26, color: accent }}>⚙ 设置</div>
          <button onClick={onClose} style={btnBase}>关闭</button>
        </div>

        <div style={row}>
          <span style={label}>主题</span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PALETTES.map(p => (
              <button key={p.id} onClick={() => set('palette', p.id)}
                style={btnActive(tweaks.palette === p.id)}>
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div style={row}>
          <span style={label}>显示笔记</span>
          <button onClick={() => set('showKnowledge', !tweaks.showKnowledge)}
            style={btnActive(tweaks.showKnowledge)}>
            {tweaks.showKnowledge ? '开' : '关'}
          </button>
        </div>

        <div style={row}>
          <span style={label}>显示挑战题</span>
          <button onClick={() => set('showChallenge', !tweaks.showChallenge)}
            style={btnActive(tweaks.showChallenge)}>
            {tweaks.showChallenge ? '开' : '关'}
          </button>
        </div>

        <div style={row}>
          <span style={label}>粉笔灰尘</span>
          <button onClick={() => set('chalkDust', !tweaks.chalkDust)}
            style={btnActive(tweaks.chalkDust)}>
            {tweaks.chalkDust ? '开' : '关'}
          </button>
        </div>

        <div style={{ ...row, flexDirection: 'column', alignItems: 'stretch' }}>
          <span style={label}>曲线粗细 ({tweaks.curveWidth.toFixed(1)})</span>
          <input
            type="range" min={1} max={5} step={0.2} value={tweaks.curveWidth}
            onChange={e => set('curveWidth', parseFloat(e.target.value))}
            style={{ accentColor: accent, width: '100%' }}
          />
        </div>

        <div style={{ ...row, flexDirection: 'column', alignItems: 'stretch' }}>
          <span style={label}>网格密度 ({tweaks.gridDensity.toFixed(1)})</span>
          <input
            type="range" min={0} max={2} step={0.1} value={tweaks.gridDensity}
            onChange={e => set('gridDensity', parseFloat(e.target.value))}
            style={{ accentColor: accent, width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
}
