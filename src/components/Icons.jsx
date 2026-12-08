function Icon({ children, className, viewBox = '0 0 24 24', fill = 'none' }) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      fill={fill}
      stroke={fill === 'none' ? 'currentColor' : 'none'}
      strokeWidth={fill === 'none' ? 1.8 : undefined}
      strokeLinecap={fill === 'none' ? 'round' : undefined}
      strokeLinejoin={fill === 'none' ? 'round' : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function TwitchIcon({ className }) {
  return (
    <Icon className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0 1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
    </Icon>
  )
}

export function KickIcon({ className }) {
  return (
    <Icon className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M1.333 0h8v5.333H12V2.667h2.667V0h8v8H20v2.667h-2.667v2.666H20V16h2.667v8h-8v-2.667H12v-2.666H9.333V24h-8Z" />
    </Icon>
  )
}

export function PlusIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  )
}

export function ChevronUpIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="m6 15 6-6 6 6" />
    </Icon>
  )
}

export function ExpandIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5" />
    </Icon>
  )
}

export function CollapseIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M10 4v6H4M14 4v6h6M10 20v-6H4M14 20v-6h6" />
    </Icon>
  )
}

export function CloseIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  )
}

export function GripIcon({ className }) {
  return (
    <Icon className={className} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9" cy="6" r="1.35" />
      <circle cx="15" cy="6" r="1.35" />
      <circle cx="9" cy="12" r="1.35" />
      <circle cx="15" cy="12" r="1.35" />
      <circle cx="9" cy="18" r="1.35" />
      <circle cx="15" cy="18" r="1.35" />
    </Icon>
  )
}

export function LinkIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M10.5 13.5a4 4 0 0 0 5.66 0l2.12-2.12a4 4 0 0 0-5.66-5.66l-1.2 1.2" />
      <path d="M13.5 10.5a4 4 0 0 0-5.66 0l-2.12 2.12a4 4 0 0 0 5.66 5.66l1.2-1.2" />
    </Icon>
  )
}

export function VolumeOnIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="M15.2 9.2a4 4 0 0 1 0 5.6M18 6.5a8 8 0 0 1 0 11" />
    </Icon>
  )
}

export function VolumeOffIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
      <path d="m16 9 5 5M21 9l-5 5" />
    </Icon>
  )
}

export function RefreshIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M20 7v5h-5" />
      <path d="M4.6 17A8 8 0 0 0 18.7 10" />
      <path d="M4 12V7h5" />
      <path d="M19.4 7A8 8 0 0 0 5.3 14" />
    </Icon>
  )
}

export function ExternalIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </Icon>
  )
}

export function TrashIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="M4 7h16M9 7V4h6v3M6.5 7l.8 13h9.4l.8-13M10 11v5M14 11v5" />
    </Icon>
  )
}

export function CodeIcon({ className }) {
  return (
    <Icon className={className}>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
    </Icon>
  )
}

export function CopyIcon({ className }) {
  return (
    <Icon className={className}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </Icon>
  )
}

export function LockIcon({ className }) {
  return (
    <Icon className={className}>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </Icon>
  )
}
