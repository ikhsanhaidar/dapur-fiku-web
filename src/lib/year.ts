import { cacheLife } from "next/cache";

// Tahun dihitung ulang paling lama sehari sekali; render server tidak boleh membaca jam langsung.
export async function currentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
