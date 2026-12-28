import Link from "next/link";
import { campaignId } from "@/lib/voc/storage";
import styles from "./VocInvitation.module.css";

export function VocInvitation() {
  if (process.env.VOC_CAMPAIGN_OPEN !== "true" || !campaignId()) return null;
  return (
    <section className={styles.invitation} aria-label="Consultation des joueurs 974Darts">
      <div>
        <p className={styles.eyebrow}>CONSULTATION DES JOUEURS</p>
        <h2>Votre avis fait avancer 974Darts.</h2>
        <p>Vous utilisez le site ou non ? Dites-nous ce qui vous serait utile. Quelques minutes, sans compte ni nom.</p>
      </div>
      <Link href="/voc" className={styles.action}>Donner mon avis <span aria-hidden="true">→</span></Link>
    </section>
  );
}
