import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'

export interface VirtualSongListProps<T> {
  items: readonly T[]
  rowHeight?: number | undefined
  overscan?: number | undefined
  as?: 'div' | 'ul' | undefined
  className?: string | undefined
  style?: CSSProperties | undefined
  role?: string | undefined
  ariaLabel?: string | undefined
  renderItem: (item: T, index: number) => ReactNode
}

/**
 * Lista virtualizada sin dependencias externas para catálogos grandes de canciones:
 * mantiene en el DOM únicamente las filas visibles + margen (`overscan`), evitando
 * miles de nodos en PCs de bajos recursos. En JSDOM (`clientHeight === 0`) conserva
 * compatibilidad completa con pruebas unitarias.
 */
export function VirtualSongList<T>({
  items,
  rowHeight = 36,
  overscan = 8,
  as = 'div',
  className = 'hly-scroll-area',
  style,
  role,
  ariaLabel,
  renderItem
}: VirtualSongListProps<T>) {
  const containerRef = useRef<HTMLDivElement & HTMLUListElement>(null)
  const [viewport, setViewport] = useState<{ scrollTop: number; height: number }>({
    scrollTop: 0,
    height: 0
  })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const syncHeight = (): void => {
      const nextH = el.clientHeight
      setViewport((prev) => (prev.height === nextH ? prev : { ...prev, height: nextH }))
    }

    syncHeight()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(syncHeight)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const totalCount = items.length
  const hasMeasuredViewport = viewport.height > 0

  let startIndex = 0
  let endIndex = totalCount

  if (hasMeasuredViewport) {
    const maxScroll = Math.max(0, totalCount * rowHeight - viewport.height)
    const clampedScrollTop = Math.min(viewport.scrollTop, maxScroll)
    startIndex = Math.max(0, Math.floor(clampedScrollTop / rowHeight) - overscan)
    endIndex = Math.min(
      totalCount,
      Math.ceil((clampedScrollTop + viewport.height) / rowHeight) + overscan
    )
  } else if (totalCount > 100) {
    endIndex = 100
  }

  const topSpacerHeight = hasMeasuredViewport ? startIndex * rowHeight : 0
  const bottomSpacerHeight = hasMeasuredViewport
    ? Math.max(0, (totalCount - endIndex) * rowHeight)
    : 0
  const visibleSlice = items.slice(startIndex, endIndex)

  const handleScroll = (): void => {
    const el = containerRef.current
    if (!el) return
    const nextScrollTop = el.scrollTop
    setViewport((prev) => {
      if (Math.abs(prev.scrollTop - nextScrollTop) < rowHeight) return prev
      return { ...prev, scrollTop: nextScrollTop }
    })
  }

  if (as === 'ul') {
    return (
      <ul
        ref={containerRef}
        className={className}
        style={style}
        role={role}
        aria-label={ariaLabel}
        onScroll={handleScroll}
      >
        {topSpacerHeight > 0 && (
          <li aria-hidden="true" style={{ height: topSpacerHeight, flexShrink: 0 }} />
        )}
        {visibleSlice.map((item, offset) => renderItem(item, startIndex + offset))}
        {bottomSpacerHeight > 0 && (
          <li aria-hidden="true" style={{ height: bottomSpacerHeight, flexShrink: 0 }} />
        )}
      </ul>
    )
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={style}
      role={role}
      aria-label={ariaLabel}
      onScroll={handleScroll}
    >
      {topSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: topSpacerHeight, flexShrink: 0 }} />
      )}
      {visibleSlice.map((item, offset) => renderItem(item, startIndex + offset))}
      {bottomSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: bottomSpacerHeight, flexShrink: 0 }} />
      )}
    </div>
  )
}
