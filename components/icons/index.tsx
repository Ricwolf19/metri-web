/**
 * App icons — backed by Iconoir. Re-exported under stable names that mirror the
 * mobile app's barrel (`HomeIcon`, `BellIcon`, `GearIcon`, …) so shared mental
 * models carry over. Each Iconoir icon is wrapped so it accepts a `size` (px)
 * prop like before (Iconoir natively takes width/height). To add one, map
 * another Iconoir icon here.
 */
import { createElement, type ComponentType, type SVGProps } from "react";

import {
  Activity,
  Alarm,
  Apple,
  ArrowLeft,
  ArrowRight,
  Bell,
  BellOff,
  Book,
  Bookmark,
  Calculator,
  Camera,
  ChatLines,
  Check,
  CheckCircle,
  ClockRotateRight,
  CloudSync,
  Code,
  Compass,
  Copy,
  Cutlery,
  FilterList,
  SidebarCollapse,
  SidebarExpand,
  Database,
  DataTransferBoth,
  Download,
  Drag,
  Female,
  Male,
  Droplet,
  EditPencil,
  Eye,
  EyeClosed,
  FastArrowRight,
  FireFlame,
  Flash,
  GraphUp,
  Group,
  Gym,
  HalfMoon,
  Heart,
  HelpCircle,
  Home,
  InfoCircle,
  Leaf,
  Link as LinkIcoit,
  List,
  Lock,
  LogOut,
  Mail,
  Map as MapGlyph,
  MapPin,
  Medal,
  Menu,
  Minus,
  MoreHoriz,
  NavArrowDown,
  NavArrowLeft,
  NavArrowRight,
  NavArrowUp,
  OpenNewWindow,
  Pause,
  Play,
  PlaySolid,
  Plus,
  Printer,
  ProfileCircle,
  Refresh,
  Ruler,
  RulerArrows,
  ScanBarcode,
  Search,
  Settings,
  ShareAndroid,
  Shield,
  SkipNext,
  SmartphoneDevice,
  Star,
  StarSolid,
  Timer,
  Trash,
  Trophy,
  Undo,
  WarningTriangle,
  Weight,
  WifiOff,
  Xmark,
} from "iconoir-react";

export { GithubIcon } from "./GithubMark";
export { GmailIcon } from "./GmailMark";

/** Square size in px (maps to width + height). Mirrors lucide's `size`. */
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number;
};

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/** Wrap an Iconoir icon so it accepts our `size` (px) prop. Icons are
 * decorative by default (`aria-hidden`), since they sit beside text or inside
 * a control that carries the name; one given an `aria-label` is announced as
 * an image instead. */
const sized = (Icon: IconComponent, name: string) => {
  const Wrapped = ({ size = 24, ...props }: IconProps) => {
    const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
    return createElement(Icon, {
      width: size,
      height: size,
      "aria-hidden": named ? undefined : true,
      role: named ? "img" : undefined,
      ...props,
    });
  };
  Wrapped.displayName = name;
  return Wrapped;
};

