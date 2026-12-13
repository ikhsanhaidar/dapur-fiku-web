import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { menu, site } from "@/test/fixtures";
import { Countdown } from "../Countdown";
import { Events } from "./Events";
import { MenuThisWeek } from "./MenuThisWeek";
import { Reviews } from "./Reviews";

const rules = { cutoffTime: "18:00", maxDaysAhead: 14, closedDates: [] as string[] };

describe("Countdown", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-18T05:00:00Z")); // 12.00 WIB Jumat
  });
  afterEach(() => vi.useRealTimers());

  it("counts down to the cutoff of the first available date", async () => {
    render(<Countdown rules={rules} />);
    await act(async () => {});
    expect(screen.getByText("PO untuk Sabtu tutup dalam")).toBeInTheDocument();
    expect(screen.getByText("6j 0m")).toBeInTheDocument();
  });

  it("names the right day when tomorrow is closed", async () => {
    render(<Countdown rules={{ ...rules, closedDates: ["2026-12-19"] }} />);
    await act(async () => {});
    expect(screen.getByText("PO untuk Minggu tutup dalam")).toBeInTheDocument();
    expect(screen.getByText("30j 0m")).toBeInTheDocument();
  });

  it("says PO is closed when no date is open", async () => {
    render(<Countdown rules={{ ...rules, maxDaysAhead: 1, closedDates: ["2026-12-19"] }} />);
    await act(async () => {});
    expect(screen.getByText("PO sedang tutup")).toBeInTheDocument();
  });
});

describe("Reviews", () => {
  it("renders nothing without reviews", () => {
    const { container } = render(<Reviews reviews={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders each review", () => {
    render(<Reviews reviews={[{ name: "Bu Sari", text: "Nastarnya lembut." }]} />);
    expect(screen.getByRole("heading", { name: "Kata pelanggan" })).toBeInTheDocument();
    expect(screen.getByText("Bu Sari")).toBeInTheDocument();
  });
});

describe("Events", () => {
  it("opens WhatsApp with the events greeting", () => {
    render(<Events site={site} />);
    const link = screen.getByRole("link", { name: "Pesan untuk acara" });
    expect(new URL(link.getAttribute("href")!).searchParams.get("text")).toBe(site.events.whatsappGreeting);
  });
});

describe("MenuThisWeek", () => {
  it("shows the cheapest size as the starting price", () => {
    render(<MenuThisWeek menu={menu} />);
    const nastar = screen.getByText("Nastar").closest("li")!;
    expect(within(nastar).getByText("mulai Rp60.000")).toBeInTheDocument();
  });

  it("groups products by category", () => {
    render(<MenuThisWeek menu={menu} />);
    expect(screen.getByRole("heading", { name: "Jus" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kue kering" })).toBeInTheDocument();
  });
});
