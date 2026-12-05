import {
  Activity,
  Award,
  BookOpen,
  Bot,
  CalendarClock,
  FlaskConical,
  GitCompare,
  LayoutDashboard,
  Microscope,
  Package,
  ScanFace,
  ScanLine,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  section: 'WORKSPACE' | 'INTELLIGENCE & VAULT';
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', path: '/overview', section: 'WORKSPACE', icon: LayoutDashboard },
  { id: 'catalog', label: 'Product Catalog', path: '/catalog', section: 'WORKSPACE', icon: Search },
  { id: 'skin-assessment', label: 'Skin Assessment', path: '/skin-assessment', section: 'WORKSPACE', icon: ScanFace },
  { id: 'skin-analysis', label: 'Facial Skin Analysis', path: '/skin-analysis', section: 'WORKSPACE', icon: ScanFace },
  { id: 'scanner', label: 'Universal Scanner', path: '/scanner', section: 'WORKSPACE', icon: ScanLine },
  { id: 'bpom', label: 'BPOM Verification', path: '/bpom', section: 'WORKSPACE', icon: ShieldCheck },
  { id: 'ingredients', label: 'Ingredient Intelligence', path: '/ingredients', section: 'WORKSPACE', icon: Microscope },
  { id: 'formula-analysis', label: 'Formula Analysis', path: '/formula-analysis', section: 'WORKSPACE', icon: FlaskConical },
  { id: 'comparison', label: 'Product Comparison', path: '/comparison', section: 'WORKSPACE', icon: GitCompare },
  { id: 'recommendations', label: 'AI Recommendations', path: '/recommendations', section: 'WORKSPACE', icon: Award },
  { id: 'routine-builder', label: 'Routine Builder', path: '/routine-builder', section: 'WORKSPACE', icon: CalendarClock },
  { id: 'assistant', label: 'AI Skincare Assistant', path: '/assistant', section: 'INTELLIGENCE & VAULT', icon: Bot },
  { id: 'collection', label: 'My Collection', path: '/collection', section: 'INTELLIGENCE & VAULT', icon: Package },
  { id: 'progress', label: 'Skin Progress', path: '/progress', section: 'INTELLIGENCE & VAULT', icon: Activity },
  { id: 'evidence', label: 'Scientific Evidence Center', path: '/evidence', section: 'INTELLIGENCE & VAULT', icon: BookOpen },
  { id: 'settings', label: 'Settings', path: '/settings', section: 'INTELLIGENCE & VAULT', icon: Settings },
];
