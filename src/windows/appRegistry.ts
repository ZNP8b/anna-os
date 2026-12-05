import {
  BookOpen,
  BriefcaseBusiness,
  Mail,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import type { WindowBounds } from "./types";
import { AboutApp } from "../applications/about/AboutApp";
import { ContactsApp } from "../applications/contacts/ContactsApp";
import { ResumeApp } from "../applications/resume/ResumeApp";
import { WorksApp } from "../applications/works/WorksApp";

export type AppDefinition = {
  title: string;
  Icon: LucideIcon;
  Component: ComponentType;
  initialBounds: WindowBounds;
  minimumSize: {
    width: number;
    height: number;
  };
};

export const appRegistry = {
  about: {
    title: "Обо мне",
    Icon: UserRound,
    Component: AboutApp,
    initialBounds: { x: 64, y: 20, width: 900, height: 700 },
    minimumSize: { width: 360, height: 280 },
  },
  works: {
    title: "Работы",
    Icon: BriefcaseBusiness,
    Component: WorksApp,
    initialBounds: { x: 96, y: 20, width: 1100, height: 700 },
    minimumSize: { width: 380, height: 300 },
  },
  contacts: {
    title: "Контакты",
    Icon: Mail,
    Component: ContactsApp,
    initialBounds: { x: 128, y: 20, width: 650, height: 480 },
    minimumSize: { width: 360, height: 280 },
  },
  resume: {
    title: "Резюме",
    Icon: BookOpen,
    Component: ResumeApp,
    initialBounds: { x: 196, y: 20, width: 1000, height: 700 },
    minimumSize: { width: 380, height: 320 },
  },
} satisfies Record<string, AppDefinition>;

export type AppId = keyof typeof appRegistry;
