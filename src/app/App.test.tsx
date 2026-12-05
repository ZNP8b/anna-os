import { act, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import {
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from "react-router";
import { IntroPage } from "../intro/IntroPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { StandaloneLayout } from "../pages/StandaloneLayout";

const appRoutes: RouteObject[] = [
  { path: "/", element: <IntroPage /> },
  {
    element: <StandaloneLayout />,
    children: [
      { path: "about", element: <PortfolioRoutePage section="about" /> },
      { path: "resume", element: <PortfolioRoutePage section="resume" /> },
      { path: "works", element: <PortfolioRoutePage section="works" /> },
      {
        path: "works/:slug",
        element: <PortfolioRoutePage section="project" />,
      },
      { path: "contacts", element: <PortfolioRoutePage section="contacts" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

test("the root route immediately renders the minimal AnnaOS entry page", () => {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ["/"],
  });

  render(<RouterProvider router={router} />);

  expect(
    screen.getByRole("heading", { level: 1, name: "AnnaOS" }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test.each([
  ["/resume", "Резюме"],
  ["/works", "Работы"],
])("renders the placeholder for %s", (path, title) => {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: [path],
  });

  render(<RouterProvider router={router} />);

  expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "Вернуться на главную" }),
  ).toHaveAttribute("href", "/");
});

test("renders a 404 page with a link to the home page for an unknown route", () => {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ["/unknown"],
  });

  render(<RouterProvider router={router} />);

  expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute(
    "href",
    "/",
  );
});

test("supports browser-like back and forward history navigation", async () => {
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ["/", "/works"],
  });

  render(<RouterProvider router={router} />);
  expect(screen.getByRole("heading", { name: "Работы" })).toBeInTheDocument();

  await act(async () => {
    await router.navigate(-1);
  });
  expect(
    screen.getByRole("heading", { name: "AnnaOS" }),
  ).toBeInTheDocument();

  await act(async () => {
    await router.navigate(1);
  });
  expect(screen.getByRole("heading", { name: "Работы" })).toBeInTheDocument();
});
