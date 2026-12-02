import {
  AppleIcon,
  BookIcon,
  DumbbellIcon,
  type IconProps,
  ScaleIcon,
} from "@/components/icons";
import type { QuizArea } from "@/lib/quiz/areas";

/** Each knowledge area's icon: the intro's preview, the flow's ladders. */
export const AREA_ICON: Record<QuizArea, React.ComponentType<IconProps>> = {
  nutrition: AppleIcon,
  training: DumbbellIcon,
  body: ScaleIcon,
  fundamentals: BookIcon,
};
