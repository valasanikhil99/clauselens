/**
 * Core RAG Engine for ClauseLens
 * Implements Policy Segmentation, Evidence Chunking, and BM25 Retrieval Indexing
 */

import type { Requirement, EvidenceChunk, RetrievalCandidate } from '../types/index.ts';

// Standard English stop words
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any',
  'are', 'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'but', 'by', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did',
  'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each',
  'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have',
  'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s',
  'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll',
  'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself',
  'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not',
  'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll',
  'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s',
  'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s',
  'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those',
  'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we',
  'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s',
  'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom',
  'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll',
  'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
]);

/**
 * Tokenize string into normalized terms, stripping punctuation and stop words
 */
export function tokenize(text: string): string[] {
  if (!text) return [];
  const words = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/);

  const tokens: string[] = [];
  for (const raw of words) {
    const word = raw.replace(/^[-_]+|[-_]+$/g, '');
    if (word.length >= 2 && !STOP_WORDS.has(word)) {
      tokens.push(word);
    }
  }
  return tokens;
}

/**
 * Segment raw policy text into numbered Requirement objects
 */
export function segmentPolicy(rawText: string): Requirement[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.split(/\r?\n/);
  const requirements: Requirement[] = [];
  let reqCount = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Remove markdown headers or lists prefixes like "1.", "1)", "[1]", "-", "*", "•"
    const cleaned = trimmed
      .replace(/^#{1,6}\s+/, '')
      .replace(/^(\d+[\.\)]|\[\d+\]|[\*\-\•])\s+/, '')
      .trim();

    if (!cleaned) continue;

    reqCount++;
    const id = `REQ-${String(reqCount).padStart(2, '0')}`;
    requirements.push({
      id,
      index: reqCount,
      text: cleaned,
    });
  }

  return requirements;
}

/**
 * Segment raw evidence/SOP text into distinct numbered chunks with offset tracking
 */
export function segmentEvidence(rawText: string): EvidenceChunk[] {
  if (!rawText || !rawText.trim()) return [];

  const chunks: EvidenceChunk[] = [];
  let paragraphIndex = 0;
  // Bound excerpts, keep the last sentence even without punctuation, and
  // record offsets from the source so repeated lines remain distinguishable.
  for (const paragraph of rawText.matchAll(/(?:^\d+\. [^\r\n]{1,80}\r?\n(?!\d+\. ))?[^\r\n]+/gm)) {
    const line = paragraph[0];
    if (!line.trim()) continue;
    paragraphIndex++;
    let start = line.search(/\S/);
    while (start < line.length) {
      let end = Math.min(start + 500, line.length);
      if (end < line.length) {
        const window = line.slice(start, end);
        const breaks = Array.from(window.matchAll(/[.!?](?=\s)/g));
        const last = breaks[breaks.length - 1];
        const space = window.lastIndexOf(' ');
        if (last && last.index !== undefined) end = start + last.index + 1;
        else if (space > 0) end = start + space;
      }
      const text = line.slice(start, end).trimEnd();
      const startChar = (paragraph.index ?? 0) + start;
      const index = chunks.length + 1;
      chunks.push({ id: 'EV-' + String(index).padStart(2, '0'), index, text,
        paragraphIndex, startChar, endChar: startChar + text.length });
      start = end;
      while (start < line.length && /\s/.test(line[start])) start++;
    }
  }
  return chunks;
}

/**
 * Local BM25 Index over Evidence Chunks
 */
export class BM25Index {
  private chunks: EvidenceChunk[];
  private docTokens: string[][];
  private docFreqs: Map<string, number> = new Map();
  private docLengths: number[];
  private avgDocLength: number = 0;
  private k1: number;
  private b: number;

  constructor(chunks: EvidenceChunk[], k1 = 1.5, b = 0.75) {
    this.chunks = chunks;
    this.k1 = k1;
    this.b = b;
    this.docTokens = [];
    this.docLengths = [];

    this.buildIndex();
  }

  private buildIndex(): void {
    let totalLength = 0;
    const numDocs = this.chunks.length;

    for (let i = 0; i < numDocs; i++) {
      const tokens = tokenize(this.chunks[i].text);
      this.docTokens.push(tokens);
      this.docLengths.push(tokens.length);
      totalLength += tokens.length;

      // Track unique terms for Document Frequency (DF)
      const uniqueTerms = new Set(tokens);
      for (const term of uniqueTerms) {
        this.docFreqs.set(term, (this.docFreqs.get(term) || 0) + 1);
      }
    }

    this.avgDocLength = numDocs > 0 ? totalLength / numDocs : 0;
  }

  /**
   * Calculate Robertson-Sparck Jones IDF with smoothing
   * IDF(t) = ln( (N - DF + 0.5) / (DF + 0.5) + 1 )
   */
  public idf(term: string): number {
    const N = this.chunks.length;
    const df = this.docFreqs.get(term) || 0;
    if (df === 0) return 0;
    return Math.log((N - df + 0.5) / (df + 0.5) + 1);
  }

  /**
   * Search for top-K evidence chunks matching a query string
   */
  public search(query: string, topK = 3): RetrievalCandidate[] {
    const queryTokens = tokenize(query);
    if (queryTokens.length === 0 || this.chunks.length === 0) {
      return [];
    }

    const scores: { chunk: EvidenceChunk; score: number }[] = [];

    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      const docTokens = this.docTokens[i];
      const docLen = this.docLengths[i];

      // Calculate term frequencies in this document
      const termFreqs = new Map<string, number>();
      for (const t of docTokens) {
        termFreqs.set(t, (termFreqs.get(t) || 0) + 1);
      }

      let score = 0;
      for (const qTerm of queryTokens) {
        const tf = termFreqs.get(qTerm) || 0;
        if (tf === 0) continue;

        const termIdf = this.idf(qTerm);
        // BM25 term weighting formula
        const numerator = tf * (this.k1 + 1);
        const denominator = tf + this.k1 * (1 - this.b + this.b * (docLen / (this.avgDocLength || 1)));
        score += termIdf * (numerator / denominator);
      }

      // Exact substring or phrase boost if full query keywords co-occur
      if (score > 0) {
        scores.push({
          chunk,
          score: Number(score.toFixed(4)),
        });
      }
    }

    // Sort descending by BM25 score
    scores.sort((a, b) => b.score - a.score);

    // Take topK
    const top = scores.slice(0, topK);
    return top.map((item, idx) => ({
      chunkId: item.chunk.id,
      score: item.score,
      rank: idx + 1,
      snippet: item.chunk.text.length > 160 
        ? item.chunk.text.substring(0, 160) + '...' 
        : item.chunk.text,
    }));
  }
}

/**
 * Retrieve top relevant evidence chunks for each requirement
 */
export function retrieveContextForRequirements(
  requirements: Requirement[],
  evidenceChunks: EvidenceChunk[],
  topK = 3
): Map<string, RetrievalCandidate[]> {
  const index = new BM25Index(evidenceChunks);
  const retrievalMap = new Map<string, RetrievalCandidate[]>();

  for (const req of requirements) {
    const candidates = index.search(req.text, topK);
    retrievalMap.set(req.id, candidates);
  }

  return retrievalMap;
}
