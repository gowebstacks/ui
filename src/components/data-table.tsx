'use client'

import {
  ArrowDownUp,
  Check,
  ChevronDown,
  ChevronUp,
  Columns3,
  Eye,
  EyeOff,
  Filter,
  GripVertical,
  LayoutList,
  Plus,
  Rows3,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

import { TextLink } from './button'
import { Pill, type PillTone } from './pill'
import { Skeleton } from './skeleton'
import { useOriginPortalContainer } from './use-portal-container'
import { createPortal } from 'react-dom'

type SortRule = { id: string; columnKey: string; dir: 'asc' | 'desc' }

export type Column<T> = {
  key: string
  header: string
  value: (row: T) => string
  sortable?: boolean
  filter?: 'search' | 'select'
  kind?: 'text' | 'link' | 'pill'
  icon?: ReactNode
  cell?: (row: T) => ReactNode
}

export type CellMarker = {
  tone: 'warning' | 'info' | 'danger'
  label?: string
  onClick?: () => void
  /** Content shown in a popover when the user hovers the cell. */
  hoverContent?: ReactNode
}

export type BulkAction = {
  id: string
  label: string
  icon?: ReactNode
  /** Visual treatment. `danger` uses the red/destructive style. */
  variant?: 'default' | 'danger'
  /** Receives the currently selected row keys. Clear the selection in the
   *  handler (via `onSelectedKeysChange`) if the rows are now gone. */
  onClick: (selectedKeys: Set<string>) => void
}

type Operator =
  | 'equal_to'
  | 'not_equal_to'
  | 'contains'
  | 'contains_any_of'
  | 'does_not_contain'
  | 'does_not_contain_any_of'
  | 'is_empty'
  | 'is_not_empty'

type FilterRule = { id: string; columnKey: string; operator: Operator; value: string }

const OPERATORS: { id: Operator; label: string; needsValue: boolean }[] = [
  { id: 'equal_to', label: 'equal to', needsValue: true },
  { id: 'not_equal_to', label: 'not equal to', needsValue: true },
  { id: 'contains', label: 'contains', needsValue: true },
  { id: 'contains_any_of', label: 'contains any of', needsValue: true },
  { id: 'does_not_contain', label: 'does not contain', needsValue: true },
  { id: 'does_not_contain_any_of', label: 'does not contain any of', needsValue: true },
  { id: 'is_empty', label: 'is empty', needsValue: false },
  { id: 'is_not_empty', label: 'is not empty', needsValue: false },
]

const OPERATOR_LABEL: Record<Operator, string> = Object.fromEntries(
  OPERATORS.map((op) => [op.id, op.label]),
) as Record<Operator, string>

const PILL: Record<string, { tone: PillTone; label: string }> = {
  done: { tone: 'success', label: 'Done' },
  running: { tone: 'info', label: 'Running' },
  failed: { tone: 'danger', label: 'Failed' },
  queued: { tone: 'neutral', label: 'Queued' },
  critical: { tone: 'danger', label: 'Critical' },
  attention: { tone: 'warning', label: 'Attention' },
  plan: { tone: 'info', label: 'Plan' },
  new: { tone: 'info', label: 'New' },
  changed: { tone: 'warning', label: 'Changed' },
  unchanged: { tone: 'neutral', label: 'Unchanged' },
  clear: { tone: 'success', label: 'No gap' },
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  loading = false,
  empty = 'Nothing matches.',
  toolbar,
  onRowsChange,
  fullBleed = false,
  showRowNumbers = false,
  truncate,
  enableToolbarControls = false,
  viewName = 'Default View',
  toolbarAlign = 'default',
  onColumnRename,
  onColumnAdd,
  onColumnRemove,
  virtualized = false,
  estimatedRowHeight = 40,
  virtualizedMaxHeight = 600,
  selectable = false,
  selectedKeys,
  onSelectedKeysChange,
  bulkActions,
  cellSelection = false,
  onCellContextMenu,
  cellMarker,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  caption: string
  loading?: boolean
  empty?: string
  toolbar?: ReactNode
  onRowsChange?: (rows: T[]) => void
  fullBleed?: boolean
  showRowNumbers?: boolean
  truncate?: number
  /** Turns on the Sculptor-style left-aligned toolbar strip (Views / Columns / Rows / Filter / Sort / Search). */
  enableToolbarControls?: boolean
  viewName?: string
  /** "left" switches the plain toolbar from space-between to flex-start; "right" to flex-end. Ignored when enableToolbarControls is true. */
  toolbarAlign?: 'default' | 'left' | 'right'
  /** Enables inline-rename in the Columns popover. Pass a handler that commits the new label. */
  onColumnRename?: (key: string, label: string) => void
  /** Enables the "Add column" affordance in the Columns popover. */
  onColumnAdd?: () => void
  /** Enables a per-row remove button in the Columns popover. Only rows whose key returns true are removable. */
  onColumnRemove?: (key: string) => void
  /** Turns on row virtualization. Only visible rows mount — big win for tables with many rows + heavy cells (dropdowns). */
  virtualized?: boolean
  /** Rough px height per row. Used by the virtualizer to size the scroll area before measuring. */
  estimatedRowHeight?: number
  /** Px cap on the scrollable viewport when virtualized. */
  virtualizedMaxHeight?: number
  /** Turns on the row-selection column: header "select all" with indeterminate state + per-row hover-to-reveal checkbox. Implies showRowNumbers. */
  selectable?: boolean
  /** Controlled selected row keys. When provided, the parent owns selection; otherwise DataTable keeps it in local state. */
  selectedKeys?: Set<string>
  /** Called whenever selection changes. Receives a fresh Set. */
  onSelectedKeysChange?: (keys: Set<string>) => void
  /** Actions to expose when one or more rows are selected. When present and
   *  the selection is non-empty, a bar appears above the table showing the
   *  count, each action as a button, and a Clear-selection control. */
  bulkActions?: BulkAction[]
  /** Click to select a cell. Shift-click or click + drag extends the rectangular range. */
  cellSelection?: boolean
  /** Right-click on a cell. Receives the row, the column, and the native event (already with preventDefault available). */
  onCellContextMenu?: (row: T, column: Column<T>, event: ReactMouseEvent<HTMLTableCellElement>) => void
  /** Returns a corner marker spec for a given cell, or null. Used by features like comment-indicator triangles. */
  cellMarker?: (row: T, column: Column<T>) => CellMarker | null
}) {
  const [rules, setRules] = useState<FilterRule[]>([])
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null)
  const [menuKey, setMenuKey] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [hoverPreview, setHoverPreview] = useState<{ rect: DOMRect; content: ReactNode } | null>(null)
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const portalContainer = useOriginPortalContainer()

  const openHover = useCallback((rect: DOMRect, content: ReactNode) => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current)
      hoverCloseTimer.current = null
    }
    setHoverPreview({ rect, content })
  }, [])

  const scheduleHoverClose = useCallback(() => {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current)
    hoverCloseTimer.current = setTimeout(() => setHoverPreview(null), 120)
  }, [])

  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current)
    }
  }, [])

  // Toolbar controls state
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [rowStart, setRowStart] = useState(0)
  const [rowLimit, setRowLimit] = useState<number | null>(null)
  const [sortRules, setSortRules] = useState<SortRule[]>([])
  const [openPopover, setOpenPopover] = useState<null | 'views' | 'columns' | 'rows' | 'filter' | 'sort' | 'search'>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({})

  const startColumnResize = (key: string, event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    const startX = event.clientX
    const th = (event.currentTarget.closest('th') as HTMLElement | null)
    const startWidth = columnWidths[key] ?? th?.getBoundingClientRect().width ?? 180
    const onMove = (move: MouseEvent) => {
      const diff = move.clientX - startX
      const next = Math.max(80, Math.round(startWidth + diff))
      setColumnWidths((current) => ({ ...current, [key]: next }))
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }

  useEffect(() => {
    if (!openPopover) return
    const onDown = (event: MouseEvent) => {
      if (!popoverRef.current) return
      if (popoverRef.current.contains(event.target as Node)) return
      // Clicks on the control button that opens a popover are handled by that button's onClick
      const target = event.target as HTMLElement
      if (target.closest('.origin-control-btn')) return
      setOpenPopover(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [openPopover])

  const visibleColumns = useMemo(
    () => columns.filter((column) => !hiddenColumns.has(column.key)),
    [columns, hiddenColumns],
  )

  useEffect(() => {
    if (!menuKey) return
    const onDown = (event: MouseEvent) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(event.target as Node)) setMenuKey(null)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [menuKey])

  const defaultOperator = (columnKey: string): Operator => {
    const column = columns.find((entry) => entry.key === columnKey)
    return column?.filter === 'select' ? 'equal_to' : 'contains'
  }

  const addFilter = (columnKey: string) => {
    setRules((current) => [
      ...current,
      { id: `rule-${Date.now()}-${current.length}`, columnKey, operator: defaultOperator(columnKey), value: '' },
    ])
    setMenuKey(null)
  }

  const updateRule = (id: string, patch: Partial<FilterRule>) => {
    setRules((current) => current.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)))
  }

  const removeRule = (id: string) => {
    setRules((current) => current.filter((rule) => rule.id !== id))
  }

  const clearRules = () => setRules([])

  const filtered = useMemo(() => {
    const trimmedQuery = searchQuery.trim().toLowerCase()
    let next = rows.filter((row) =>
      rules.every((rule) => {
        const column = columns.find((entry) => entry.key === rule.columnKey)
        if (!column) return true
        const value = column.value(row) ?? ''
        return applyOperator(value, rule.operator, rule.value)
      }),
    )
    if (trimmedQuery.length > 0) {
      next = next.filter((row) =>
        visibleColumns.some((column) => (column.value(row) ?? '').toLowerCase().includes(trimmedQuery)),
      )
    }
    const compareBy = (column: Column<T>, dir: 'asc' | 'desc') => (a: T, b: T) => {
      const left = column.value(a)
      const right = column.value(b)
      const leftNumber = Number(left)
      const rightNumber = Number(right)
      const numeric = left.trim() !== '' && right.trim() !== '' && Number.isFinite(leftNumber) && Number.isFinite(rightNumber)
      const result = numeric ? leftNumber - rightNumber : left.localeCompare(right, undefined, { numeric: true })
      return dir === 'asc' ? result : -result
    }
    const activeSortRules = sortRules.length > 0
      ? sortRules
      : sort
        ? [{ id: 'single', columnKey: sort.key, dir: sort.dir }]
        : []
    if (activeSortRules.length > 0) {
      next = [...next].sort((a, b) => {
        for (const rule of activeSortRules) {
          const column = columns.find((entry) => entry.key === rule.columnKey)
          if (!column) continue
          const result = compareBy(column, rule.dir)(a, b)
          if (result !== 0) return result
        }
        return 0
      })
    }
    return next
  }, [columns, rules, rows, sort, sortRules, searchQuery, visibleColumns])

  const paged = useMemo(() => {
    if (!enableToolbarControls) return filtered
    const start = Math.max(0, Math.min(rowStart, filtered.length))
    const end = rowLimit != null && rowLimit > 0 ? Math.min(filtered.length, start + rowLimit) : filtered.length
    return filtered.slice(start, end)
  }, [enableToolbarControls, filtered, rowLimit, rowStart])

  useEffect(() => {
    onRowsChange?.(filtered)
  }, [filtered, onRowsChange])

  const toggleSort = (key: string) => {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: 'asc' }
      return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
    })
  }

  const showIndex = showRowNumbers || selectable
  const totalColumns = visibleColumns.length + (showIndex ? 1 : 0)

  // ---- Row selection ----
  const [internalSelected, setInternalSelected] = useState<Set<string>>(new Set())
  const effectiveSelected = selectedKeys ?? internalSelected
  const commitSelection = (next: Set<string>) => {
    if (selectedKeys === undefined) setInternalSelected(next)
    onSelectedKeysChange?.(next)
  }
  const lastAnchorKeyRef = useRef<string | null>(null)
  const toggleRow = (key: string, shift: boolean, orderedKeys: string[]) => {
    const next = new Set(effectiveSelected)
    if (shift && lastAnchorKeyRef.current) {
      const a = orderedKeys.indexOf(lastAnchorKeyRef.current)
      const b = orderedKeys.indexOf(key)
      if (a !== -1 && b !== -1) {
        const [from, to] = a < b ? [a, b] : [b, a]
        const shouldSelect = !effectiveSelected.has(key)
        for (let i = from; i <= to; i += 1) {
          const k = orderedKeys[i]!
          if (shouldSelect) next.add(k)
          else next.delete(k)
        }
        commitSelection(next)
        return
      }
    }
    if (next.has(key)) next.delete(key)
    else next.add(key)
    lastAnchorKeyRef.current = key
    commitSelection(next)
  }
  const toggleAll = (orderedKeys: string[]) => {
    if (orderedKeys.length === 0) return
    const allSelected = orderedKeys.every((k) => effectiveSelected.has(k))
    if (allSelected) {
      const next = new Set(effectiveSelected)
      for (const k of orderedKeys) next.delete(k)
      commitSelection(next)
    } else {
      const next = new Set(effectiveSelected)
      for (const k of orderedKeys) next.add(k)
      commitSelection(next)
    }
    lastAnchorKeyRef.current = orderedKeys[orderedKeys.length - 1]!
  }

  // ---- Cell range selection ----
  type CellRange = { anchorRow: number; anchorCol: number; focusRow: number; focusCol: number }
  const [cellRange, setCellRange] = useState<CellRange | null>(null)
  const draggingRef = useRef(false)
  const startCellSelection = (rowIndex: number, colIndex: number, shift: boolean) => {
    if (!cellSelection) return
    draggingRef.current = true
    if (shift && cellRange) {
      setCellRange({ ...cellRange, focusRow: rowIndex, focusCol: colIndex })
    } else {
      setCellRange({ anchorRow: rowIndex, anchorCol: colIndex, focusRow: rowIndex, focusCol: colIndex })
    }
  }
  const extendCellSelection = (rowIndex: number, colIndex: number) => {
    if (!cellSelection || !draggingRef.current || !cellRange) return
    setCellRange({ ...cellRange, focusRow: rowIndex, focusCol: colIndex })
  }
  useEffect(() => {
    if (!cellSelection) return
    const stop = () => {
      draggingRef.current = false
    }
    window.addEventListener('mouseup', stop)
    return () => window.removeEventListener('mouseup', stop)
  }, [cellSelection])
  const isCellSelected = (rowIndex: number, colIndex: number): boolean => {
    if (!cellRange) return false
    const [rA, rB] = cellRange.anchorRow < cellRange.focusRow
      ? [cellRange.anchorRow, cellRange.focusRow]
      : [cellRange.focusRow, cellRange.anchorRow]
    const [cA, cB] = cellRange.anchorCol < cellRange.focusCol
      ? [cellRange.anchorCol, cellRange.focusCol]
      : [cellRange.focusCol, cellRange.anchorCol]
    return rowIndex >= rA && rowIndex <= rB && colIndex >= cA && colIndex <= cB
  }

  const canTruncate = typeof truncate === 'number' && truncate > 0 && paged.length > truncate
  const displayed = canTruncate && !expanded ? paged.slice(0, truncate) : paged

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const virtualizer = useVirtualizer({
    count: virtualized ? displayed.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => estimatedRowHeight,
    overscan: 8,
  })
  const virtualItems = virtualized ? virtualizer.getVirtualItems() : []
  const virtualTotalSize = virtualized ? virtualizer.getTotalSize() : 0
  const virtualPadTop = virtualized && virtualItems.length > 0 ? virtualItems[0]!.start : 0
  const virtualPadBottom = virtualized && virtualItems.length > 0
    ? virtualTotalSize - virtualItems[virtualItems.length - 1]!.end
    : 0
  const toggleColumn = (key: string) => {
    setHiddenColumns((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }
  const togglePopover = (name: typeof openPopover) => setOpenPopover((current) => (current === name ? null : name))

  const pagedKeys = useMemo(() => paged.map((row) => rowKey(row)), [paged, rowKey])
  const selectedCount = useMemo(
    () => pagedKeys.reduce((n, k) => n + (effectiveSelected.has(k) ? 1 : 0), 0),
    [pagedKeys, effectiveSelected],
  )
  const allSelected = selectable && pagedKeys.length > 0 && selectedCount === pagedKeys.length
  const someSelected = selectable && selectedCount > 0 && !allSelected
  const selectAllRef = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someSelected
  }, [someSelected])

  return (
    <div className={fullBleed ? 'origin-table-outer is-fullbleed' : 'origin-table-outer'}>
      {hoverPreview && portalContainer
        ? createPortal(
            <CellHoverCard rect={hoverPreview.rect} onEnter={openHover} onLeave={scheduleHoverClose}>
              {hoverPreview.content}
            </CellHoverCard>,
            portalContainer,
          )
        : null}
      {enableToolbarControls ? (
        <div className="origin-toolbar is-left">
          <div className="origin-toolbar-controls" ref={popoverRef}>
            <ControlButton
              icon={<LayoutList size={14} strokeWidth={1.75} />}
              label={viewName}
              active={openPopover === 'views'}
              onClick={() => togglePopover('views')}
            />
            {openPopover === 'views' ? <ViewsPopover viewName={viewName} /> : null}
            <ControlButton
              icon={<Columns3 size={14} strokeWidth={1.75} />}
              label={`${visibleColumns.length}/${columns.length} columns`}
              active={openPopover === 'columns'}
              onClick={() => togglePopover('columns')}
            />
            {openPopover === 'columns' ? (
              <ColumnsPopover
                columns={columns}
                hidden={hiddenColumns}
                onToggle={toggleColumn}
                onRename={onColumnRename}
                onAdd={onColumnAdd}
                onRemove={onColumnRemove}
              />
            ) : null}
            <ControlButton
              icon={<Rows3 size={14} strokeWidth={1.75} />}
              label={`${paged.length}/${filtered.length} rows`}
              active={openPopover === 'rows'}
              onClick={() => togglePopover('rows')}
            />
            {openPopover === 'rows' ? (
              <RowsPopover
                rowStart={rowStart}
                rowLimit={rowLimit}
                onSave={(nextStart, nextLimit) => {
                  setRowStart(nextStart)
                  setRowLimit(nextLimit)
                  setOpenPopover(null)
                }}
                onShowAll={() => {
                  setRowStart(0)
                  setRowLimit(null)
                  setOpenPopover(null)
                }}
              />
            ) : null}
            <ControlButton
              icon={<Filter size={14} strokeWidth={1.75} />}
              label=""
              ariaLabel="Filter"
              active={openPopover === 'filter' || rules.length > 0}
              onClick={() => togglePopover('filter')}
            />
            {openPopover === 'filter' ? (
              <FiltersPopover
                hasRules={rules.length > 0}
                onAdd={() => {
                  const firstFilterable = columns.find((column) => column.filter !== undefined)
                  addFilter(firstFilterable?.key ?? columns[0]?.key ?? '')
                  setOpenPopover(null)
                }}
                onClear={() => {
                  clearRules()
                  setOpenPopover(null)
                }}
              />
            ) : null}
            <ControlButton
              icon={<ArrowDownUp size={14} strokeWidth={1.75} />}
              label=""
              ariaLabel="Sort"
              active={openPopover === 'sort' || sortRules.length > 0}
              onClick={() => togglePopover('sort')}
            />
            {openPopover === 'sort' ? (
              <SortPopover
                columns={columns}
                rules={sortRules}
                onAdd={() => {
                  const firstSortable = columns.find((column) => column.sortable)
                  setSortRules((current) => [
                    ...current,
                    { id: `sort-${Date.now()}-${current.length}`, columnKey: firstSortable?.key ?? columns[0]?.key ?? '', dir: 'asc' },
                  ])
                }}
                onUpdate={(id, patch) =>
                  setSortRules((current) => current.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)))
                }
                onRemove={(id) => setSortRules((current) => current.filter((rule) => rule.id !== id))}
              />
            ) : null}
            <ControlButton
              icon={<Search size={14} strokeWidth={1.75} />}
              label=""
              ariaLabel="Search"
              active={openPopover === 'search' || searchQuery.length > 0}
              onClick={() => togglePopover('search')}
            />
            {openPopover === 'search' ? (
              <SearchPopover query={searchQuery} onChange={setSearchQuery} />
            ) : null}
          </div>
          {toolbar ? <div className="origin-toolbar-actions">{toolbar}</div> : null}
        </div>
      ) : toolbar ? (
        <div className={`origin-toolbar${toolbarAlign === 'left' ? ' is-left' : toolbarAlign === 'right' ? ' is-right' : ''}`}>{toolbar}</div>
      ) : null}
      {rules.length > 0 ? (
        <FilterBar
          rules={rules}
          columns={columns}
          onUpdate={updateRule}
          onRemove={removeRule}
          onAdd={() => addFilter(columns.find((c) => c.filter !== undefined)?.key ?? columns[0]?.key ?? '')}
          onClear={clearRules}
        />
      ) : null}
      {selectable && bulkActions && bulkActions.length > 0 && effectiveSelected.size > 0 ? (
        <div className="origin-bulk-bar" role="toolbar" aria-label="Bulk actions">
          <span className="origin-bulk-bar-count">
            {effectiveSelected.size} selected
          </span>
          <div className="origin-bulk-bar-actions">
            {bulkActions.map((action) => (
              <button
                key={action.id}
                type="button"
                className={`origin-bulk-bar-btn${action.variant === 'danger' ? ' is-danger' : ''}`}
                onClick={() => action.onClick(new Set(effectiveSelected))}
              >
                {action.icon ? <span className="origin-bulk-bar-btn-icon" aria-hidden>{action.icon}</span> : null}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="origin-bulk-bar-clear"
            onClick={() => {
              const empty = new Set<string>()
              if (selectedKeys === undefined) setInternalSelected(empty)
              onSelectedKeysChange?.(empty)
            }}
            aria-label="Clear selection"
          >
            <X size={14} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      ) : null}
      <div
        ref={virtualized ? scrollRef : undefined}
        className={fullBleed ? 'origin-table-wrap is-fullbleed' : 'origin-table-wrap'}
        style={virtualized ? ({ maxHeight: virtualizedMaxHeight, overflowY: 'auto' } as CSSProperties) : undefined}
      >
        {loading && rows.length === 0 ? <div className="origin-panel-body"><Skeleton lines={5} /></div> : (
          <table className={fullBleed ? 'origin-table is-grid' : 'origin-table'}>
            <caption className="sr-only">{caption}</caption>
            <thead style={virtualized ? { position: 'sticky', top: 0, zIndex: 2, background: 'var(--origin-bg, var(--origin-surface))' } : undefined}>
              <tr>
                {showIndex ? (
                  <th scope="col" className={`origin-rownum${selectable ? ' origin-select-head' : ''}`} aria-label={selectable ? 'Select all' : 'Row'}>
                    {selectable ? (
                      <label className="origin-select-cell">
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          className="origin-select-check"
                          checked={allSelected}
                          onChange={() => toggleAll(pagedKeys)}
                          aria-label={allSelected ? 'Deselect all' : 'Select all'}
                        />
                      </label>
                    ) : null}
                  </th>
                ) : null}
                {visibleColumns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className="origin-table-th"
                    style={columnWidths[column.key] ? { width: columnWidths[column.key], minWidth: columnWidths[column.key] } : undefined}
                  >
                    <div
                      className="origin-th-resize"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Resize ${column.header}`}
                      onMouseDown={(event) => startColumnResize(column.key, event)}
                    />
                    <div className="origin-th">
                      {column.sortable ? (
                        <button className="origin-sort" type="button" onClick={() => toggleSort(column.key)}>
                          {column.icon ? <span className="origin-th-icon" aria-hidden>{column.icon}</span> : null}
                          <span>{column.header}</span>
                          {sort?.key === column.key ? <span aria-hidden>{sort.dir === 'asc' ? ' ↑' : ' ↓'}</span> : null}
                        </button>
                      ) : (
                        <span className="origin-th-label">
                          {column.icon ? <span className="origin-th-icon" aria-hidden>{column.icon}</span> : null}
                          <span>{column.header}</span>
                        </span>
                      )}
                      <button
                        className="origin-th-caret"
                        type="button"
                        aria-label={`${column.header} options`}
                        aria-expanded={menuKey === column.key}
                        onClick={() => setMenuKey((current) => (current === column.key ? null : column.key))}
                      >
                        <ChevronDown size={14} strokeWidth={1.75} aria-hidden />
                      </button>
                      {menuKey === column.key ? (
                        <div className="origin-th-menu" ref={menuRef} role="menu">
                          <button
                            type="button"
                            role="menuitem"
                            className="origin-th-menu-item"
                            onClick={() => addFilter(column.key)}
                          >
                            <Filter size={14} strokeWidth={1.75} aria-hidden />
                            Filter on this column
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={totalColumns}>{empty}</td>
                </tr>
              ) : virtualized ? (
                <>
                  {virtualPadTop > 0 ? (
                    <tr aria-hidden style={{ height: virtualPadTop }}>
                      <td colSpan={totalColumns} style={{ padding: 0, border: 0 }} />
                    </tr>
                  ) : null}
                  {virtualItems.map((vi) => {
                    const row = displayed[vi.index]!
                    const key = rowKey(row)
                    const rowSelected = selectable && effectiveSelected.has(key)
                    return (
                      <tr
                        key={key}
                        data-index={vi.index}
                        ref={virtualizer.measureElement}
                        className={rowSelected ? 'is-selected' : undefined}
                      >
                        {showIndex ? (
                          <td className={`origin-rownum${selectable ? ' origin-select-cell-wrap' : ''}${rowSelected ? ' is-selected' : ''}`}>
                            {selectable ? (
                              <>
                                <span className="origin-rownum-text">{vi.index + 1}</span>
                                <label className="origin-select-cell">
                                  <input
                                    type="checkbox"
                                    className="origin-select-check"
                                    checked={rowSelected}
                                    onChange={(event) => toggleRow(key, (event.nativeEvent as globalThis.MouseEvent).shiftKey, pagedKeys)}
                                    aria-label={rowSelected ? 'Deselect row' : 'Select row'}
                                  />
                                </label>
                              </>
                            ) : (
                              vi.index + 1
                            )}
                          </td>
                        ) : null}
                        {visibleColumns.map((column, colIndex) => {
                          const selected = cellSelection && isCellSelected(vi.index, colIndex)
                          const marker = cellMarker?.(row, column) ?? null
                          const hasHover = Boolean(marker?.hoverContent)
                          return (
                            <td
                              key={column.key}
                              className={cellClassName(selected, marker)}
                              onMouseDown={cellSelection ? (event) => startCellSelection(vi.index, colIndex, event.shiftKey) : undefined}
                              onMouseEnter={(event) => {
                                if (cellSelection) extendCellSelection(vi.index, colIndex)
                                if (hasHover && marker) {
                                  openHover(event.currentTarget.getBoundingClientRect(), marker.hoverContent)
                                }
                              }}
                              onMouseLeave={hasHover ? scheduleHoverClose : undefined}
                              onContextMenu={onCellContextMenu ? (event) => onCellContextMenu(row, column, event) : undefined}
                            >
                              {renderCell(column, row)}
                              {marker ? <CellMarkerDot marker={marker} /> : null}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                  {virtualPadBottom > 0 ? (
                    <tr aria-hidden style={{ height: virtualPadBottom }}>
                      <td colSpan={totalColumns} style={{ padding: 0, border: 0 }} />
                    </tr>
                  ) : null}
                </>
              ) : displayed.map((row, index) => {
                const key = rowKey(row)
                const rowSelected = selectable && effectiveSelected.has(key)
                return (
                  <tr key={key} className={rowSelected ? 'is-selected' : undefined}>
                    {showIndex ? (
                      <td className={`origin-rownum${selectable ? ' origin-select-cell-wrap' : ''}${rowSelected ? ' is-selected' : ''}`}>
                        {selectable ? (
                          <>
                            <span className="origin-rownum-text">{index + 1}</span>
                            <label className="origin-select-cell">
                              <input
                                type="checkbox"
                                className="origin-select-check"
                                checked={rowSelected}
                                onChange={(event) => toggleRow(key, (event.nativeEvent as globalThis.MouseEvent).shiftKey, pagedKeys)}
                                aria-label={rowSelected ? 'Deselect row' : 'Select row'}
                              />
                            </label>
                          </>
                        ) : (
                          index + 1
                        )}
                      </td>
                    ) : null}
                    {visibleColumns.map((column, colIndex) => {
                      const selected = cellSelection && isCellSelected(index, colIndex)
                      const marker = cellMarker?.(row, column) ?? null
                      const hasHover = Boolean(marker?.hoverContent)
                      return (
                        <td
                          key={column.key}
                          className={cellClassName(selected, marker)}
                          onMouseDown={cellSelection ? (event) => startCellSelection(index, colIndex, event.shiftKey) : undefined}
                          onMouseEnter={(event) => {
                            if (cellSelection) extendCellSelection(index, colIndex)
                            if (hasHover && marker) {
                              openHover(event.currentTarget.getBoundingClientRect(), marker.hoverContent)
                            }
                          }}
                          onMouseLeave={hasHover ? scheduleHoverClose : undefined}
                          onContextMenu={onCellContextMenu ? (event) => onCellContextMenu(row, column, event) : undefined}
                        >
                          {renderCell(column, row)}
                          {marker ? <CellMarkerDot marker={marker} /> : null}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
              {canTruncate ? (
                <tr className="origin-expand-row">
                  <td colSpan={totalColumns}>
                    <button
                      type="button"
                      className="origin-expand-btn"
                      onClick={() => setExpanded((current) => !current)}
                      aria-expanded={expanded}
                    >
                      <span className="origin-expand-rule" aria-hidden />
                      <span className="origin-expand-label">
                        {expanded ? 'Show less' : `Show all ${paged.length.toLocaleString('en-US')} items`}
                        {expanded ? <ChevronUp size={14} strokeWidth={1.75} aria-hidden /> : <ChevronDown size={14} strokeWidth={1.75} aria-hidden />}
                      </span>
                      <span className="origin-expand-rule" aria-hidden />
                    </button>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function FilterBar<T>({
  rules,
  columns,
  onUpdate,
  onRemove,
  onAdd,
  onClear,
}: {
  rules: FilterRule[]
  columns: Column<T>[]
  onUpdate: (id: string, patch: Partial<FilterRule>) => void
  onRemove: (id: string) => void
  onAdd: () => void
  onClear: () => void
}) {
  return (
    <div className="origin-filterbar" role="region" aria-label="Active filters">
      <div className="origin-filterbar-rules">
        {rules.map((rule, index) => {
          const opMeta = OPERATORS.find((op) => op.id === rule.operator)
          return (
            <div className="origin-filterbar-rule" key={rule.id}>
              <span className="origin-filterbar-conj">{index === 0 ? 'Where' : 'And'}</span>
              <select
                className="origin-filterbar-select is-col"
                aria-label="Column"
                value={rule.columnKey}
                onChange={(event) => onUpdate(rule.id, { columnKey: event.target.value })}
              >
                {columns.map((column) => (
                  <option key={column.key} value={column.key}>{column.header}</option>
                ))}
              </select>
              <select
                className="origin-filterbar-select is-op"
                aria-label="Operator"
                value={rule.operator}
                onChange={(event) => onUpdate(rule.id, { operator: event.target.value as Operator })}
              >
                {OPERATORS.map((op) => (
                  <option key={op.id} value={op.id}>{op.label}</option>
                ))}
              </select>
              <input
                className="origin-filterbar-value"
                aria-label="Value"
                placeholder={opMeta?.needsValue ? 'Value' : ''}
                value={rule.value}
                disabled={!opMeta?.needsValue}
                onChange={(event) => onUpdate(rule.id, { value: event.target.value })}
              />
              <button
                type="button"
                className="origin-filterbar-remove"
                aria-label={`Remove filter: ${columns.find((c) => c.key === rule.columnKey)?.header ?? ''} ${OPERATOR_LABEL[rule.operator]}`}
                onClick={() => onRemove(rule.id)}
              >
                <X size={14} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          )
        })}
      </div>
      <div className="origin-filterbar-actions">
        <button type="button" className="origin-filterbar-btn" onClick={onAdd}>
          <Plus size={14} strokeWidth={1.75} aria-hidden /> Add filter
        </button>
        <button type="button" className="origin-filterbar-btn is-clear" onClick={onClear}>
          <X size={14} strokeWidth={1.75} aria-hidden /> Clear filters
        </button>
      </div>
    </div>
  )
}

function applyOperator(value: string, operator: Operator, raw: string): boolean {
  const v = value ?? ''
  const q = (raw ?? '').trim()
  const list = q.split(',').map((item) => item.trim()).filter(Boolean)
  switch (operator) {
    case 'equal_to':
      return q === '' ? true : v === q
    case 'not_equal_to':
      return q === '' ? true : v !== q
    case 'contains':
      return q === '' ? true : v.toLowerCase().includes(q.toLowerCase())
    case 'contains_any_of':
      return list.length === 0 ? true : list.some((item) => v.toLowerCase().includes(item.toLowerCase()))
    case 'does_not_contain':
      return q === '' ? true : !v.toLowerCase().includes(q.toLowerCase())
    case 'does_not_contain_any_of':
      return list.length === 0 ? true : !list.some((item) => v.toLowerCase().includes(item.toLowerCase()))
    case 'is_empty':
      return v.trim() === ''
    case 'is_not_empty':
      return v.trim() !== ''
    default: {
      const unknown: never = operator
      return unknown
    }
  }
}

function renderCell<T>(column: Column<T>, row: T): ReactNode {
  if (column.cell) return column.cell(row)
  const value = column.value(row)
  if (column.kind === 'link' && value) return <TextLink href={value}>{value}</TextLink>
  if (column.kind === 'pill') {
    const pill = PILL[value] ?? { tone: 'neutral' as const, label: value || '—' }
    return <Pill tone={pill.tone}>{pill.label}</Pill>
  }
  return value || '—'
}

function ControlButton({
  icon,
  label,
  ariaLabel,
  active = false,
  onClick,
}: {
  icon: ReactNode
  label: string
  ariaLabel?: string
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`origin-control-btn${active ? ' is-active' : ''}${label ? '' : ' is-icon-only'}`}
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      aria-pressed={active}
    >
      <span className="origin-control-icon" aria-hidden>{icon}</span>
      {label ? <span className="origin-control-label">{label}</span> : null}
    </button>
  )
}

function ViewsPopover({ viewName }: { viewName: string }) {
  return (
    <div className="origin-popover" role="menu">
      <button type="button" className="origin-popover-item is-active" role="menuitem">
        <LayoutList size={14} strokeWidth={1.75} aria-hidden />
        <span>{viewName}</span>
        <Check size={14} strokeWidth={2} aria-hidden className="origin-popover-check" />
      </button>
      <div className="origin-popover-sep" />
      <button type="button" className="origin-popover-item is-disabled" role="menuitem" disabled>
        <span>Rename view</span>
      </button>
      <button type="button" className="origin-popover-item is-disabled" role="menuitem" disabled>
        <span>Duplicate view</span>
      </button>
    </div>
  )
}

function ColumnsPopover<T>({
  columns,
  hidden,
  onToggle,
  onRename,
  onAdd,
  onRemove,
}: {
  columns: Column<T>[]
  hidden: Set<string>
  onToggle: (key: string) => void
  onRename?: (key: string, label: string) => void
  onAdd?: () => void
  onRemove?: (key: string) => void
}) {
  const [query, setQuery] = useState('')
  const filtered = columns.filter((column) => column.header.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="origin-popover is-wide" role="dialog" aria-label="Column visibility">
      <div className="origin-popover-search">
        <Search size={14} strokeWidth={1.75} aria-hidden />
        <input
          className="origin-popover-search-input"
          type="text"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
      </div>
      <div className="origin-popover-list">
        {filtered.map((column) => {
          const isHidden = hidden.has(column.key)
          return (
            <div key={column.key} className={`origin-column-row${isHidden ? ' is-dim' : ''}`}>
              <button
                type="button"
                className="origin-column-row-visibility"
                aria-label={isHidden ? `Show ${column.header}` : `Hide ${column.header}`}
                aria-pressed={!isHidden}
                onClick={() => onToggle(column.key)}
              >
                {isHidden ? (
                  <EyeOff size={14} strokeWidth={1.75} aria-hidden />
                ) : (
                  <Eye size={14} strokeWidth={1.75} aria-hidden />
                )}
              </button>
              {onRename ? (
                <input
                  className="origin-column-row-name"
                  defaultValue={column.header}
                  onBlur={(event) => {
                    const next = event.currentTarget.value.trim() || column.header
                    if (next !== column.header) onRename(column.key, next)
                  }}
                />
              ) : (
                <span className="origin-column-row-name is-static">{column.header}</span>
              )}
              {onRemove ? (
                <button
                  type="button"
                  className="origin-icon-action origin-column-row-remove"
                  aria-label={`Remove ${column.header}`}
                  onClick={() => onRemove(column.key)}
                >
                  <X size={11} strokeWidth={1.75} aria-hidden />
                </button>
              ) : null}
            </div>
          )
        })}
        {filtered.length === 0 ? <div className="origin-popover-empty">No columns match.</div> : null}
      </div>
      {onAdd ? (
        <button type="button" className="origin-popover-btn is-wide" onClick={onAdd}>
          <Plus size={14} strokeWidth={1.75} aria-hidden />
          <span>Add column</span>
        </button>
      ) : null}
    </div>
  )
}

function RowsPopover({
  rowStart,
  rowLimit,
  onSave,
  onShowAll,
}: {
  rowStart: number
  rowLimit: number | null
  onSave: (nextStart: number, nextLimit: number | null) => void
  onShowAll: () => void
}) {
  const [startText, setStartText] = useState(String(rowStart))
  const [limitText, setLimitText] = useState(rowLimit == null ? '' : String(rowLimit))
  const save = () => {
    const parsedStart = Number(startText)
    const parsedLimit = limitText.trim() === '' ? null : Number(limitText)
    const nextStart = Number.isFinite(parsedStart) && parsedStart >= 0 ? Math.floor(parsedStart) : 0
    const nextLimit = parsedLimit != null && Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.floor(parsedLimit) : null
    onSave(nextStart, nextLimit)
  }
  return (
    <div className="origin-popover is-wide" role="dialog" aria-label="Row range">
      <label className="origin-popover-label">
        <span>Starting row</span>
        <input
          className="origin-popover-input"
          type="number"
          min={0}
          value={startText}
          onChange={(event) => setStartText(event.target.value)}
        />
      </label>
      <label className="origin-popover-label">
        <span>Row limit</span>
        <span className="origin-popover-help">Leave empty to remove limit</span>
        <input
          className="origin-popover-input"
          type="number"
          min={1}
          placeholder="eg, 100"
          value={limitText}
          onChange={(event) => setLimitText(event.target.value)}
        />
      </label>
      <div className="origin-popover-actions">
        <button type="button" className="origin-popover-btn" onClick={onShowAll}>
          Show all rows
        </button>
        <button type="button" className="origin-popover-btn is-primary" onClick={save}>
          Save changes
        </button>
      </div>
    </div>
  )
}

function FiltersPopover({
  hasRules,
  onAdd,
  onClear,
}: {
  hasRules: boolean
  onAdd: () => void
  onClear: () => void
}) {
  return (
    <div className="origin-popover" role="dialog" aria-label="Filters">
      <button type="button" className="origin-popover-item" onClick={onAdd}>
        <Plus size={14} strokeWidth={1.75} aria-hidden />
        <span>Add filter</span>
      </button>
      <button
        type="button"
        className={`origin-popover-item${hasRules ? '' : ' is-disabled'}`}
        onClick={hasRules ? onClear : undefined}
        disabled={!hasRules}
      >
        <X size={14} strokeWidth={1.75} aria-hidden />
        <span>Clear filters</span>
      </button>
    </div>
  )
}

function SortPopover<T>({
  columns,
  rules,
  onAdd,
  onUpdate,
  onRemove,
}: {
  columns: Column<T>[]
  rules: SortRule[]
  onAdd: () => void
  onUpdate: (id: string, patch: Partial<SortRule>) => void
  onRemove: (id: string) => void
}) {
  return (
    <div className="origin-popover is-wide" role="dialog" aria-label="Sort">
      {rules.length === 0 ? (
        <div className="origin-popover-empty">No sort applied.</div>
      ) : (
        <div className="origin-popover-list">
          {rules.map((rule) => (
            <div key={rule.id} className="origin-sort-row">
              <span className="origin-sort-handle" aria-hidden>
                <GripVertical size={12} strokeWidth={1.75} />
              </span>
              <select
                className="origin-popover-select"
                value={rule.columnKey}
                onChange={(event) => onUpdate(rule.id, { columnKey: event.target.value })}
                aria-label="Column"
              >
                {columns.map((column) => (
                  <option key={column.key} value={column.key}>{column.header}</option>
                ))}
              </select>
              <select
                className="origin-popover-select"
                value={rule.dir}
                onChange={(event) => onUpdate(rule.id, { dir: event.target.value as 'asc' | 'desc' })}
                aria-label="Direction"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              <button
                type="button"
                className="origin-popover-icon-btn"
                aria-label="Remove sort"
                onClick={() => onRemove(rule.id)}
              >
                <Trash2 size={14} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
      <button type="button" className="origin-popover-btn is-wide" onClick={onAdd}>
        <Plus size={14} strokeWidth={1.75} aria-hidden />
        <span>Add sort</span>
      </button>
    </div>
  )
}

function SearchPopover({ query, onChange }: { query: string; onChange: (value: string) => void }) {
  return (
    <div className="origin-popover" role="dialog" aria-label="Search">
      <div className="origin-popover-search">
        <Search size={14} strokeWidth={1.75} aria-hidden />
        <input
          className="origin-popover-search-input"
          type="text"
          placeholder="Search"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          autoFocus
        />
      </div>
    </div>
  )
}

function cellClassName(selected: boolean, marker: CellMarker | null): string | undefined {
  const parts: string[] = []
  if (selected) parts.push('is-cell-selected')
  if (marker) parts.push('has-cell-marker', `has-cell-marker-${marker.tone}`)
  return parts.length === 0 ? undefined : parts.join(' ')
}

const CELL_HOVER_WIDTH = 320
const CELL_HOVER_OFFSET = 8

function CellHoverCard({
  rect,
  children,
  onEnter,
  onLeave,
}: {
  rect: DOMRect
  children: ReactNode
  onEnter: (rect: DOMRect, content: ReactNode) => void
  onLeave: () => void
}) {
  const viewportW = typeof window === 'undefined' ? 1200 : window.innerWidth
  let left = rect.right + CELL_HOVER_OFFSET
  if (left + CELL_HOVER_WIDTH > viewportW - 8) left = Math.max(8, rect.left - CELL_HOVER_WIDTH - CELL_HOVER_OFFSET)
  const top = Math.max(8, rect.top)
  return (
    <div
      className="origin-cell-hover-card"
      style={{ position: 'fixed', top, left, width: CELL_HOVER_WIDTH, zIndex: 1050 }}
      onMouseEnter={() => onEnter(rect, children)}
      onMouseLeave={onLeave}
    >
      {children}
    </div>
  )
}

function CellMarkerDot({ marker }: { marker: CellMarker }) {
  const label = marker.label ?? 'Cell has a comment'
  if (marker.onClick) {
    return (
      <button
        type="button"
        className="origin-cell-marker"
        aria-label={label}
        title={label}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation()
          marker.onClick?.()
        }}
      />
    )
  }
  return <span className="origin-cell-marker" aria-hidden title={label} />
}
