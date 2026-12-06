import {
  BookOpen,
  Bot,
  BriefcaseBusiness,
  Globe,
  Mail,
  Layers3,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import type { WindowBounds } from "./types";
import { AboutApp } from "../applications/about/AboutApp";
import { AIStudioApp } from "../applications/ai-studio/AIStudioApp";
import { ContactsApp } from "../applications/contacts/ContactsApp";
import { ResumeApp } from "../applications/resume/ResumeApp";
import { WorksApp } from "../applications/works/WorksApp";
import { PhotoshopApp } from "../applications/photoshop/PhotoshopApp";
import { BrowserApp } from "../applications/browser/BrowserApp";

export type AppDefinition = {
  title: string;
  Icon: LucideIcon;
  Component: ComponentType;
  contentLayout: "document" | "application";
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
    contentLayout: "document",
    initialBounds: { x: 64, y: -50, width: 900, height: 700 },
    minimumSize: { width: 360, height: 280 },
  },
  works: {
    title: "Работы",
    Icon: BriefcaseBusiness,
    Component: WorksApp,
    contentLayout: "document",
    initialBounds: { x: 96, y: 0, width: 1100, height: 600 },
    minimumSize: { width: 380, height: 300 },
  },
  contacts: {
    title: "Контакты",
    Icon: Mail,
    Component: ContactsApp,
    contentLayout: "document",
    initialBounds: { x: 128, y: -50, width: 800, height: 700 },
    minimumSize: { width: 360, height: 280 },
  },
  resume: {
    title: "Резюме",
    Icon: BookOpen,
    Component: ResumeApp,
    contentLayout: "document",
    initialBounds: { x: 196, y: -50, width: 1000, height: 700 },
    minimumSize: { width: 380, height: 320 },
  },
  aiStudio: {
    title: "AI Studio",
    Icon: Bot,
    Component: AIStudioApp,
    contentLayout: "application",
    initialBounds: { x: 120, y: 40, width: 1000, height: 700 },
    minimumSize: { width: 480, height: 360 },
  },
  photoshop: {
    title: "Photoshop",
    Icon: Layers3,
    Component: PhotoshopApp,
    contentLayout: "application",
    initialBounds: { x: 88, y: 28, width: 1100, height: 750 },
    minimumSize: { width: 360, height: 320 },
  },
  browser: {
    title: "Browser",
    Icon: Globe,
    Component: BrowserApp,
    contentLayout: "application",
    initialBounds: { x: 72, y: 24, width: 1200, height: 800 },
    minimumSize: { width: 480, height: 360 },
  },
} satisfies Record<string, AppDefinition>;

export type AppId = keyof typeof appRegistry;

export const startupAppIds = [
  "aiStudio",
  "photoshop",
  "browser",
] satisfies readonly AppId[];
