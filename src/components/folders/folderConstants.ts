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
  // Finanzas y Costos
  DollarSign,
  Wallet,
  PiggyBank,
  TrendingUp,
  Receipt,
  Coins,
  // Trabajo, Proyectos y Metas
  GraduationCap,
  Building2,
  Target,
  Rocket,
  Calendar,
  Layers,
  Bookmark,
  Kanban,
  // Tecnología y Dev
  Terminal,
  Cpu,
  Database,
  Server,
  ShieldCheck,
  Wrench,
  // Creatividad, Multimedia y Entretenimiento
  Palette,
  Sparkles,
  Film,
  Headphones,
  Gamepad2,
  Flame,
  // Estilo de vida, Viajes y Personal
  Smile,
  Dumbbell,
  Plane,
  ShoppingBag,
  Utensils,
  Car,
  Gift,
  MessageSquare,
  Tag,
  Pin,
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
  // Básicos
  { id: 'folder', label: 'Carpeta', Icon: Folder },
  { id: 'briefcase', label: 'Trabajo', Icon: Briefcase },
  { id: 'book', label: 'Estudio', Icon: BookOpen },
  { id: 'code', label: 'Código', Icon: Code2 },
  { id: 'heart', label: 'Personal', Icon: Heart },
  { id: 'star', label: 'Favorito', Icon: Star },
  { id: 'lightbulb', label: 'Ideas', Icon: Lightbulb },
  { id: 'check', label: 'Tareas', Icon: CheckSquare },
  // Finanzas / Costos / Negocios
  { id: 'dollar', label: 'Dinero', Icon: DollarSign },
  { id: 'wallet', label: 'Billetera', Icon: Wallet },
  { id: 'piggy', label: 'Ahorros', Icon: PiggyBank },
  { id: 'trending', label: 'Inversión', Icon: TrendingUp },
  { id: 'receipt', label: 'Facturas', Icon: Receipt },
  { id: 'coins', label: 'Monedas', Icon: Coins },
  // Proyectos / Organización
  { id: 'graduation', label: 'Universidad', Icon: GraduationCap },
  { id: 'building', label: 'Empresa', Icon: Building2 },
  { id: 'target', label: 'Objetivos', Icon: Target },
  { id: 'rocket', label: 'Lanzamiento', Icon: Rocket },
  { id: 'calendar', label: 'Calendario', Icon: Calendar },
  { id: 'layers', label: 'Proyectos', Icon: Layers },
  { id: 'kanban', label: 'Tablero', Icon: Kanban },
  { id: 'bookmark', label: 'Marcador', Icon: Bookmark },
  // Tecnología & Dev
  { id: 'terminal', label: 'Terminal', Icon: Terminal },
  { id: 'cpu', label: 'Hardware', Icon: Cpu },
  { id: 'database', label: 'Datos', Icon: Database },
  { id: 'server', label: 'Servidor', Icon: Server },
  { id: 'shield', label: 'Seguridad', Icon: ShieldCheck },
  { id: 'wrench', label: 'Ajustes', Icon: Wrench },
  // Multimedia & Arte
  { id: 'palette', label: 'Diseño', Icon: Palette },
  { id: 'sparkles', label: 'Especial', Icon: Sparkles },
  { id: 'music', label: 'Música', Icon: Music },
  { id: 'camera', label: 'Fotos', Icon: Camera },
  { id: 'film', label: 'Video', Icon: Film },
  { id: 'headphones', label: 'Audio', Icon: Headphones },
  { id: 'gamepad', label: 'Gaming', Icon: Gamepad2 },
  { id: 'flame', label: 'Destacado', Icon: Flame },
  // Vida cotidiana & Viajes
  { id: 'compass', label: 'Viajes', Icon: Compass },
  { id: 'plane', label: 'Vuelos', Icon: Plane },
  { id: 'home', label: 'Hogar', Icon: Home },
  { id: 'coffee', label: 'Diario', Icon: Coffee },
  { id: 'smile', label: 'Hobbies', Icon: Smile },
  { id: 'dumbbell', label: 'Fitness', Icon: Dumbbell },
  { id: 'shopping', label: 'Compras', Icon: ShoppingBag },
  { id: 'utensils', label: 'Comida', Icon: Utensils },
  { id: 'car', label: 'Auto', Icon: Car },
  { id: 'gift', label: 'Regalos', Icon: Gift },
  { id: 'message', label: 'Notas', Icon: MessageSquare },
  { id: 'tag', label: 'Etiquetas', Icon: Tag },
  { id: 'pin', label: 'Fijado', Icon: Pin },
  { id: 'globe', label: 'Web', Icon: Globe },
  { id: 'zap', label: 'Rápido', Icon: Zap },
  { id: 'archive', label: 'Archivo', Icon: Archive },
]

export const FOLDER_COLORS: FolderColorOption[] = [
  // Azules y Cianos
  { id: 'blue', label: 'Azul Clásico', hex: '#3b82f6' },
  { id: 'sky', label: 'Azul Cielo', hex: '#0284c7' },
  { id: 'cyan', label: 'Cian Neón', hex: '#06b6d4' },
  { id: 'teal', label: 'Turquesa', hex: '#14b8a6' },
  // Verdes
  { id: 'emerald', label: 'Esmeralda', hex: '#10b981' },
  { id: 'green', label: 'Verde Primavera', hex: '#22c55e' },
  { id: 'lime', label: 'Verde Lima', hex: '#84cc16' },
  // Amarillos y Naranjas
  { id: 'yellow', label: 'Amarillo Sol', hex: '#eab308' },
  { id: 'amber', label: 'Ámbar Cálido', hex: '#f59e0b' },
  { id: 'orange', label: 'Naranja Vivo', hex: '#f97316' },
  { id: 'coral', label: 'Coral Neón', hex: '#fb7185' },
  // Rojos y Rosas
  { id: 'red', label: 'Rojo Carmesí', hex: '#ef4444' },
  { id: 'crimson', label: 'Rojo Rubí', hex: '#e11d48' },
  { id: 'rose', label: 'Rosa Intenso', hex: '#f43f5e' },
  { id: 'pink', label: 'Rosa Chicle', hex: '#ec4899' },
  // Púrpuras y Violetas
  { id: 'fuchsia', label: 'Fucsia Magenta', hex: '#d946ef' },
  { id: 'purple', label: 'Púrpura Real', hex: '#a855f7' },
  { id: 'violet', label: 'Violeta', hex: '#8b5cf6' },
  { id: 'indigo', label: 'Índigo Profundo', hex: '#6366f1' },
  // Neutros y Tierra
  { id: 'slate', label: 'Gris Pizarra', hex: '#64748b' },
  { id: 'zinc', label: 'Zinc Grafito', hex: '#52525b' },
  { id: 'stone', label: 'Gris Cálido', hex: '#78716c' },
  { id: 'bronze', label: 'Bronce / Café', hex: '#b45309' },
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
