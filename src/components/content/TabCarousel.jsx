import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import TabCard from './TabCard';
import './TabCarousel.css';

const DURATIONS = {
  swipe:   300,
  vortex:  650,
  fade:    420,
  zoom:    500,
  cube:    580,
  depth:   540,
  flip:    560,
  slideUp: 480,
};

const TabCarousel = ({ tabs, activeTab, onTabChange, animation = 'fade', direction = 'next', extraContent, widgetContent, dashboardContent }) => {
  const [anim, setAnim] = useState({ current: activeTab, outgoing: null, dir: 'next', seq: 0 });
  const timerRef   = useRef(null);
  const animRef    = useRef(anim);
  const dirRef     = useRef(direction);
  const touchStart = useRef(0);
  const enterRef   = useRef(null);
  const exitRef    = useRef(null);

  useEffect(() => { animRef.current = anim; });
  useEffect(() => { dirRef.current = direction; });

  const activeIndex = tabs.findIndex(t => t.id === activeTab?.id);

  useEffect(() => {
    if (!activeTab) return;
    const prev = animRef.current;
    if (activeTab.id === prev.current?.id) return;

    clearTimeout(timerRef.current);
    setAnim({ current: activeTab, outgoing: prev.current, dir: dirRef.current, seq: prev.seq + 1 });

    timerRef.current = setTimeout(
      () => setAnim(s => ({ ...s, outgoing: null })),
      (DURATIONS[animation] ?? 420) + (animation === 'swipe' ? 50 : 0),
    );
    return () => clearTimeout(timerRef.current);
  }, [activeTab?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Swipe: JS-driven translation (reflow trick guarantees no one-frame flash) ──
  useLayoutEffect(() => {
    if (!anim.outgoing || animation !== 'swipe') return;

    const dur  = DURATIONS.swipe;
    const next = anim.dir === 'next';

    const enterEl = enterRef.current;
    if (enterEl) {
      enterEl.style.transition = 'none';
      enterEl.style.transform  = `translateX(${next ? '100%' : '-100%'})`;
      void enterEl.offsetWidth;                             // commit start position
      enterEl.style.transition = `transform ${dur}ms cubic-bezier(0.4, 0, 0.6, 1)`;
      enterEl.style.transform  = 'translateX(0)';
    }

    const exitEl = exitRef.current;
    if (exitEl) {
      exitEl.style.transition = 'none';
      exitEl.style.transform  = 'translateX(0)';
      void exitEl.offsetWidth;
      exitEl.style.transition = `transform ${dur}ms cubic-bezier(0.4, 0, 0.6, 1)`;
      exitEl.style.transform  = `translateX(${next ? '-100%' : '100%'})`;
    }
  }, [anim.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTouchStart = useCallback((e) => {
    touchStart.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e) => {
    const diff     = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) < 50) return;
    const delta    = diff > 0 ? 1 : -1;
    const newIndex = Math.max(0, Math.min(tabs.length - 1, activeIndex + delta));
    if (newIndex !== activeIndex) onTabChange(tabs[newIndex]);
  }, [activeIndex, tabs, onTabChange]);

  const dur      = DURATIONS[animation] ?? 420;
  const animating = anim.outgoing !== null;
  // anim.current can lag behind activeTab when the same tab's config was edited
  // (e.g. a widgetId assigned in settings) — always render the freshest object.
  const displayedTab = activeTab && anim.current?.id === activeTab.id ? activeTab : anim.current;
  const isSwipe  = animation === 'swipe';
  // For NEXT: exit slide renders LAST (on top) — old tab slides away on top, new tab revealed beneath.
  // For PREV: enter slide renders LAST (on top) — new tab sweeps in on top of old tab.
  // This matches iOS/macOS navigation semantics and removes the "hitting wall" perception for NEXT.
  const swipeNext = isSwipe && animating && anim.dir === 'next';

  const exitSlide = animating ? (
    <div
      ref={isSwipe ? exitRef : null}
      key={`slide-${anim.seq - 1}`}
      className={`tab-carousel__slide${!isSwipe ? ` exit-${anim.dir}` : ''}`}
    >
      <TabCard tab={anim.outgoing} isActive={isSwipe} extraContent={extraContent} widgetContent={widgetContent} dashboardContent={dashboardContent} />
    </div>
  ) : null;

  const enterSlide = displayedTab ? (
    <div
      ref={isSwipe ? enterRef : null}
      key={`slide-${anim.seq}`}
      className={`tab-carousel__slide${animating && !isSwipe ? ` enter-${anim.dir}` : ''}`}
    >
      <TabCard tab={displayedTab} isActive={true} extraContent={extraContent} widgetContent={widgetContent} dashboardContent={dashboardContent} />
    </div>
  ) : null;

  return (
    <div
      className={`tab-carousel${isSwipe && animating ? ' tab-carousel--swiping' : ''}`}
      data-anim={animation}
      style={{ '--anim-dur': `${dur}ms` }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {swipeNext ? enterSlide : exitSlide}
      {swipeNext ? exitSlide : enterSlide}
    </div>
  );
};

export default TabCarousel;
