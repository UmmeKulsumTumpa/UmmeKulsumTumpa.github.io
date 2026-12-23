import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

type OrderedKey = { [K in CollectionKey]: CollectionEntry<K>['data'] extends { order: number } ? K : never }[CollectionKey];

/** A YAML collection in the order of its file. */
export async function getOrdered<K extends OrderedKey>(name: K): Promise<CollectionEntry<K>['data'][]> {
  const entries = (await getCollection(name)) as { data: CollectionEntry<K>['data'] & { order: number } }[];
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}
