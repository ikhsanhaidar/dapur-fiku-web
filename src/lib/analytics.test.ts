import { afterEach, describe, expect, it, vi } from "vitest";
import { track } from "./analytics";

type WithUmami = { umami?: { track: (event: string) => void } };

afterEach(() => {
  delete (window as WithUmami).umami;
});

describe("track", () => {
  it("does nothing when the analytics script is not loaded", () => {
    expect(() => track("kirim_whatsapp")).not.toThrow();
  });

  it("sends the event to Umami when loaded", () => {
    const spy = vi.fn();
    (window as WithUmami).umami = { track: spy };
    track("pesan_acara");
    expect(spy).toHaveBeenCalledWith("pesan_acara");
  });

  it("never breaks the click when the provider throws", () => {
    (window as WithUmami).umami = {
      track: () => {
        throw new Error("blocked");
      },
    };
    expect(() => track("tanya_whatsapp")).not.toThrow();
  });
});
