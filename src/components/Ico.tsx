// Phosphor duotone ikonok egy helyen: a második réteg korallszínű (lásd .ico a globals.css-ben).
import type { Icon } from "@phosphor-icons/react";
import {
  BookOpenText,
  PencilLine,
  Target,
  Timer,
  Baby,
  Clock,
  Brain,
  GameController,
  Eye,
  Eyeglasses,
  GraduationCap,
  GlobeHemisphereEast,
  Crosshair,
  Triangle,
  HardHat,
  Monitor,
  Sun,
  Palette,
  ChatsCircle,
  Aperture,
  HandPointing,
  ChalkboardTeacher,
  CalendarCheck,
  Gauge,
  CircleHalf,
  MagnifyingGlass,
  Eyedropper,
} from "@phosphor-icons/react/dist/ssr";

export const icons = {
  read: BookOpenText,
  write: PencilLine,
  focus: Target,
  tempo: Timer,
  kid: Baby,
  clock: Clock,
  brain: Brain,
  game: GameController,
  eye: Eye,
  glasses: Eyeglasses,
  school: GraduationCap,
  globe: GlobeHemisphereEast,
  track: Crosshair,
  prism: Triangle,
  safety: HardHat,
  screen: Monitor,
  sun: Sun,
  colour: Palette,
  talk: ChatsCircle,
  lens: Aperture,
  fit: HandPointing,
  teach: ChalkboardTeacher,
  follow: CalendarCheck,
  pressure: Gauge,
  cornea: CircleHalf,
  search: MagnifyingGlass,
  drop: Eyedropper,
} satisfies Record<string, Icon>;

export type IcoName = keyof typeof icons;

export default function Ico({ name, size = 20 }: { name: IcoName; size?: number }) {
  const C = icons[name];
  return <C className="ico" size={size} weight="duotone" aria-hidden="true" />;
}

// a definíciós tételek címéből választott ikon
const rules: [RegExp, IcoName][] = [
  [/progressz|multifok/i, "glasses"],
  [/prizm/i, "prism"],
  [/sport|munkav/i, "safety"],
  [/számítógép|szemnyugalmi/i, "screen"],
  [/uv|nap/i, "sun"],
  [/szín/i, "colour"],
  [/történet/i, "talk"],
  [/kiválaszt/i, "lens"],
  [/^illeszt/i, "fit"],
  [/okítás|tanács/i, "teach"],
  [/követés/i, "follow"],
  [/tonometr/i, "pressure"],
  [/kerato/i, "cornea"],
  [/szűrő/i, "search"],
  [/szemfen/i, "focus"],
  [/szemvizsg/i, "eye"],
];
export const iconFor = (title: string): IcoName => rules.find(([r]) => r.test(title))?.[1] ?? "eye";
