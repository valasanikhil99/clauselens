/**
 * Server-side Verification & Substring Grounding for ClauseLens
 * Enforces strict citations, checks quote integrity, and computes deterministic scores.
 */

import type { AssessmentFinding, EvidenceChunk, RetrievalCandidate } from '../types/index.ts';

/**
 * Normalizes text for robust substring matching across whitespace and quotation variations
 */
export function normalizeForMatch(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/["'""'']/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Check citation membership and exact text. Reviewers still check meaning. */
export function verifyFinding(
  finding: AssessmentFinding,
  retrievedCandidates: RetrievalCandidate[],
  chunkMap: Map<string, EvidenceChunk>
): AssessmentFinding {
  const row = { ...finding, retrievedCandidates };
  function unresolved(reason: string, rejected: boolean): AssessmentFinding {
    return {
      ...row, status: 'INSUFFICIENT', citationId: '', evidenceQuote: '',
      isVerified: !rejected,
      verificationNote: rejected ? 'Citation rejected. ' + reason : reason,
      explanation: reason,
      recommendedAction: 'Request direct evidence for this rule and review the original procedure.'
    };
  }
  const decisive = row.status === 'MET' || row.status === 'GAP';
  if (!retrievedCandidates?.length) {
    return unresolved('No relevant passage was retrieved. The procedure cannot establish this requirement.', decisive);
  }
  if (!decisive) {
    return { ...row, status: 'INSUFFICIENT', citationId: '', evidenceQuote: '', isVerified: true,
      verificationNote: 'No conclusive evidence in the retrieved passages.' };
  }
  const candidate = retrievedCandidates.find(c => c.chunkId === row.citationId);
  const source = chunkMap.get(row.citationId);
  if (!candidate || !source) {
    return unresolved('The citation did not refer to a passage retrieved for this requirement.', true);
  }
  const quote = row.evidenceQuote?.trim();
  if (!quote || !source.text.includes(quote)) {
    return unresolved('The quotation could not be found verbatim in the cited passage.', true);
  }
  return { ...row, evidenceQuote: quote, isVerified: true,
    verificationNote: 'Exact quote in ' + source.id + ' (BM25 rank #' + candidate.rank + ').' };
}

/**
 * Deterministically computes score and summary counts
 */
export function computeAssessmentMetrics(findings: AssessmentFinding[]): {
  scorePercent: number;
  counts: { met: number; gap: number; insufficient: number; total: number };
} {
  const total = findings.length;
  let met = 0;
  let gap = 0;
  let insufficient = 0;

  for (const f of findings) {
    if (f.status === 'MET') met++;
    else if (f.status === 'GAP') gap++;
    else insufficient++;
  }

  const scorePercent = total > 0 ? Math.round((100 * met) / total) : 0;

  return {
    scorePercent,
    counts: { met, gap, insufficient, total },
  };
}
