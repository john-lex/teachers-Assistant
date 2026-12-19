import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function DashboardIcon(props: IconProps) {
  return <BaseIcon {...props}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></BaseIcon>;
}

export function BookIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></BaseIcon>;
}

export function UsersIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></BaseIcon>;
}

export function CheckSquareIcon(props: IconProps) {
  return <BaseIcon {...props}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></BaseIcon>;
}

export function FolderIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" /></BaseIcon>;
}

export function CalendarIcon(props: IconProps) {
  return <BaseIcon {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></BaseIcon>;
}

export function SparklesIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M12 3l1.9 4.7L18.5 9.5l-4.6 1.8L12 16l-1.9-4.7L5.5 9.5l4.6-1.8L12 3z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" /></BaseIcon>;
}

export function ExternalLinkIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></BaseIcon>;
}

export function UserPlusIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></BaseIcon>;
}

export function LogoutIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></BaseIcon>;
}

export function MenuIcon(props: IconProps) {
  return <BaseIcon {...props}><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></BaseIcon>;
}

export function PlusIcon(props: IconProps) {
  return <BaseIcon {...props}><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></BaseIcon>;
}

export function CloseIcon(props: IconProps) {
  return <BaseIcon {...props}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></BaseIcon>;
}

export function EditIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z" /></BaseIcon>;
}

export function TrashIcon(props: IconProps) {
  return <BaseIcon {...props}><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" /></BaseIcon>;
}

export function SchoolIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M12 3L2 8l10 5 10-5-10-5z" /><path d="M4 10v7a2 2 0 002 2h12a2 2 0 002-2v-7" /><path d="M12 13v6" /></BaseIcon>;
}

export function FileBarChartIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="12" y1="18" x2="12" y2="12" /><line x1="8" y1="18" x2="8" y2="15" /><line x1="16" y1="18" x2="16" y2="14" /></BaseIcon>;
}

export function DownloadIcon(props: IconProps) {
  return <BaseIcon {...props}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></BaseIcon>;
}
