import { expect, test } from "vitest";

test("provides DOM matchers for component tests", () => {
  const element = document.createElement("main");
  document.body.append(element);

  expect(element).toBeInTheDocument();

  element.remove();
});
