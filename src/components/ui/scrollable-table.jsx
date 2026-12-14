"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const THUMB_WIDTH = 32;

export default function ScrollableTable({ children, className = "", footer = null }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const [dimensions, setDimensions] = useState({
    contentWidth: 0,
    viewportWidth: 0,
    scrollLeft: 0,
  });

  const hasOverflow = dimensions.contentWidth > dimensions.viewportWidth + 1;
  const maxScroll = Math.max(0, dimensions.contentWidth - dimensions.viewportWidth);
  const thumbWidth = Math.min(THUMB_WIDTH, dimensions.viewportWidth);
  const thumbRange = Math.max(0, dimensions.viewportWidth - thumbWidth);
  const thumbLeft = maxScroll
    ? (dimensions.scrollLeft / maxScroll) * thumbRange
    : 0;

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const table = viewport?.querySelector("table");
    if (!viewport || !table) return;

    const next = {
      contentWidth: Math.max(viewport.scrollWidth, table.scrollWidth),
      viewportWidth: viewport.clientWidth,
      scrollLeft: viewport.scrollLeft,
    };

    setDimensions((current) =>
      current.contentWidth === next.contentWidth &&
      current.viewportWidth === next.viewportWidth &&
      current.scrollLeft === next.scrollLeft
        ? current
        : next,
    );
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const table = viewport?.querySelector("table");
    if (!viewport || !table) return undefined;

    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(viewport);
    resizeObserver.observe(table);

    const mutationObserver = new MutationObserver(measure);
    mutationObserver.observe(table, { childList: true, subtree: true });

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [measure]);

  function updateScroll(scrollLeft) {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const nextScroll = Math.max(0, Math.min(maxScroll, scrollLeft));
    viewport.scrollLeft = nextScroll;
    setDimensions((current) => ({ ...current, scrollLeft: nextScroll }));
  }

  function getThumbLeft(clientX, pointerOffset) {
    const track = trackRef.current;
    if (!track || !thumbRange) return 0;

    const rect = track.getBoundingClientRect();
    return Math.max(0, Math.min(thumbRange, clientX - rect.left - pointerOffset));
  }

  function handlePointerDown(event) {
    if (!hasOverflow || !trackRef.current) return;

    const isThumb = event.target === event.currentTarget.firstElementChild;
    const pointerOffset = isThumb
      ? event.clientX - trackRef.current.getBoundingClientRect().left - thumbLeft
      : thumbWidth / 2;

    dragRef.current = { pointerId: event.pointerId, pointerOffset };
    event.currentTarget.setPointerCapture(event.pointerId);

    const left = getThumbLeft(event.clientX, pointerOffset);
    updateScroll(maxScroll && thumbRange ? (left / thumbRange) * maxScroll : 0);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const left = getThumbLeft(event.clientX, drag.pointerOffset);
    updateScroll(maxScroll && thumbRange ? (left / thumbRange) * maxScroll : 0);
  }

  function handlePointerEnd(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKeyDown(event) {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const step = Math.max(40, dimensions.viewportWidth * 0.15);
    if (event.key === "ArrowRight") updateScroll(viewport.scrollLeft + step);
    else if (event.key === "ArrowLeft") updateScroll(viewport.scrollLeft - step);
    else if (event.key === "Home") updateScroll(0);
    else if (event.key === "End") updateScroll(maxScroll);
    else return;

    event.preventDefault();
  }

  function handleTableScroll() {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setDimensions((current) => ({
      ...current,
      scrollLeft: viewport.scrollLeft,
    }));
  }

  return (
    <>
      <div
        ref={viewportRef}
        onScroll={handleTableScroll}
        className={`table-scroll-viewport w-full ${className}`}
      >
        {children}
      </div>
      {hasOverflow ? (
        <div
          ref={trackRef}
          className="table-overflow-indicator"
          role="scrollbar"
          aria-label="Scroll table horizontally"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={Math.round(maxScroll)}
          aria-valuenow={Math.round(dimensions.scrollLeft)}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
        >
          <div
            className="table-overflow-thumb"
            style={{ left: `${thumbLeft}px`, width: `${thumbWidth}px` }}
          />
        </div>
      ) : null}
      {footer}
      {!hasOverflow ? (
        <div aria-hidden="true" className="table-overflow-divider" />
      ) : null}
    </>
  );
}
