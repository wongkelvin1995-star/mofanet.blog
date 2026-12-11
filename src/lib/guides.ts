import { getCollection, type CollectionEntry } from 'astro:content';

export type Guide = CollectionEntry<'guides'>;

export async function getGuides(): Promise<Guide[]> {
  const all = await getCollection('guides');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const guideUrl = (g: Guide | string) => `/wiki/${typeof g === 'string' ? g : g.id}/`;

export const ymd = (d: Date) => d.toISOString().slice(0, 10);
