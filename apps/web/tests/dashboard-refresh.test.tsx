// @vitest-environment jsdom
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/components/navbar", () => ({ Navbar: () => null }));

let root: Root | undefined;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.resetModules();
  router.replace.mockClear();
  window.localStorage.clear();
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  document.body.innerHTML = "";
});

// A refresh sends server HTML first, then React takes it over in the browser.
async function refreshDashboard() {
  const { default: DashboardLayout } = await import("@/app/(dashboard)/layout");
  const page = <DashboardLayout>My projects</DashboardLayout>;
  const container = document.createElement("div");
  document.body.append(container);
  container.innerHTML = renderToString(page);
  await act(async () => {
    root = hydrateRoot(container, page);
  });
  return container;
}

test("refreshing the dashboard keeps a signed-in user there", async () => {
  const user = { id: "1", email: "a@example.com", name: "A", role: "user" };
  window.localStorage.setItem("mockapi-auth", JSON.stringify({ state: { token: "t", user }, version: 0 }));

  const container = await refreshDashboard();

  expect(router.replace).not.toHaveBeenCalled();
  expect(container.textContent).toContain("My projects");
});

test("a signed-out visitor is still sent to login", async () => {
  const container = await refreshDashboard();

  expect(router.replace).toHaveBeenCalledWith("/login");
  expect(container.textContent).not.toContain("My projects");
});

test("signing out sends the user to login", async () => {
  window.localStorage.setItem("mockapi-auth", JSON.stringify({ state: { token: "t", user: null }, version: 0 }));
  const container = await refreshDashboard();
  const { useAuthStore } = await import("@/store/auth");

  await act(async () => useAuthStore.getState().clearAuth());

  expect(router.replace).toHaveBeenCalledWith("/login");
  expect(container.textContent).not.toContain("My projects");
});
