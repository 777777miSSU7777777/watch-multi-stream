import { useMemo, useState } from 'react'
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
import { GripIcon, KickIcon, TwitchIcon } from './Icons'
import { StreamCard } from './StreamCard'

const PLATFORM_ICONS = {
  twitch: TwitchIcon,
  kick: KickIcon,
}

function SortableStreamCard({ stream, parentHost, onRemove, t }) {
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

  return (
    <div
      ref={setNodeRef}
      className={`stream-slot stream-slot--${stream.platform}${
        isDragging ? ' is-dragging' : ''
      }${isOver ? ' is-over' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      <StreamCard
        stream={stream}
        parentHost={parentHost}
        onRemove={onRemove}
        t={t}
        dragHandleProps={{
          ref: setActivatorNodeRef,
          attributes,
          listeners,
        }}
      />
    </div>
  )
}

export function StreamGrid({
  streams,
  columns,
  parentHost,
  onRemove,
  onReorder,
  t,
}) {
  const [activeId, setActiveId] = useState(null)
  const activeStream = streams.find((stream) => stream.id === activeId)
  const activeMeta = activeStream ? PLATFORM_META[activeStream.platform] : null
  const ActivePlatformIcon = activeStream
    ? PLATFORM_ICONS[activeStream.platform]
    : null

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
              t={t}
            />
          ))}
        </div>
      </SortableContext>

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
