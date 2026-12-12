import Link from 'next/link';
import { notFound } from 'next/navigation';
import StoreImage from '@/components/StoreImage';
import images from '@/lib/generated-images.json';

// To add samples, drop pictures into public/images/<kind>/. The file name is the caption
// ("vine-script.png" shows as "Vine Script").
const PAGES = { fonts: 'Fonts', monograms: 'Monograms', motifs: 'Motifs' };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((kind) => ({ kind }));
export async function generateMetadata({ params }) {
  return { title: PAGES[(await params).kind] };
}

const caption = (file) => file.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

export default async function DesignLibraryPage({ params }) {
  const { kind } = await params;
  if (!PAGES[kind]) notFound();
  const files = Object.keys(images).filter((src) => src.startsWith(`/images/${kind}/`)).map((src) => src.split('/').at(-1))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return <main className="design-library">
    <p>Don’t see the one you have in mind? Tell me in the notes box when you order, with a link to the design, and I’ll do my best to match it.</p>
    <h1>{PAGES[kind]}</h1>
    {files.length
      ? <ul>{files.map((file) => <li key={file}><StoreImage src={`/images/${kind}/${file}`} alt={caption(file)} width={400} height={400} sizes="(min-width: 800px) 25vw, 50vw" /><span>{caption(file)}</span></li>)}</ul>
      : <p>Samples are coming soon. <Link href="/contact">Ask me</Link> and I’ll send you what’s available.</p>}
  </main>;
}
