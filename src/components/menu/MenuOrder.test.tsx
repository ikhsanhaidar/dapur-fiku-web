import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { menu, site } from "@/test/fixtures";
import { MenuOrder } from "./MenuOrder";

const STORAGE_KEY = "dapurfiku-order-v1";

async function setup() {
  const user = userEvent.setup();
  render(<MenuOrder menu={menu} site={site} />);
  await act(async () => {});
  return user;
}

const sendButton = () => screen.getByRole("button", { name: "Kirim ke WhatsApp" });
const sendLink = () => screen.getByRole("link", { name: "Kirim ke WhatsApp" });
const messageOf = (link: HTMLElement) => new URL(link.getAttribute("href")!).searchParams.get("text")!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-18T05:00:00Z")); // 12.00 WIB Jumat
  sessionStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("MenuOrder", () => {
  it("starts disabled and says what is missing", async () => {
    await setup();
    expect(sendButton()).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Pilih minimal 1 menu")).toBeInTheDocument();
  });

  it("shows the cutoff for the first available date", async () => {
    await setup();
    expect(screen.getByText(/PO untuk Sabtu tutup pukul 18\.00/)).toBeInTheDocument();
  });

  it("builds a complete delivery order", async () => {
    const user = await setup();
    await user.click(screen.getByRole("button", { name: "Tambah Nastar Toples besar" }));
    await user.click(screen.getByRole("button", { name: "Tambah Nastar Toples besar" }));
    expect(screen.getByText(/2 item/)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Minggu, 20 Desember 2026" }));
    await user.click(screen.getByRole("radio", { name: "Diantar" }));
    await user.type(screen.getByLabelText("Alamat pengantaran"), "Jl. Melati 5");
    await user.type(screen.getByLabelText("Nama pemesan"), "Rina");

    const link = sendLink();
    expect(link.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/6281234567890\?text=/);
    const text = messageOf(link);
    expect(text).toContain("- Nastar (Toples besar) x 2");
    expect(text).toContain("Diantar ke: Jl. Melati 5");
    expect(text.endsWith("(dari website)")).toBe(true);
  });

  it("blocks a product that is full on the chosen date", async () => {
    const user = await setup();
    await user.click(screen.getByRole("button", { name: "Tambah Jus Mangga Botol 1 L" }));
    await user.click(screen.getByRole("radio", { name: "Sabtu, 19 Desember 2026" }));
    await user.type(screen.getByLabelText("Nama pemesan"), "Rina");

    expect(screen.getByText("Jus Mangga penuh di tanggal ini")).toBeInTheDocument();
    expect(sendButton()).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Tambah Jus Mangga Botol 1 L" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Kurangi Jus Mangga Botol 1 L" })).toBeEnabled();
  });

  it("refuses to send a date whose cutoff passed while the page was open", async () => {
    vi.setSystemTime(new Date("2026-12-18T10:59:50Z")); // 17.59.50 WIB
    const user = await setup();
    await user.click(screen.getByRole("button", { name: "Tambah Nastar Toples kecil" }));
    await user.click(screen.getByRole("radio", { name: "Sabtu, 19 Desember 2026" }));
    await user.type(screen.getByLabelText("Nama pemesan"), "Rina");
    const link = sendLink();

    vi.setSystemTime(new Date("2026-12-18T11:00:30Z")); // lewat cutoff 18.00 WIB
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    act(() => {
      link.dispatchEvent(click);
    });

    expect(click.defaultPrevented).toBe(true);
    expect(screen.queryByRole("radio", { name: "Sabtu, 19 Desember 2026" })).not.toBeInTheDocument();
    expect(screen.getByText("Pilih tanggal")).toBeInTheDocument();
  });

  it("counts rapid taps that land before a re-render", async () => {
    await setup();
    const add = screen.getByRole("button", { name: "Tambah Nastar Toples besar" });
    act(() => {
      add.click();
      add.click();
    });
    expect(screen.getByText(/2 item/)).toBeInTheDocument();
  });

  it("does not go past 99 of one size", async () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ quantities: { "nastar:kecil": 99 } }));
    const user = await setup();
    expect(screen.getByText(/99 item/)).toBeInTheDocument();
    const add = screen.getByRole("button", { name: "Tambah Nastar Toples kecil" });
    expect(add).toBeDisabled();
    await user.click(add);
    expect(screen.getByText(/99 item/)).toBeInTheDocument();
  });

  it("restores a saved order but drops a date that is no longer available", async () => {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ quantities: { "nastar:kecil": 1 }, date: "2026-12-18", name: "Rina" }),
    );
    await setup();
    expect(screen.getByText(/1 item/)).toBeInTheDocument();
    expect(screen.getByLabelText("Nama pemesan")).toHaveValue("Rina");
    expect(screen.getByText("Pilih tanggal")).toBeInTheDocument();
  });

  it("filters by category", async () => {
    const user = await setup();
    await user.click(screen.getByRole("button", { name: "Jus" }));
    const list = screen.getByRole("list", { name: "Daftar menu" });
    expect(within(list).queryByText("Nastar")).not.toBeInTheDocument();
    expect(within(list).getByText("Jus Mangga")).toBeInTheDocument();
  });
});
