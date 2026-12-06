import {
  Apple,
  BatteryCharging,
  Box,
  Coffee,
  Cpu,
  Disc2,
  FileText,
  Milk,
  PackageOpen,
  Shirt,
  Trash2,
} from "lucide-react";

const CATEGORY_ICONS = {
  cardboard: Box,
  glass: Milk,
  metal: PackageOpen,
  paper: FileText,
  plastic: Coffee,
  trash: Trash2,
  organic: Apple,
  e_waste: Cpu,
  textile: Shirt,
  battery: BatteryCharging,
  rubber: Disc2,
};

export default function CategoryIllustration({ categoryId, className = "h-5 w-5" }) {
  const Icon = CATEGORY_ICONS[categoryId] || Box;
  return <Icon className={className} aria-hidden="true" />;
}
