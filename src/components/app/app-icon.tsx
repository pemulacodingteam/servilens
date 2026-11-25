import type { AppIconName } from "@/config/app-nav";
import {
  ActivityIcon,
  EditIcon,
  HomeIcon,
  InfoIcon,
  ListIcon,
} from "@/components/ui/icons";

const ICONS = {
  home: HomeIcon,
  list: ListIcon,
  edit: EditIcon,
  activity: ActivityIcon,
  info: InfoIcon,
} as const satisfies Record<AppIconName, typeof HomeIcon>;

export function AppIcon({ name, size = 15 }: { name: AppIconName; size?: number }) {
  const Icon = ICONS[name];
  return <Icon size={size} />;
}
