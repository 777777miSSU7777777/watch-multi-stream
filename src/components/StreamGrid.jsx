import { useEffect, useMemo, useRef, useState } from 'react'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { restrictToWindowEdges } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import { PLATFORM_META } from '../lib/streams'
import {
  CloseIcon,
  GripIcon,
  KickIcon,
  TwitchIcon,
} from './Icons'
import { StreamCard } from './StreamCard'

const PLATFORM_ICONS = {
  twitch: TwitchIcon,
  kick: KickIcon,
}

function SortableStreamCard({
  stream,
  parentHost,
  onRemove,
  onToggleMuted,
  t,
  isTheater,
  onToggleTheater,
  theaterCloseRef,
  theaterControlsVisible,
  onRevealTheaterControls,
  onScheduleTheaterControlsHide,
}) {
  const {
    attributes,
    isDragging,
    isOver,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: stream.id,
    data: { channel: stream.channel },
  })

  function handleRevealPointerEnter(event) {
    if (event.pointerType === 'touch') return
    onRevealTheaterControls()
  }

  function handleRevealPointerDown(event) {
    if (event.pointerType !== 'touch') {
      onRevealTheaterControls()
      return
    }

    // Reveal after the tap completes, so the button does not appear under
    // the finger and receive the same tap.
    window.setTimeout(onRevealTheaterControls, 250)
  }

  return (
    <div
      ref={setNodeRef}
      aria-label={
        isTheater
          ? t('theater.dialog', { channel: stream.channel })
          : undefined
      }
      aria-modal={isTheater ? 'true' : undefined}
      tabIndex={isTheater ? -1 : undefined}
      className={`stream-slot stream-slot--${stream.platform}${
        isTheater ? ' is-theater' : ''
      }${isDragging ? ' is-dragging' : ''}${isOver ? ' is-over' : ''}`}
      role={isTheater ? 'dialog' : undefined}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <StreamCard
        stream={stream}
        parentHost={parentHost}
        onRemove={onRemove}
        onToggleMuted={onToggleMuted}
        t={t}
        isTheater={isTheater}
        onToggleTheater={onToggleTheater}
        dragHandleProps={
          isTheater
            ? null
            : {
                ref: setActivatorNodeRef,
                attributes,
                listeners,
              }
        }
      />

      {isTheater && (
        <>
          <div
            className="theater-reveal-zone"
            aria-hidden="true"
            onPointerEnter={handleRevealPointerEnter}
            onPointerDown={handleRevealPointerDown}
          />

          <button
            ref={theaterCloseRef}
            type="button"
            className={`theater-close${
              theaterControlsVisible ? '' : ' is-hidden'
            }`}
            onClick={onToggleTheater}
            onFocus={onRevealTheaterControls}
            onBlur={onScheduleTheaterControlsHide}
            onPointerEnter={onRevealTheaterControls}
            onPointerLeave={onScheduleTheaterControlsHide}
            aria-label={t('card.theaterExit')}
            title={t('card.theaterExit')}
          >
            <CloseIcon />
            <span>{t('theater.exitShort')}</span>
          </button>
        </>
      )}
    </div>
  )
}

