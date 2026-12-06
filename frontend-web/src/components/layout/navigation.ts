import {
  Award,
  Bot,
  CalendarClock,
  FlaskConical,
  LayoutDashboard,
  Microscope,
  ScanFace,
  ScanLine,
  Settings,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  matchPaths: string[];
  section: 'UTILITY' | 'CORE';
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    path: '/overview',
    matchPaths: ['/overview'],
    section: 'UTILITY',
    icon: LayoutDashboard,
  },
  {
    id: 'skin-profile',
    label: 'Skin Profile',
    path: '/skin-profile',
    matchPaths: ['/skin-profile', '/skin-assessment', '/skin-analysis', '/progress'],
    section: 'CORE',
    icon: ScanFace,
  },
  {
    id: 'product-scanner',
    label: 'Product Scanner',
    path: '/product-scanner',
    matchPaths: ['/product-scanner', '/scanner', '/bpom', '/collection'],
    section: 'CORE',
    icon: ScanLine,
  },
  {
    id: 'ingredient-intelligence',
    label: 'Ingredient Intelligence',
    path: '/ingredient-intelligence',
    matchPaths: ['/ingredient-intelligence', '/ingredients', '/formula-analysis', '/evidence'],
    section: 'CORE',
    icon: Microscope,
  },
  {
    id: 'smart-recommendations',
    label: 'Smart Recommendations',
    path: '/smart-recommendations',
    matchPaths: ['/smart-recommendations', '/recommendations', '/catalog', '/comparison'],
    section: 'CORE',
    icon: Award,
  },
  {
    id: 'skincare-routine',
    label: 'Skincare Routine',
    path: '/skincare-routine',
    matchPaths: ['/skincare-routine', '/routine-builder'],
    section: 'CORE',
    icon: CalendarClock,
  },
  {
    id: 'lumi-assistant',
    label: 'Lumi AI Assistant',
    path: '/lumi-assistant',
    matchPaths: ['/lumi-assistant', '/assistant'],
    section: 'CORE',
    icon: Bot,
  },
  {
    id: 'lumo-lab',
    label: "Lumo's Lab",
    path: '/lumo-lab',
    matchPaths: ['/lumo-lab'],
    section: 'CORE',
    icon: FlaskConical,
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    matchPaths: ['/settings'],
    section: 'UTILITY',
    icon: Settings,
  },
];
