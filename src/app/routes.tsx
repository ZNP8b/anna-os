import type { RouteObject } from "react-router-dom";
import { IntroPage } from "../intro/IntroPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { StandaloneLayout } from "../pages/StandaloneLayout";

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <IntroPage />,
  },
  {
    element: <StandaloneLayout />,
    children: [
      { path: "/about", element: <PortfolioRoutePage section="about" /> },
      { path: "/resume", element: <PortfolioRoutePage section="resume" /> },
      { path: "/works", element: <PortfolioRoutePage section="works" /> },
      {
        path: "/works/:slug",
        element: <PortfolioRoutePage section="project" />,
      },
      { path: "/contacts", element: <PortfolioRoutePage section="contacts" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
