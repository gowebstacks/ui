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
      if (target.closest('[data-table-control]')) return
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
    <div className={fullBleed ? 'flex flex-col gap-2 -mx-5' : 'flex flex-col gap-2'}>
      {hoverPreview && portalContainer
        ? createPortal(
            <CellHoverCard rect={hoverPreview.rect} onEnter={openHover} onLeave={scheduleHoverClose}>
              {hoverPreview.content}
            </CellHoverCard>,
            portalContainer,
          )
        : null}
      {enableToolbarControls ? (
        <div className="flex flex-wrap items-center justify-start gap-2">
          <div className="relative flex flex-wrap items-center gap-0.5" ref={popoverRef}>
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
          {toolbar ? <div className="ml-auto flex items-center gap-2">{toolbar}</div> : null}
        </div>
      ) : toolbar ? (
        <div className={`mb-2 flex flex-wrap items-center gap-2 ${toolbarAlign === 'left' ? 'justify-start' : toolbarAlign === 'right' ? 'justify-end' : 'justify-between'}`}>{toolbar}</div>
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
        <div className="mb-2 flex items-center gap-2.5 rounded-card border border-focus bg-accent-subtle px-3 py-1.5 text-xs" role="toolbar" aria-label="Bulk actions">
          <span className="font-sans text-xs font-normal text-primary">
            {effectiveSelected.size} selected
          </span>
          <div className="ml-auto inline-flex items-center gap-1.5">
            {bulkActions.map((action) => (
              <button
                key={action.id}
                type="button"
                className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-sans text-xs font-normal ${action.variant === 'danger' ? 'border-error/40 bg-surface text-error hover:bg-error-subtle' : 'border-subtle bg-surface text-primary hover:border-default hover:bg-surface-elevated'}`}
                onClick={() => action.onClick(new Set(effectiveSelected))}
              >
                {action.icon ? <span className="inline-flex" aria-hidden>{action.icon}</span> : null}
                <span>{action.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="inline-flex size-6 items-center justify-center rounded-control border-0 bg-transparent text-muted hover:bg-surface hover:text-primary"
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
        className={fullBleed ? 'overflow-x-hidden overflow-y-auto border-y border-subtle bg-surface' : 'overflow-x-hidden overflow-y-auto rounded-card border border-subtle bg-surface'}
        style={virtualized ? ({ maxHeight: virtualizedMaxHeight, overflowY: 'auto' } as CSSProperties) : undefined}
      >
        {loading && rows.length === 0 ? <div className="flex flex-col gap-3 p-3"><Skeleton lines={5} /></div> : (
          <table className={fullBleed ? 'w-full border-separate border-spacing-0 text-[13px] [&_td]:min-w-[180px] [&_th]:min-w-[180px] [&_td]:border-r [&_th]:border-r [&_td]:border-subtle [&_th]:border-subtle [&_td:last-child]:border-r-0 [&_th:last-child]:border-r-0' : 'w-full border-separate border-spacing-0 text-[13px]'}>
            <caption className="sr-only">{caption}</caption>
            <thead style={virtualized ? { position: 'sticky', top: 0, zIndex: 2, background: 'var(--surface-default)' } : undefined}>
              <tr>
                {showIndex ? (
                  <th scope="col" className={`relative h-9 w-14 min-w-14 border-b border-subtle bg-surface-elevated px-0 text-center align-middle font-sans text-xs font-normal text-muted tabular-nums`} aria-label={selectable ? 'Select all' : 'Row'}>
                    {selectable ? (
                      <label className="absolute inset-0 flex items-center justify-center">
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          className="m-0 size-3.5 cursor-pointer accent-[var(--action-secondary)]"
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
                    className="group relative sticky top-0 z-[2] h-9 border-b border-subtle bg-surface-elevated px-3.5 text-left align-middle font-sans text-xs font-normal text-muted"
                    style={columnWidths[column.key] ? { width: columnWidths[column.key], minWidth: columnWidths[column.key] } : undefined}
                  >
                    <div
                      className="absolute top-0 right-[-4px] bottom-0 z-[4] w-2 cursor-col-resize select-none after:absolute after:top-0 after:bottom-0 after:left-1/2 after:ml-[-1px] after:w-0.5 after:bg-transparent hover:after:bg-focus"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Resize ${column.header}`}
                      onMouseDown={(event) => startColumnResize(column.key, event)}
                    />
                    <div className="relative inline-flex w-full items-center gap-1.5">
                      {column.sortable ? (
                        <button className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 font-sans text-xs font-normal text-inherit whitespace-nowrap cursor-pointer" type="button" onClick={() => toggleSort(column.key)}>
                          {column.icon ? <span className="inline-flex text-muted" aria-hidden>{column.icon}</span> : null}
                          <span>{column.header}</span>
                          {sort?.key === column.key ? <span aria-hidden>{sort.dir === 'asc' ? ' ↑' : ' ↓'}</span> : null}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          {column.icon ? <span className="inline-flex text-muted" aria-hidden>{column.icon}</span> : null}
                          <span>{column.header}</span>
                        </span>
                      )}
                      <button
                        className="ml-auto inline-flex size-5 items-center justify-center rounded border-0 bg-transparent p-0 text-muted opacity-0 hover:bg-surface-sunken hover:text-primary group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
                        type="button"
                        aria-label={`${column.header} options`}
                        aria-expanded={menuKey === column.key}
                        onClick={() => setMenuKey((current) => (current === column.key ? null : column.key))}
                      >
                        <ChevronDown size={14} strokeWidth={1.75} aria-hidden />
                      </button>
                      {menuKey === column.key ? (
                        <div className="absolute top-[calc(100%+4px)] left-0 z-20 min-w-[200px] rounded-control border border-subtle bg-surface-elevated p-1 shadow-popover" ref={menuRef} role="menu">
                          <button
                            type="button"
                            role="menuitem"
                            className="inline-flex w-full items-center gap-2 rounded border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] font-normal text-primary hover:bg-surface-sunken"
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
                  <td className="h-11 border-b border-subtle bg-surface px-3.5 text-left align-middle text-muted" colSpan={totalColumns}>{empty}</td>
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
                        className={`group ${rowSelected ? 'bg-accent-subtle' : 'hover:[&>td]:bg-canvas'}`}
                      >
                        {showIndex ? (
                          <td className={`relative h-11 w-14 min-w-14 border-b border-subtle px-0 text-center align-middle font-sans text-[13px] font-normal tabular-nums text-muted ${rowSelected ? 'bg-accent-subtle' : 'bg-surface'}`}>
                            {selectable ? (
                              <>
                                <span className="inline-block group-hover:invisible">{vi.index + 1}</span>
                                <label className={`absolute inset-0 flex items-center justify-center ${rowSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'}`}>
                                  <input
                                    type="checkbox"
                                    className="m-0 size-3.5 cursor-pointer accent-[var(--action-secondary)]"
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
                              className={`relative h-11 border-b border-subtle bg-surface px-3.5 text-left align-middle ${cellClassName(selected, marker) ?? ''}`}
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
                  <tr key={key} className={`group ${rowSelected ? 'bg-accent-subtle' : 'hover:[&>td]:bg-canvas'}`}>
                    {showIndex ? (
                      <td className={`relative h-11 w-14 min-w-14 border-b border-subtle px-0 text-center align-middle font-sans text-[13px] font-normal tabular-nums text-muted ${rowSelected ? 'bg-accent-subtle' : 'bg-surface'}`}>
                        {selectable ? (
                          <>
                            <span className="inline-block group-hover:invisible">{index + 1}</span>
                            <label className={`absolute inset-0 flex items-center justify-center ${rowSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'}`}>
                              <input
                                type="checkbox"
                                className="m-0 size-3.5 cursor-pointer accent-[var(--action-secondary)]"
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
                          className={`relative h-11 border-b border-subtle bg-surface px-3.5 text-left align-middle ${cellClassName(selected, marker) ?? ''}`}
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
                <tr className="">
                  <td colSpan={totalColumns}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-3 border-0 bg-transparent px-4 py-3.5 font-sans text-[13px] font-normal text-muted hover:text-primary"
                      onClick={() => setExpanded((current) => !current)}
                      aria-expanded={expanded}
                    >
                      <span className="h-px flex-1 bg-subtle" aria-hidden />
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        {expanded ? 'Show less' : `Show all ${paged.length.toLocaleString('en-US')} items`}
                        {expanded ? <ChevronUp size={14} strokeWidth={1.75} aria-hidden /> : <ChevronDown size={14} strokeWidth={1.75} aria-hidden />}
                      </span>
                      <span className="h-px flex-1 bg-subtle" aria-hidden />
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
    <div className="flex flex-col gap-2 border border-b-0 border-subtle bg-surface px-3.5 py-3" role="region" aria-label="Active filters">
      <div className="flex flex-col gap-1.5">
        {rules.map((rule, index) => {
          const opMeta = OPERATORS.find((op) => op.id === rule.operator)
          return (
            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[64px_minmax(160px,220px)_minmax(140px,200px)_minmax(180px,1fr)_28px]" key={rule.id}>
              <span className="pl-1 font-sans text-xs font-normal lowercase text-muted">{index === 0 ? 'Where' : 'And'}</span>
              <select
                className="h-8 rounded-control border border-subtle bg-input px-2.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
                aria-label="Column"
                value={rule.columnKey}
                onChange={(event) => onUpdate(rule.id, { columnKey: event.target.value })}
              >
                {columns.map((column) => (
                  <option key={column.key} value={column.key}>{column.header}</option>
                ))}
              </select>
              <select
                className="h-8 rounded-control border border-subtle bg-input px-2.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
                aria-label="Operator"
                value={rule.operator}
                onChange={(event) => onUpdate(rule.id, { operator: event.target.value as Operator })}
              >
                {OPERATORS.map((op) => (
                  <option key={op.id} value={op.id}>{op.label}</option>
                ))}
              </select>
              <input
                className="h-8 rounded-control border border-subtle bg-input px-2.5 font-sans text-sm text-primary focus:outline-none focus:border-focus disabled:bg-surface-sunken disabled:text-muted"
                aria-label="Value"
                placeholder={opMeta?.needsValue ? 'Value' : ''}
                value={rule.value}
                disabled={!opMeta?.needsValue}
                onChange={(event) => onUpdate(rule.id, { value: event.target.value })}
              />
              <button
                type="button"
                className="inline-flex size-7 items-center justify-center rounded border-0 bg-transparent text-muted hover:bg-surface-elevated hover:text-primary"
                aria-label={`Remove filter: ${columns.find((c) => c.key === rule.columnKey)?.header ?? ''} ${OPERATOR_LABEL[rule.operator]}`}
                onClick={() => onRemove(rule.id)}
              >
                <X size={14} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          )
        })}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="inline-flex items-center gap-1.5 rounded border-0 bg-transparent px-2 py-1 font-sans text-sm font-normal text-secondary hover:bg-surface-elevated hover:text-primary" onClick={onAdd}>
          <Plus size={14} strokeWidth={1.75} aria-hidden /> Add filter
        </button>
        <button type="button" className="inline-flex items-center gap-1.5 rounded border-0 bg-transparent px-2 py-1 font-sans text-sm font-normal text-error hover:bg-error-subtle" onClick={onClear}>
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
      data-table-control=""
      className={`inline-flex h-[30px] items-center gap-1.5 rounded-control border font-sans text-[13px] font-normal ${label ? 'px-2.5' : 'px-2'} ${active ? 'border-subtle bg-surface-elevated text-primary' : 'border-transparent bg-transparent text-secondary hover:bg-surface-elevated hover:text-primary'}`}
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      aria-pressed={active}
    >
      <span className="inline-flex items-center" aria-hidden>{icon}</span>
      {label ? <span className="whitespace-nowrap">{label}</span> : null}
    </button>
  )
}

function ViewsPopover({ viewName }: { viewName: string }) {
  return (
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[220px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="menu">
      <button type="button" className="inline-flex w-full items-center gap-2 rounded-control border-0 bg-surface-sunken px-2 py-1.5 text-left font-sans text-[13px] font-normal text-primary" role="menuitem">
        <LayoutList size={14} strokeWidth={1.75} aria-hidden />
        <span>{viewName}</span>
        <Check size={14} strokeWidth={2} aria-hidden className="ml-auto text-accent" />
      </button>
      <div className="my-1 h-px bg-subtle" />
      <button type="button" className="inline-flex w-full cursor-not-allowed items-center gap-2 rounded-control border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] font-normal text-muted" role="menuitem" disabled>
        <span>Rename view</span>
      </button>
      <button type="button" className="inline-flex w-full cursor-not-allowed items-center gap-2 rounded-control border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] font-normal text-muted" role="menuitem" disabled>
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
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[320px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="dialog" aria-label="Column visibility">
      <div className="flex items-center gap-2 rounded-control border border-subtle px-2 py-1.5">
        <Search size={14} strokeWidth={1.75} aria-hidden />
        <input
          className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-primary outline-none focus:outline-none"
          type="text"
          placeholder="Search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
        />
      </div>
      <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
        {filtered.map((column) => {
          const isHidden = hidden.has(column.key)
          return (
            <div key={column.key} className={`group/col grid grid-cols-[28px_minmax(0,1fr)_24px] items-center gap-1 rounded-control px-1 py-0.5 hover:bg-surface-sunken ${isHidden ? 'text-muted' : ''}`}>
              <button
                type="button"
                className="inline-flex size-7 items-center justify-center rounded-control border-0 bg-transparent text-muted hover:bg-surface-elevated hover:text-primary"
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
                  className="min-w-0 rounded-control border border-transparent bg-transparent px-1.5 py-1 font-sans text-[13px] text-primary hover:border-subtle focus:border-subtle focus:outline-none"
                  defaultValue={column.header}
                  onBlur={(event) => {
                    const next = event.currentTarget.value.trim() || column.header
                    if (next !== column.header) onRename(column.key, next)
                  }}
                />
              ) : (
                <span className="min-w-0 px-1.5 py-1 font-sans text-[13px] text-primary">{column.header}</span>
              )}
              {onRemove ? (
                <button
                  type="button"
                  className="inline-flex size-6 items-center justify-center rounded-control border-0 bg-transparent text-muted opacity-0 group-hover/col:opacity-100 hover:bg-surface-elevated hover:text-primary"
                  aria-label={`Remove ${column.header}`}
                  onClick={() => onRemove(column.key)}
                >
                  <X size={11} strokeWidth={1.75} aria-hidden />
                </button>
              ) : null}
            </div>
          )
        })}
        {filtered.length === 0 ? <div className="px-2 py-2 font-sans text-[13px] text-muted">No columns match.</div> : null}
      </div>
      {onAdd ? (
        <button type="button" className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-control border border-dashed border-subtle bg-surface px-2.5 py-1.5 font-sans text-[13px] text-primary hover:bg-surface-sunken" onClick={onAdd}>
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
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[320px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="dialog" aria-label="Row range">
      <label className="flex flex-col gap-1 px-2 py-1.5 font-sans text-[13px] text-secondary">
        <span>Starting row</span>
        <input
          className="rounded-control border border-subtle bg-input px-2 py-1.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
          type="number"
          min={0}
          value={startText}
          onChange={(event) => setStartText(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 px-2 py-1.5 font-sans text-[13px] text-secondary">
        <span>Row limit</span>
        <span className="text-xs text-muted">Leave empty to remove limit</span>
        <input
          className="rounded-control border border-subtle bg-input px-2 py-1.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
          type="number"
          min={1}
          placeholder="eg, 100"
          value={limitText}
          onChange={(event) => setLimitText(event.target.value)}
        />
      </label>
      <div className="flex justify-end gap-1.5 px-2 pt-1.5 pb-0.5">
        <button type="button" className="inline-flex items-center gap-1.5 rounded-pill border border-subtle bg-surface px-2.5 py-1.5 font-sans text-[13px] text-primary hover:bg-surface-elevated" onClick={onShowAll}>
          Show all rows
        </button>
        <button type="button" className="inline-flex items-center gap-1.5 rounded-pill border border-transparent bg-action-primary px-2.5 py-1.5 font-sans text-[13px] text-inverse hover:bg-action-primary-hover" onClick={save}>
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
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[220px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="dialog" aria-label="Filters">
      <button type="button" className="inline-flex w-full items-center gap-2 rounded-control border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] font-normal text-primary hover:bg-surface-sunken" onClick={onAdd}>
        <Plus size={14} strokeWidth={1.75} aria-hidden />
        <span>Add filter</span>
      </button>
      <button
        type="button"
        className={`inline-flex w-full items-center gap-2 rounded-control border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] font-normal ${hasRules ? 'text-primary hover:bg-surface-sunken' : 'cursor-not-allowed text-muted'}`}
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
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[320px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="dialog" aria-label="Sort">
      {rules.length === 0 ? (
        <div className="px-2 py-2 font-sans text-[13px] text-muted">No sort applied.</div>
      ) : (
        <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto">
          {rules.map((rule) => (
            <div key={rule.id} className="grid grid-cols-[20px_minmax(0,1fr)_minmax(0,1fr)_32px] items-center gap-1.5 p-0.5">
              <span className="inline-flex items-center justify-center text-muted" aria-hidden>
                <GripVertical size={12} strokeWidth={1.75} />
              </span>
              <select
                className="rounded-control border border-subtle bg-input px-2 py-1.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
                value={rule.columnKey}
                onChange={(event) => onUpdate(rule.id, { columnKey: event.target.value })}
                aria-label="Column"
              >
                {columns.map((column) => (
                  <option key={column.key} value={column.key}>{column.header}</option>
                ))}
              </select>
              <select
                className="rounded-control border border-subtle bg-input px-2 py-1.5 font-sans text-sm text-primary focus:outline-none focus:border-focus"
                value={rule.dir}
                onChange={(event) => onUpdate(rule.id, { dir: event.target.value as 'asc' | 'desc' })}
                aria-label="Direction"
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              <button
                type="button"
                className="inline-flex size-7 items-center justify-center rounded-control border border-transparent bg-transparent text-secondary hover:bg-surface-sunken hover:text-primary"
                aria-label="Remove sort"
                onClick={() => onRemove(rule.id)}
              >
                <Trash2 size={14} strokeWidth={1.75} aria-hidden />
              </button>
            </div>
          ))}
        </div>
      )}
      <button type="button" className="mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-control border border-dashed border-subtle bg-surface px-2.5 py-1.5 font-sans text-[13px] text-primary hover:bg-surface-sunken" onClick={onAdd}>
        <Plus size={14} strokeWidth={1.75} aria-hidden />
        <span>Add sort</span>
      </button>
    </div>
  )
}

function SearchPopover({ query, onChange }: { query: string; onChange: (value: string) => void }) {
  return (
    <div className="absolute top-[calc(100%+6px)] left-0 z-40 flex min-w-[220px] flex-col gap-1 rounded-card border border-subtle bg-surface-elevated p-1.5 shadow-popover [animation:ui-dropdown-in_120ms_ease]" role="dialog" aria-label="Search">
      <div className="flex items-center gap-2 rounded-control border border-subtle px-2 py-1.5">
        <Search size={14} strokeWidth={1.75} aria-hidden />
        <input
          className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-primary outline-none focus:outline-none"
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
  if (selected) parts.push('bg-accent-subtle shadow-[inset_0_0_0_1px_var(--line-focus)] select-none')
  if (marker) parts.push('relative')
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
      className="max-h-[60vh] overflow-auto rounded-card border border-subtle bg-surface-elevated p-3 shadow-popover"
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
        className={`absolute top-0 right-0 size-2.5 cursor-pointer border-0 p-0 [clip-path:polygon(100%_0,0_0,100%_100%)] ${marker.tone === 'warning' ? 'bg-warning' : marker.tone === 'danger' ? 'bg-error' : 'bg-[var(--fg-accent)]'}`}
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
  return <span className={`absolute top-0 right-0 size-2.5 border-0 p-0 [clip-path:polygon(100%_0,0_0,100%_100%)] ${marker.tone === 'warning' ? 'bg-warning' : marker.tone === 'danger' ? 'bg-error' : 'bg-[var(--fg-accent)]'}`} aria-hidden title={label} />
}