export const HomeIcon = sized(Home, "HomeIcon");
export const ActivityIcon = sized(Activity, "ActivityIcon");
export const BookIcon = sized(Book, "BookIcon");
export const BookmarkIcon = sized(Bookmark, "BookmarkIcon");
export const GearIcon = sized(Settings, "GearIcon");
export const ChevronRightIcon = sized(NavArrowRight, "ChevronRightIcon");
export const FlameIcon = sized(FireFlame, "FlameIcon");
export const LogOutIcon = sized(LogOut, "LogOutIcon");
export const ShieldIcon = sized(Shield, "ShieldIcon");
export const DumbbellIcon = sized(Gym, "DumbbellIcon");
export const CheckIcon = sized(Check, "CheckIcon");
export const XIcon = sized(Xmark, "XIcon");
export const TrophyIcon = sized(Trophy, "TrophyIcon");
export const MenuIcon = sized(Menu, "MenuIcon");
export const MoonIcon = sized(HalfMoon, "MoonIcon");
export const SearchIcon = sized(Search, "SearchIcon");
export const ArrowRightIcon = sized(ArrowRight, "ArrowRightIcon");
export const ArrowLeftIcon = sized(ArrowLeft, "ArrowLeftIcon");
export const ZapIcon = sized(Flash, "ZapIcon");
export const WifiOffIcon = sized(WifiOff, "WifiOffIcon");
export const TrendingUpIcon = sized(GraphUp, "TrendingUpIcon");
export const CodeIcon = sized(Code, "CodeIcon");
export const CalculatorIcon = sized(Calculator, "CalculatorIcon");
export const AppleIcon = sized(Apple, "AppleIcon");
export const DropletsIcon = sized(Droplet, "DropletsIcon");
export const ScaleIcon = sized(Weight, "ScaleIcon");
export const RulerIcon = sized(Ruler, "RulerIcon");
export const TapeIcon = sized(RulerArrows, "TapeIcon");
export const HeartIcon = sized(Heart, "HeartIcon");
export const SmartphoneIcon = sized(SmartphoneDevice, "SmartphoneIcon");
export const DownloadIcon = sized(Download, "DownloadIcon");
export const DragIcon = sized(Drag, "DragIcon");
export const FemaleIcon = sized(Female, "FemaleIcon");
export const MaleIcon = sized(Male, "MaleIcon");
export const CopyIcon = sized(Copy, "CopyIcon");
export const EyeIcon = sized(Eye, "EyeIcon");
export const EyeOffIcon = sized(EyeClosed, "EyeOffIcon");
export const MailIcon = sized(Mail, "MailIcon");
export const MapPinIcon = sized(MapPin, "MapPinIcon");
export const ShareIcon = sized(ShareAndroid, "ShareIcon");
export const StarIcon = sized(Star, "StarIcon");
export const StarSolidIcon = sized(StarSolid, "StarSolidIcon");
export const LockIcon = sized(Lock, "LockIcon");
export const LinkIcon = sized(LinkIcoit, "LinkIcon");
export const ProfileIcon = sized(ProfileCircle, "ProfileIcon");
export const UsersIcon = sized(Group, "UsersIcon");
export const AlertTriangleIcon = sized(WarningTriangle, "AlertTriangleIcon");
export const InfoIcon = sized(InfoCircle, "InfoIcon");
export const BellIcon = sized(Bell, "BellIcon");
export const BellOffIcon = sized(BellOff, "BellOffIcon");
export const CloudSyncIcon = sized(CloudSync, "CloudSyncIcon");
export const CompassIcon = sized(Compass, "CompassIcon");
export const LeafIcon = sized(Leaf, "LeafIcon");
export const MedalIcon = sized(Medal, "MedalIcon");
export const PauseIcon = sized(Pause, "PauseIcon");
export const PlayIcon = sized(Play, "PlayIcon");
export const PrinterIcon = sized(Printer, "PrinterIcon");
export const PlusIcon = sized(Plus, "PlusIcon");
export const RefreshIcon = sized(Refresh, "RefreshIcon");
export const TimerIcon = sized(Timer, "TimerIcon");
export const TrashIcon = sized(Trash, "TrashIcon");
export const CameraIcon = sized(Camera, "CameraIcon");
export const ChevronLeftIcon = sized(NavArrowLeft, "ChevronLeftIcon");
export const HelpIcon = sized(HelpCircle, "HelpIcon");
export const MinusIcon = sized(Minus, "MinusIcon");
export const EditIcon = sized(EditPencil, "EditIcon");
export const SwapIcon = sized(DataTransferBoth, "SwapIcon");
export const SkipIcon = sized(FastArrowRight, "SkipIcon");
export const ExternalLinkIcon = sized(OpenNewWindow, "ExternalLinkIcon");
export const DatabaseIcon = sized(Database, "DatabaseIcon");
export const ChevronDownIcon = sized(NavArrowDown, "ChevronDownIcon");
export const CheckCircleIcon = sized(CheckCircle, "CheckCircleIcon");
export const HistoryIcon = sized(ClockRotateRight, "HistoryIcon");
export const ListIcon = sized(List, "ListIcon");
export const MapIcon = sized(MapGlyph, "MapIcon");
export const PlaySolidIcon = sized(PlaySolid, "PlaySolidIcon");
export const UndoIcon = sized(Undo, "UndoIcon");
export const ChevronUpIcon = sized(NavArrowUp, "ChevronUpIcon");
export const ScanBarcodeIcon = sized(ScanBarcode, "ScanBarcodeIcon");
export const ChatIcon = sized(ChatLines, "ChatIcon");
export const CutleryIcon = sized(Cutlery, "CutleryIcon");
export const SkipNextIcon = sized(SkipNext, "SkipNextIcon");
export const AlarmIcon = sized(Alarm, "AlarmIcon");
export const MoreIcon = sized(MoreHoriz, "MoreIcon");
export const FilterIcon = sized(FilterList, "FilterIcon");
export const SidebarCollapseIcon = sized(
  SidebarCollapse,
  "SidebarCollapseIcon",
);
export const SidebarExpandIcon = sized(SidebarExpand, "SidebarExpandIcon");
