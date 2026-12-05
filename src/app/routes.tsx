import type { RouteObject } from "react-router-dom";
import { IntroPage } from "../intro/IntroPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { RoutePlaceholderPage } from "../pages/RoutePlaceholderPage";

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <IntroPage />,
  },
  {
    path: "/resume",
    element: <RoutePlaceholderPage title="Резюме" />,
  },
  {
    path: "/works",
    element: <RoutePlaceholderPage title="Работы" />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
];
