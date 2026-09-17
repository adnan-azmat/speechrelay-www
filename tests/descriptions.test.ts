import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { metadata as layout } from "@/app/layout";
import { APP_DIR, appRoutes } from "./helpers/app-routes";
import { textOf } from "./helpers/html";

type PageModule = {
  default: ComponentType;
  metadata?: { description?: string };
};

// A route without its own description renders the layout's, as the home page
// does, so that is the description a search engine sees for it.
const pages = await Promise.all(
  appRoutes().map(async (route) => {
    const page = (await import(
      `${APP_DIR}${route.slice(1)}/page.tsx`
    )) as PageModule;
    return {
      route,
      description: String(page.metadata?.description ?? layout.description),
      text: textOf(renderToStaticMarkup(createElement(page.default))),
    };
  }),
);

describe("page descriptions (#134)", () => {
  it("gives every route its own description of a length search results keep", () => {
    expect(new Set(pages.map((page) => page.description)).size).toBe(
      pages.length,
    );
    for (const { route, description } of pages)
      expect(description.length, route).toBeLessThanOrEqual(160);
  });

  it("states no number the page itself does not state", () => {
    for (const { route, description, text } of pages)
      for (const number of description.match(/\d+(?:[.,]\d+)*/g) ?? [])
        expect(text, `${route} description says ${number}`).toContain(number);
  });
});
