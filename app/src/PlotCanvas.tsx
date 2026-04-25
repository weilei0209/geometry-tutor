import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type Formula,
  type ParamValues,
  type Pt,
  sampleCircle,
  sampleCurve,
  sampleEllipse,
  sampleHyperbola,
} from './formulas';
import { type Theme } from './theme';

type View = { cx: number; cy: number; scale: number };

type Props = {
  formula: Formula;
  params: ParamValues;
  theme: Theme;
  width?: number;
  height?: number;
};

export function PlotCanvas({ formula, params, theme, width = 560, height = 380 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [view, setView] = useState<View>({ cx: 0, cy: 0, scale: 32 });
  const dragRef = useRef<{ sx: number; sy: number; cx: number; cy: number } | null>(null);
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null);

  const w2s = useCallback(
    (x: number, y: number): Pt => [
      width / 2 + (x - view.cx) * view.scale,
      height / 2 - (y - view.cy) * view.scale,
    ],
    [view, width, height],
  );
  const s2w = useCallback(
    (sx: number, sy: number): Pt => [
      (sx - width / 2) / view.scale + view.cx,
      -(sy - height / 2) / view.scale + view.cy,
    ],
    [view, width, height],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (theme.bgFill) {
      ctx.fillStyle = theme.bgFill;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = theme.gridWidth ?? 0.5;
    ctx.beginPath();
    const xStart = Math.floor((0 - width / 2) / view.scale + view.cx) - 1;
    const xEnd = Math.ceil((width - width / 2) / view.scale + view.cx) + 1;
    for (let i = xStart; i <= xEnd; i++) {
      const [sx] = w2s(i, 0);
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
    }
    const yStart = Math.floor(view.cy - height / 2 / view.scale) - 1;
    const yEnd = Math.ceil(view.cy + height / 2 / view.scale) + 1;
    for (let j = yStart; j <= yEnd; j++) {
      const [, sy] = w2s(0, j);
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
    }
    ctx.stroke();

    ctx.strokeStyle = theme.axis;
    ctx.lineWidth = theme.axisWidth ?? 1.5;
    ctx.beginPath();
    const [, oy] = w2s(0, 0);
    const [ox] = w2s(0, 0);
    ctx.moveTo(0, oy);
    ctx.lineTo(width, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, height);
    ctx.stroke();

    ctx.fillStyle = theme.axisText;
    ctx.font = theme.axisFont;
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

    const xMin = (0 - width / 2) / view.scale + view.cx;
    const xMax = (width - width / 2) / view.scale + view.cx;

    const drawPath = (pts: Pt[], color: string, lineWidth: number) => {
      if (!pts.length) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      let first = true;
      for (const [x, y] of pts) {
        const [sx, sy] = w2s(x, y);
        if (sy < -1000 || sy > height + 1000) {
          first = true;
          continue;
        }
        if (first) {
          ctx.moveTo(sx, sy);
          first = false;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
    };

    if (formula.id === 'parabola' || formula.id === 'line' || formula.id === 'sin') {
      drawPath(sampleCurve(formula.id, params, xMin, xMax), theme.curve, theme.curveWidth);
    } else if (formula.id === 'circle') {
      drawPath(sampleCircle(params), theme.curve, theme.curveWidth);
      const [scx, scy] = w2s(params.h, params.k);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(scx, scy, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (formula.id === 'ellipse') {
      drawPath(sampleEllipse(params), theme.curve, theme.curveWidth);
      const c = Math.sqrt(Math.max(0, params.a ** 2 - params.b ** 2));
      ctx.fillStyle = theme.accent;
      const [f1x, f1y] = w2s(c, 0);
      const [f2x, f2y] = w2s(-c, 0);
      ctx.beginPath();
      ctx.arc(f1x, f1y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(f2x, f2y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (formula.id === 'hyperbola') {
      const [left, right] = sampleHyperbola(params);
      drawPath(left, theme.curve, theme.curveWidth);
      drawPath(right, theme.curve, theme.curveWidth);
      ctx.strokeStyle = theme.accent;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      const slope = params.b / params.a;
      const [ax1, ay1] = w2s(xMin, slope * xMin);
      const [ax2, ay2] = w2s(xMax, slope * xMax);
      const [bx1, by1] = w2s(xMin, -slope * xMin);
      const [bx2, by2] = w2s(xMax, -slope * xMax);
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (formula.id === 'triangle') {
      const c = params.c, b = params.b, a = params.a;
      const cosA = (b * b + c * c - a * a) / (2 * b * c);
      const Ax = b * cosA;
      const Ay = b * Math.sqrt(Math.max(0, 1 - cosA * cosA));
      const cx = (0 + c + Ax) / 3;
      const cy = (0 + 0 + Ay) / 3;
      const pts: Pt[] = [
        [0 - cx, 0 - cy],
        [c - cx, 0 - cy],
        [Ax - cx, Ay - cy],
        [0 - cx, 0 - cy],
      ];
      drawPath(pts, theme.curve, theme.curveWidth);
      ctx.fillStyle = theme.axisText;
      ctx.font = theme.labelFont;
      const labels = ['B', 'C', 'A'];
      pts.slice(0, 3).forEach(([x, y], i) => {
        const [sx, sy] = w2s(x, y);
        ctx.fillText(labels[i], sx + 8, sy + 4);
      });
    }

    if (hover) {
      const [sx, sy] = w2s(hover.x, hover.y);
      ctx.strokeStyle = theme.hoverLine;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      const text = `(${hover.x.toFixed(2)}, ${hover.y.toFixed(2)})`;
      ctx.font = theme.axisFont;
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

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const drag = dragRef.current;
    if (drag) {
      const dx = sx - drag.sx;
      const dy = sy - drag.sy;
      setView(v => ({
        ...v,
        cx: drag.cx - dx / v.scale,
        cy: drag.cy + dy / v.scale,
      }));
      return;
    }
    const [wx, wy] = s2w(sx, sy);
    setHover({ x: wx, y: wy });
  };
  const onMouseLeave = () => {
    setHover(null);
    dragRef.current = null;
  };
  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    dragRef.current = {
      sx: e.clientX - rect.left,
      sy: e.clientY - rect.top,
      cx: view.cx,
      cy: view.cy,
    };
  };
  const onMouseUp = () => {
    dragRef.current = null;
  };

  // iPad touch — register native non-passive listeners so preventDefault works.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onTouchStart = (e: TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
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
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      if (e.touches.length === 1 && dragRef.current) {
        const drag = dragRef.current;
        const t0 = e.touches[0];
        const sx = t0.clientX - rect.left, sy = t0.clientY - rect.top;
        const dx = sx - drag.sx;
        const dy = sy - drag.sy;
        setView(v => ({
          ...v,
          cx: drag.cx - dx / v.scale,
          cy: drag.cy + dy / v.scale,
        }));
        const [wx, wy] = s2w(sx, sy);
        setHover({ x: wx, y: wy });
      } else if (e.touches.length === 2 && pinchRef.current) {
        const t0 = e.touches[0], t1 = e.touches[1];
        const dx = t0.clientX - t1.clientX, dy = t0.clientY - t1.clientY;
        const dist = Math.hypot(dx, dy);
        const ratio = dist / pinchRef.current.dist;
        const startScale = pinchRef.current.scale;
        setView(v => ({ ...v, scale: Math.max(8, Math.min(120, startScale * ratio)) }));
      }
    };
    const onTouchEnd = () => {
      dragRef.current = null;
      pinchRef.current = null;
      setTimeout(() => setHover(null), 1500);
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    canvas.addEventListener('touchcancel', onTouchEnd);
    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [view, s2w]);

  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const [wx, wy] = s2w(sx, sy);
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    setView(v => {
      const newScale = Math.max(8, Math.min(120, v.scale * factor));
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
      onWheel={onWheel}
      style={{
        display: 'block',
        cursor: dragRef.current ? 'grabbing' : 'crosshair',
        borderRadius: theme.canvasRadius,
        touchAction: 'none',
      }}
    />
  );
}
