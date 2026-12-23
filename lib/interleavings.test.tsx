// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Orders of events a model checker (TLA-ts) found to break the UI, replayed on the real components.

const nav = vi.hoisted(() => ({ pathname: "/", push: vi.fn(), prefetch: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => nav }));

const scrollTo = vi.fn();
let root: Root;
let host: HTMLElement;
const render = (node: ReactNode) => act(async () => root.render(node));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("scrollTo", scrollTo);
  Object.assign(SVGElement.prototype, { getBBox: () => ({ x: 0, y: 0, width: 200, height: 124 }) });
  nav.pathname = "/";
  nav.push.mockClear();
  scrollTo.mockClear();
  history.replaceState({}, "", "/");
  sessionStorage.clear();
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.innerHTML = "";
  document.documentElement.className = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function transition() {
  const { PageTransition } = await import("@/components/page-transition");
  await render(<PageTransition />);
  return {
    click(href: string) {
      const a = document.body.appendChild(document.createElement("a"));
      a.href = href;
      a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    },
    back(path: string) {
      history.replaceState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    },
    async lands(path: string) {
      history.replaceState({}, "", path);
      nav.pathname = path;
      await render(<PageTransition />);
    },
  };
}

it("a pushed page starts at the top, even when it lands after the bars gave up waiting", async () => {
  for (const loadMs of [100, 4000]) {
    scrollTo.mockClear();
    const t = await transition();
    t.click("/ask");
    await wait(300 + loadMs);
    expect(nav.push).toHaveBeenLastCalledWith("/ask", { scroll: false });
    await t.lands("/ask");
    expect(scrollTo, `${loadMs} ms`).toHaveBeenCalledTimes(1);
    await wait(500);
    await t.lands("/");
    await wait(3500);
  }
});

it("a link clicked while Back is loading still navigates", async () => {
  const t = await transition();
  t.back("/work/umamin");
  await wait(100);
  t.click("/ask");
  await wait(60);
  await t.lands("/work/umamin"); // the Back page lands while the bars close for the click
  expect(scrollTo, "Back keeps its own scroll position").not.toHaveBeenCalled();
  await wait(1000);
  expect(nav.push).toHaveBeenCalledTimes(1);
});

it("a link clicked just before Back's safety timer runs out still navigates", async () => {
  const t = await transition();
  t.back("/work/umamin");
  await wait(2450);
  t.click("/ask");
  await wait(1000);
  expect(nav.push).toHaveBeenCalledTimes(1); // Next now drops the Back page, so only /ask can land
  await t.lands("/ask");
  expect(scrollTo).toHaveBeenCalledTimes(1);
});

it("Back cancels a click whose page hasn't started loading", async () => {
  const t = await transition();
  t.click("/ask");
  await wait(100);
  t.back("/work/umamin");
  await t.lands("/work/umamin");
  await wait(4000);
  expect(nav.push).not.toHaveBeenCalled();
  expect(scrollTo).not.toHaveBeenCalled();
  t.click("/ask");
  await wait(300);
  expect(nav.push).toHaveBeenCalledTimes(1);
});

it("the owl's lids match the theme, whenever it is switched", async () => {
  const { OWL_LIDS } = await import("@/lib/owl");
  const { toggleTheme, getTheme } = await import("@/lib/theme");
  const { OwlStage } = await import("@/components/owl-stage");
  const round = (points: string) => points.match(/-?[\d.]+/g)!.map((n) => Number(n).toFixed(1)).join(" ");
  for (const at of [200, 1000, 1500, 1900, 4000]) {
    sessionStorage.clear();
    document.documentElement.dataset.theme = "day";
    document.documentElement.classList.add("intro");
    await render(<OwlStage />);
    await wait(at);
    toggleTheme();
    await wait(5000);
    expect(document.documentElement.classList.contains("intro-js")).toBe(false);
    const lids = [...host.querySelectorAll("polygon")].map((p) => round(p.getAttribute("points")!));
    expect(lids, `switched at ${at} ms`).toContain(round(OWL_LIDS[getTheme()].left));
    await render(null);
  }
});

it("says so when an answer was cut off, and only then", async () => {
  const { AskForm } = await import("@/components/ask/ask-form");
  const { END_OF_ANSWER } = await import("@/lib/ask/stream");
  for (const complete of [false, true]) {
    vi.stubGlobal("fetch", async () => new Response("Lhiam built Umamin" + (complete ? END_OF_ANSWER : "")));
    await render(<AskForm key={String(complete)} />);
    await act(async () => host.querySelector<HTMLButtonElement>("ul button")!.click());
    await wait(100);
    const said = host.querySelector("[aria-live]")!.textContent!;
    expect(said).toContain("Lhiam built Umamin");
    expect(said).not.toContain(END_OF_ANSWER);
    expect(said.includes("cut off"), `complete: ${complete}`).toBe(!complete);
  }
});
