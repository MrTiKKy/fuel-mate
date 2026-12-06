import {
  BarChart3,
  Calculator,
  Car,
  FileText,
  Fuel,
  Home,
  LayoutGrid,
  Lightbulb,
  Settings,
  Star,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
};

export const BOTTOM_NAV_ITEMS: NavItem[] = [
  {
    title: "Home",
    href: "/",
    icon: Home,
    description: "Dashboard overview",
  },
  {
    title: "Cars",
    href: "/cars",
    icon: Car,
    description: "Manage your vehicles",
  },
  {
    title: "Fuel",
    href: "/fuel",
    icon: Fuel,
    description: "Fuel log and history",
  },
  {
    title: "Stats",
    href: "/statistics",
    icon: BarChart3,
    description: "Insights and charts",
  },
  {
    title: "More",
    href: "/more",
    icon: LayoutGrid,
    description: "Tools and settings",
  },
];

export const MORE_MENU_ITEMS: NavItem[] = [
  {
    title: "Documents",
    href: "/documents",
    icon: FileText,
    description: "Insurance, ITP, licenses and more",
  },
  {
    title: "Insights",
    href: "/insights",
    icon: Lightbulb,
    description: "Personalized vehicle insights",
  },
  {
    title: "Calculators",
    href: "/calculators",
    icon: Calculator,
    description: "Fuel, trip, ownership, and tank tools",
  },
  {
    title: "Saved calculations",
    href: "/calculators/saved",
    icon: Star,
    description: "Named trip and cost estimates",
  },
  {
    title: "Service",
    href: "/service",
    icon: Wrench,
    description: "Maintenance tracker",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Preferences and backup",
  },
];

export {
  APP_DESCRIPTION,
  APP_NAME,
  APP_SHORT_NAME,
  APP_VERSION,
} from "@/lib/constants/app";
