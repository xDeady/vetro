import React, { useCallback } from 'react';
import { GripHorizontal, RotateCcw } from 'lucide-react';
import { DEFAULT_ITEM } from './layoutConstants';
import './LayoutItem.css';

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

const LayoutItem = ({ label, item, onChange, onReset, isEditMode, children, wrapperRef }) => {
  const { x = 0, y = 0, width = 100, scale = 1 } = item || DEFAULT_ITEM;

  const wrapStyle = {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    width: `${width}%`,
    marginLeft: 'auto',
    marginRight: 'auto',
    transformOrigin: 'top center',
    position: 'relative',
    flexShrink: 0,
  };

  const startDrag = useCallback((e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const ox = e.clientX - x, oy = e.clientY - y;
    const move = (ev) => onChange({ x: ev.clientX - ox, y: ev.clientY - oy });
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }, [x, y, onChange]);

  const startResizeRight = useCallback((e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sw = width;
    const ww = wrapperRef.current?.offsetWidth || 1100;
    const move = (ev) => onChange({ width: clamp(sw + (ev.clientX - sx) / ww * 200, 20, 150) });
    const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }, [width, wrapperRef, onChange]);

  const startResizeLeft = useCallback((e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sw = width;
    const ww = wrapperRef.current?.offsetWidth || 1100;
    const move = (ev) => onChange({ width: clamp(sw + (sx - ev.clientX) / ww * 200, 20, 150) });
    const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }, [width, wrapperRef, onChange]);

  const startScale = useCallback((e) => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, ss = scale;
    const move = (ev) => onChange({ scale: clamp(ss + (ev.clientX - sx) / 300, 0.3, 2) });
    const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }, [scale, onChange]);

  if (!isEditMode) return <div style={wrapStyle}>{children}</div>;

  return (
    <div style={wrapStyle} className="layout-item layout-item--editing">
      <div className="layout-item__handle" onMouseDown={startDrag}>
        <GripHorizontal size={13} className="layout-item__grip" />
        <span className="layout-item__label">{label}</span>
        <span className="layout-item__hint">{Math.round(width)}% · {scale.toFixed(2)}×</span>
        <button
          className="layout-item__reset-btn"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onReset(); }}
          title="Reset element"
        >
          <RotateCcw size={11} />
        </button>
      </div>

      <div className="layout-item__resize layout-item__resize--left"  onMouseDown={startResizeLeft}>◁</div>
      <div className="layout-item__resize layout-item__resize--right" onMouseDown={startResizeRight}>▷</div>
      <div className="layout-item__scale-handle" onMouseDown={startScale} title="Drag right to scale up" />

      <div className="layout-item__content">{children}</div>
    </div>
  );
};

export default LayoutItem;
