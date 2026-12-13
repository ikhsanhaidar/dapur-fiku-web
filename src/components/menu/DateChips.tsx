import { formatDateChip, formatDateLong } from "@/lib/dates";
import styles from "./menu.module.css";

export function DateChips({
  dates,
  value,
  onChange,
}: {
  dates: string[] | null;
  value: string | null;
  onChange: (date: string) => void;
}) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className="eyebrow">Tanggal ambil / antar</legend>
      {dates === null ? (
        <p className={styles.hint}>Memuat tanggal…</p>
      ) : dates.length === 0 ? (
        <p className={styles.hint}>Belum ada tanggal yang dibuka. Tanya kami via WhatsApp.</p>
      ) : (
        <div className={styles.chips}>
          {dates.map((date) => {
            const chip = formatDateChip(date);
            return (
              <label key={date} className={styles.chip}>
                <input
                  type="radio"
                  name="tanggal"
                  value={date}
                  checked={value === date}
                  onChange={() => onChange(date)}
                  aria-label={formatDateLong(date)}
                />
                <span className={styles.chipWeekday}>{chip.weekday}</span>
                <span className={styles.chipDay}>{chip.day}</span>
                <span className={styles.chipMonth}>{chip.month}</span>
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
