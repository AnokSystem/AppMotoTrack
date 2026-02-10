import PocketBase from 'pocketbase';

const POCKETBASE_URL = 'https://api-base.anok.com.br';

const pb = new PocketBase(POCKETBASE_URL);

// Disable auto-cancellation to avoid issues with React re-renders
pb.autoCancellation(false);

/**
 * Get the public URL for a file stored in PocketBase.
 * @param record - The record containing the file (needs id and collectionId/collectionName)
 * @param filename - The filename stored in the record's file field
 */
export function getFileUrl(
  collectionIdOrName: string,
  recordId: string,
  filename: string
): string {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  return `${POCKETBASE_URL}/api/files/${collectionIdOrName}/${recordId}/${filename}`;
}

export default pb;
export { POCKETBASE_URL };
