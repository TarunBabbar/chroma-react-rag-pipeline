import { config } from '../config';

export interface Chunk {
  text: string;
  pageNumber: number;
  charStart: number;
  charEnd: number;
}

export function chunkDocument(text: string, pageNumber: number = 1): Chunk[] {
  const chunks: Chunk[] = [];
  const size = config.chunkSize;
  const overlap = config.chunkOverlap;
  let start = 0;

  if (text.length === 0) return [];

  while (start < text.length) {
    let end = start + size;
    if (end >= text.length) {
      chunks.push({
        text: text.slice(start).trim(),
        pageNumber,
        charStart: start,
        charEnd: text.length,
      });
      break;
    } else {
      // Try to break at a sentence or paragraph boundary
      const searchEnd = Math.min(end + overlap, text.length);
      const segment = text.slice(end, searchEnd);
      const sentenceBreak = segment.search(/[.!?]\s/);
      const paraBreak = segment.search(/\n\n/);
      const spaceBreak = segment.search(/\s/);

      let breakOffset = -1;
      if (paraBreak !== -1 && paraBreak <= overlap) breakOffset = paraBreak + 2;
      else if (sentenceBreak !== -1 && sentenceBreak <= overlap) breakOffset = sentenceBreak + 2;
      else if (spaceBreak !== -1 && spaceBreak <= overlap) breakOffset = spaceBreak + 1;

      if (breakOffset !== -1) {
        end += breakOffset;
      }
    }

    chunks.push({
      text: text.slice(start, end).trim(),
      pageNumber,
      charStart: start,
      charEnd: end,
    });

    start = end - overlap;
    if (start < 0) start = 0;
  }

  return chunks;
}
