import { expect, it } from "vitest";
import { formatRupiah } from "./money";

it("formatRupiah", () => {
  expect(formatRupiah(186000)).toBe("Rp186.000");
  expect(formatRupiah(6000)).toBe("Rp6.000");
  expect(formatRupiah(0)).toBe("Rp0");
  expect(formatRupiah(1250000)).toBe("Rp1.250.000");
});
