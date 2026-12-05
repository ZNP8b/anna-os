import {
  index,
  layout,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("routes/standalone.tsx", [
    route("about", "routes/about.tsx"),
    route("resume", "routes/resume.tsx"),
    route("works", "routes/works.tsx"),
    route("works/:slug", "routes/project.tsx"),
    route("contacts", "routes/contacts.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;
