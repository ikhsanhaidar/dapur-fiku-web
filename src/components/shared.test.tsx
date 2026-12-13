import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { site } from "@/test/fixtures";
import { PlaceholderBadge } from "./PlaceholderBadge";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

describe("SiteHeader", () => {
  it("menu variant links the logo home and offers a WhatsApp chat", () => {
    render(<SiteHeader variant="menu" site={site} />);
    const chat = screen.getByRole("link", { name: "Chat WhatsApp" });
    expect(chat.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/62/);
    expect(new URL(chat.getAttribute("href")!).searchParams.get("text")).toBe(site.askGreeting);
    expect(screen.getByRole("link", { name: "Ke beranda Dapur Fiku" })).toHaveAttribute("href", "/");
  });

  it("landing variant has a pre-order button to the menu", () => {
    render(<SiteHeader variant="landing" site={site} />);
    expect(screen.getByRole("link", { name: "Pre-order" })).toHaveAttribute("href", "/menu");
  });
});

describe("SiteFooter", () => {
  it("shows the given year and the social links", () => {
    render(<SiteFooter site={site} year={2027} />);
    expect(screen.getByText("© 2027 Dapur Fiku")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", site.instagram);
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("href", "/menu");
  });
});

describe("PlaceholderBadge", () => {
  it("renders nothing when not a placeholder", () => {
    const { container } = render(<PlaceholderBadge show={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders CONTOH when it is a placeholder", () => {
    render(<PlaceholderBadge show />);
    expect(screen.getByText("CONTOH")).toBeInTheDocument();
  });
});
