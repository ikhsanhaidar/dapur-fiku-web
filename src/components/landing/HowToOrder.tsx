import styles from "./landing.module.css";

const steps = ["Pilih menu", "Pilih tanggal", "Kirim ke WhatsApp & bayar", "Ambil / diantar"];

export function HowToOrder() {
  return (
    <section className={styles.section}>
      <span className="eyebrow">Cara pesan</span>
      <h2 className={styles.h2}>
        Empat langkah, <em>beres.</em>
      </h2>
      <ol className={styles.steps}>
        {steps.map((step, i) => (
          <li key={step}>
            <span className={styles.stepNumber}>{i + 1}</span>
            <span className="label">{step}</span>
          </li>
        ))}
      </ol>
      <p className={styles.note}>Instruksi bayar (QRIS atau transfer) dikirim owner lewat WhatsApp setelah pesanan dicek.</p>
    </section>
  );
}
