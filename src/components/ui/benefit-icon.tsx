import {
  Award,
  BookOpen,
  Compass,
  Globe,
  Layers,
  Mic2,
  Sparkles,
  Users,
} from "lucide-react";

const ICON_MAP = {
  Mic2,
  BookOpen,
  Compass,
  Users,
  Award,
  Globe,
  Sparkles,
  Layers,
} as const;

export function BenefitIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent =
    ICON_MAP[name as keyof typeof ICON_MAP] ?? Sparkles;
  return <IconComponent className={className} aria-hidden="true" />;
}
