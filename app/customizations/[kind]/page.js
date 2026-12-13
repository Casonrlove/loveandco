import Link from 'next/link';
import { notFound } from 'next/navigation';
import StoreImage from '@/components/StoreImage';
import { caption, libraryFiles } from '@/lib/design-library';

// To add samples, drop pictures into public/images/<kind>/. The file name is the caption
// ("vine-script.png" shows as "Vine Script").
// Folders become headings: motifs/boy/animals/lion.png is listed under Boy, then Animals.
const PAGES = { fonts: 'Fonts', monograms: 'Monograms', motifs: 'Motifs' };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((kind) => ({ kind }));
export async function generateMetadata({ params }) {
  return { title: PAGES[(await params).kind] };
}

export default async function DesignLibraryPage({ params }) {
  const { kind } = await params;
  if (!PAGES[kind]) notFound();
  const base = `/images/${kind}/`;
  const files = libraryFiles(kind);
  const sections = {};
  for (const file of files) {
    const [section = '', group = ''] = file.split('/').slice(0, -1);
    sections[section] ??= {};
    (sections[section][group] ??= []).push(file);
  }
  return <main className={`design-library design-library-${kind}`}>
    <p>Don’t see the one you have in mind? Tell me in the notes box when you order, with a link to the design, and I’ll do my best to match it.</p>
    <h1>{PAGES[kind]}</h1>
    {files.length === 0 && <p>Samples are coming soon. <Link href="/contact">Ask me</Link> and I’ll send you what’s available.</p>}
    {Object.entries(sections).map(([section, groups]) => <section key={section}>
      {section && <h2>{caption(section)}</h2>}
      {Object.entries(groups).map(([group, names]) => <div key={group}>
        {group && <h3>{caption(group)}</h3>}
        <ul>{names.map((file) => <li key={file}><StoreImage src={base + file} alt={caption(file)} width={400} height={400} sizes="(min-width: 800px) 25vw, 50vw" /><span>{caption(file)}</span></li>)}</ul>
      </div>)}
    </section>)}
  </main>;
}
