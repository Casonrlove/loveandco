// The pictures on the Customizations pages are also the menu choices on Little Loves listings,
// so adding or renaming a file in public/images/<kind>/ updates both.
import images from './generated-images.json' with { type: 'json' };

export const caption = (file) => file.split('/').at(-1).replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

// Paths below public/images/<kind>/, in the order they are listed.
export function libraryFiles(kind) {
  const base = `/images/${kind}/`;
  return Object.keys(images).filter((src) => src.startsWith(base)).map((src) => src.slice(base.length))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

export const libraryOptions = (kind) => libraryFiles(kind).map((file) => {
  const folders = file.split('/').slice(0, -1);
  return { value: file.split('/').at(-1).replace(/\.\w+$/, ''), label: caption(file), src: `/images/${kind}/${file}`, ...(folders.length ? { group: folders.map(caption).join(' · ') } : {}) };
});