export function StreamGrid({
  streams,
  columns,
  parentHost,
  onRemove,
  onReorder,
  onToggleMuted,
  t,
}) {
  const [activeId, setActiveId] = useState(null)
  const [theaterId, setTheaterId] = useState(null)
  const [theaterControlsVisible, setTheaterControlsVisible] = useState(true)
  const theaterCloseRef = useRef(null)
  const theaterTriggerRef = useRef(null)
  const theaterHideTimerRef = useRef(null)
  const activeStream = streams.find((stream) => stream.id === activeId)
  const theaterStream = streams.find((stream) => stream.id === theaterId)
  const activeMeta = activeStream ? PLATFORM_META[activeStream.platform] : null
  const ActivePlatformIcon = activeStream
    ? PLATFORM_ICONS[activeStream.platform]
    : null

  useEffect(() => {
    if (theaterId && !theaterStream) {
      setTheaterId(null)
    }
  }, [theaterId, theaterStream])

  useEffect(() => {
    if (!theaterId) return undefined

    const slot = document.querySelector('.stream-slot.is-theater')
    if (!slot) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setTheaterControlsVisible(true)
    scheduleTheaterControlsHide()
    slot.focus({ preventScroll: true })

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setTheaterId(null)
        return
      }

      if (event.key !== 'Tab') return

      const focusable = Array.from(
        slot.querySelectorAll(
          'button:not([disabled]), a[href], iframe, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0)

      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (
        !slot.contains(document.activeElement) ||
        document.activeElement === slot
      ) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      clearTheaterHideTimer()
      document.body.style.overflow = previousOverflow

      const trigger = theaterTriggerRef.current
      if (trigger?.isConnected) trigger.focus()
    }
  }, [theaterId])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const items = useMemo(() => streams.map((stream) => stream.id), [streams])
  const channelById = useMemo(
    () => new Map(streams.map((stream) => [stream.id, stream.channel])),
    [streams],
  )

  const accessibility = useMemo(
    () => ({
      screenReaderInstructions: {
        draggable: t('reorder.instructions'),
      },
      announcements: {
        onDragStart({ active }) {
          return t('reorder.pickedUp', {
            channel: channelById.get(active.id) ?? '',
          })
        },
        onDragOver({ active, over }) {
          if (!over) return undefined

          return t('reorder.moved', {
            channel: channelById.get(active.id) ?? '',
            position: items.indexOf(over.id) + 1,
            total: items.length,
          })
        },
        onDragEnd({ active, over }) {
          const channel = channelById.get(active.id) ?? ''

          if (!over) return t('reorder.cancelled', { channel })

          return t('reorder.dropped', {
            channel,
            position: items.indexOf(over.id) + 1,
            total: items.length,
          })
        },
        onDragCancel({ active }) {
          return t('reorder.cancelled', {
            channel: channelById.get(active.id) ?? '',
          })
        },
      },
    }),
    [channelById, items, t],
  )

  function clearTheaterHideTimer() {
    if (theaterHideTimerRef.current) {
      window.clearTimeout(theaterHideTimerRef.current)
      theaterHideTimerRef.current = null
    }
  }

  function scheduleTheaterControlsHide() {
    clearTheaterHideTimer()
    theaterHideTimerRef.current = window.setTimeout(() => {
      if (document.activeElement === theaterCloseRef.current) return
      setTheaterControlsVisible(false)
    }, 3000)
  }

  function revealTheaterControls() {
    setTheaterControlsVisible(true)
    clearTheaterHideTimer()
  }

  function handleDragStart({ active }) {
    setActiveId(active.id)
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)

    if (over && active.id !== over.id) {
      onReorder(active.id, over.id)
    }
  }

  function handleDragCancel() {
    setActiveId(null)
  }

  function handleToggleTheater(id) {
    if (theaterId === id) {
      setTheaterId(null)
      return
    }

    theaterTriggerRef.current = document.activeElement
    setTheaterId(id)
  }

  function handleCloseTheater() {
    setTheaterId(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      onDragAbort={handleDragCancel}
      accessibility={accessibility}
    >
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <div
          className={`stream-grid stream-grid--${columns}`}
          style={{ '--grid-columns': columns }}
        >
          {streams.map((stream) => (
            <SortableStreamCard
              key={stream.id}
              stream={stream}
              parentHost={parentHost}
              onRemove={onRemove}
              onToggleMuted={onToggleMuted}
              t={t}
              isTheater={theaterId === stream.id}
              onToggleTheater={() => handleToggleTheater(stream.id)}
              theaterCloseRef={theaterCloseRef}
              theaterControlsVisible={theaterControlsVisible}
              onRevealTheaterControls={revealTheaterControls}
              onScheduleTheaterControlsHide={scheduleTheaterControlsHide}
            />
          ))}
        </div>
      </SortableContext>

      {theaterStream && (
        <div
          className="theater-backdrop"
          aria-hidden="true"
          onClick={handleCloseTheater}
        />
      )}

      <DragOverlay dropAnimation={null} modifiers={[restrictToWindowEdges]}>
        {activeStream && activeMeta && ActivePlatformIcon ? (
          <div
            aria-hidden="true"
            className={`stream-drag-preview stream-drag-preview--${activeStream.platform}`}
          >
            <GripIcon className="stream-drag-preview__grip" />
            <span
              className="stream-drag-preview__platform-icon"
              style={{ '--platform-color': activeMeta.color }}
            >
              <ActivePlatformIcon />
            </span>
            <span className="stream-drag-preview__channel">
              {activeStream.channel}
            </span>
            <span className="stream-drag-preview__platform">
              {activeMeta.label}
            </span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
