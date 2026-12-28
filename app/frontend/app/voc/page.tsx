import type { Metadata } from 'next';
import Link from 'next/link';
import Survey from './survey';
import { campaignId } from '@/lib/voc/storage';
import styles from './voc.module.css';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {title:'Votre avis compte — 974Darts',robots:{index:false,follow:false},alternates:{canonical:'/voc'}};
export default function VocPage(){const campaign=campaignId();return <main className={styles.page}>{process.env.VOC_CAMPAIGN_OPEN==='true' && campaign ? <Survey campaign={campaign}/> : <section className={styles.panel}><h1>Enquête 974Darts</h1><p>La campagne de consultation n’est pas ouverte actuellement.</p><Link href="/">Retour à 974Darts</Link></section>}</main>}
