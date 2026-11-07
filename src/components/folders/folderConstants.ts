import { createElement, type CSSProperties } from 'react'
import {
  Folder,
  Briefcase,
  BookOpen,
  Code2,
  Heart,
  Star,
  Lightbulb,
  CheckSquare,
  Compass,
  Music,
  Camera,
  Coffee,
  Home,
  Globe,
  Zap,
  Archive,
  type LucideIcon,
} from 'lucide-react'

export interface FolderIconOption {
  id: string
  label: string
  Icon: LucideIcon
}

export interface FolderColorOption {
  id: string
  label: string
  hex: string
}

export const FOLDER_ICONS: FolderIconOption[] = [
  { id: 'folder', label: 'Carpeta', Icon: Folder },
  { id: 'briefcase', label: 'Trabajo', Icon: Briefcase },
  { id: 'book', label: 'Estudio', Icon: BookOpen },
  { id: 'code', label: 'Código', Icon: Code2 },
  { id: 'heart', label: 'Personal', Icon: Heart },
  { id: 'star', label: 'Destacado', Icon: Star },
  { id: 'lightbulb', label: 'Ideas', Icon: Lightbulb },
  { id: 'check', label: 'Tareas', Icon: CheckSquare },
  { id: 'compass', label: 'Viajes', Icon: Compass },
  { id: 'music', label: 'Música', Icon: Music },
  { id: 'camera', label: 'Fotos', Icon: Camera },
  { id: 'coffee', label: 'Diario', Icon: Coffee },
  { id: 'home', label: 'Hogar', Icon: Home },
  { id: 'globe', label: 'Web', Icon: Globe },
  { id: 'zap', label: 'Rápido', Icon: Zap },
  { id: 'archive', label: 'Archivo', Icon: Archive },
]

export const FOLDER_COLORS: FolderColorOption[] = [
  { id: 'slate', label: 'Gris', hex: '#64748b' },
  { id: 'blue', label: 'Azul', hex: '#3b82f6' },
  { id: 'indigo', label: 'Índigo', hex: '#6366f1' },
  { id: 'purple', label: 'Púrpura', hex: '#a855f7' },
  { id: 'pink', label: 'Rosa', hex: '#ec4899' },
  { id: 'rose', label: 'Rojo', hex: '#f43f5e' },
  { id: 'orange', label: 'Naranja', hex: '#f97316' },
  { id: 'amber', label: 'Ámbar', hex: '#f59e0b' },
  { id: 'emerald', label: 'Verde', hex: '#10b981' },
  { id: 'teal', label: 'Turquesa', hex: '#14b8a6' },
  { id: 'cyan', label: 'Celeste', hex: '#06b6d4' },
]

export function getFolderIconComponent(iconId?: string): LucideIcon {
  if (!iconId) return Folder
  const found = FOLDER_ICONS.find((item) => item.id === iconId)
  return found ? found.Icon : Folder
}

export function FolderIconBadge({
  iconId,
  className,
  style,
}: {
  iconId?: string
  className?: string
  style?: CSSProperties
}) {
  const Icon = getFolderIconComponent(iconId)
  return createElement(Icon, { className, style })
}
