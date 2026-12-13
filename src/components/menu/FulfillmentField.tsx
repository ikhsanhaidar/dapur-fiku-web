import type { Site } from "@/lib/content";
import type { Fulfillment } from "@/lib/order";
import styles from "./menu.module.css";
import { MAX_ADDRESS_LENGTH, MAX_NAME_LENGTH } from "./useOrderState";

export function FulfillmentField({
  site,
  fulfillment,
  address,
  name,
  onFulfillment,
  onAddress,
  onName,
}: {
  site: Site;
  fulfillment: Fulfillment;
  address: string;
  name: string;
  onFulfillment: (value: Fulfillment) => void;
  onAddress: (value: string) => void;
  onName: (value: string) => void;
}) {
  return (
    <>
      <fieldset className={styles.fieldset}>
        <legend className="eyebrow">Cara terima</legend>
        <div className={styles.segmented}>
          {(
            [
              ["pickup", "Ambil sendiri"],
              ["delivery", "Diantar"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className={styles.segment}>
              <input
                type="radio"
                name="cara-terima"
                value={value}
                checked={fulfillment === value}
                onChange={() => onFulfillment(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {fulfillment === "pickup" ? (
          <p className={styles.hint}>
            Ambil di {site.address} · {site.pickupHours}
          </p>
        ) : (
          <div className={styles.field}>
            <label htmlFor="alamat" className="label">
              Alamat pengantaran
            </label>
            <textarea
              id="alamat"
              rows={3}
              value={address}
              maxLength={MAX_ADDRESS_LENGTH}
              autoComplete="street-address"
              onChange={(e) => onAddress(e.target.value)}
            />
            <p className={styles.hint}>Ongkir dikonfirmasi via WhatsApp.</p>
          </div>
        )}
      </fieldset>
      <div className={styles.field}>
        <label htmlFor="nama" className="label">
          Nama pemesan
        </label>
        <input
          id="nama"
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="name"
          onChange={(e) => onName(e.target.value)}
        />
      </div>
    </>
  );
}
