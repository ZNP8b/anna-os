import {
  BookOpen,
  BriefcaseBusiness,
  Mail,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { appIds, type AppId, type WindowBounds } from "./types";

export type AppDefinition = {
  id: AppId;
  title: string;
  Icon: LucideIcon;
  initialBounds: WindowBounds;
  minimumSize: {
    width: number;
    height: number;
  };
};

type AppRegistry = {
  [Id in AppId]: AppDefinition & { id: Id };
};

export const appRegistry = {
  about: {
    id: "about",
    title: "Обо мне",
    Icon: UserRound,
    initialBounds: { x: 64, y: 48, width: 600, height: 480 },
    minimumSize: { width: 360, height: 280 },
  },
  works: {
    id: "works",
    title: "Работы",
    Icon: BriefcaseBusiness,
    initialBounds: { x: 96, y: 72, width: 720, height: 560 },
    minimumSize: { width: 380, height: 300 },
  },
  contacts: {
    id: "contacts",
    title: "Контакты",
    Icon: Mail,
    initialBounds: { x: 128, y: 96, width: 540, height: 440 },
    minimumSize: { width: 360, height: 280 },
  },
  resume: {
    id: "resume",
    title: "Резюме",
    Icon: BookOpen,
    initialBounds: { x: 160, y: 120, width: 660, height: 560 },
    minimumSize: { width: 380, height: 320 },
  },
} satisfies AppRegistry;

export { appIds };
