/**
 * Automated Tests for ClauseLens RAG Engine & Verification System
 * Covers:
 * 1. BM25 Ranking and Top-K Retrieval Accuracy
 * 2. Missing Evidence Handling (Zero Hits -> Insufficient Evidence)
 * 3. Bad Citation & Substring Validation (Hallucination Downgrade)
 * 4. Deterministic Scoring Formulation
 */

import {
  segmentPolicy,
  segmentEvidence,
  BM25Index,
  retrieveContextForRequirements,
} from '../src/services/ragEngine.ts';
import {
  verifyFinding,
  computeAssessmentMetrics,
  normalizeForMatch,
} from '../src/services/verification.ts';
import {
  SAMPLE_POLICY_TEXT,
  SAMPLE_EVIDENCE_TEXT,
  SAMPLE_REQUIREMENTS,
  SAMPLE_EVIDENCE_CHUNKS,
} from '../src/data/sampleAssessment.ts';
import { AssessmentFinding, RetrievalCandidate } from '../src/types/index.ts';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

console.log('--- RUNNING CLAUSELENS AUTOMATED SUITE ---\n');

// ---------------------------------------------------------
// Test 1: Policy and Evidence Segmentation
// ---------------------------------------------------------
console.log('Test 1: Policy and Evidence Segmentation');
const parsedReqs = segmentPolicy(SAMPLE_POLICY_TEXT);
assert(parsedReqs.length === 6, `Expected 6 policy requirements, got ${parsedReqs.length}`);
assert(parsedReqs[0].id === 'REQ-01', `Expected first requirement ID REQ-01, got ${parsedReqs[0].id}`);
assert(parsedReqs[0].text.includes('30 days'), 'REQ-01 should contain "30 days"');

const parsedChunks = segmentEvidence(SAMPLE_EVIDENCE_TEXT);
assert(parsedChunks.length === 7, `Expected 7 evidence chunks, got ${parsedChunks.length}`);
assert(parsedChunks[0].id === 'EV-01', `Expected first chunk ID EV-01, got ${parsedChunks[0].id}`);
console.log('');

// ---------------------------------------------------------
// Test 2: BM25 Ranking & Top-K Retrieval Accuracy
// ---------------------------------------------------------
console.log('Test 2: BM25 Ranking & Top-K Retrieval Accuracy');
const bm25 = new BM25Index(SAMPLE_EVIDENCE_CHUNKS);

// Query 1: Retention requirement
const retentionCandidates = bm25.search('Delete survey data within 30 days of study completion.', 3);
assert(retentionCandidates.length > 0, 'Retention query returned hits');
assert(
  retentionCandidates[0].chunkId === 'EV-05',
  `Expected top hit for retention to be EV-05, got ${retentionCandidates[0].chunkId}`
);

// Query 2: MFA requirement
const mfaCandidates = bm25.search('Mandatory MFA for administrator accounts accessing sensitive data.', 3);
assert(mfaCandidates.length > 0, 'MFA query returned hits');
assert(
  mfaCandidates[0].chunkId === 'EV-03',
  `Expected top hit for MFA to be EV-03, got ${mfaCandidates[0].chunkId}`
);

// Query 3: Encryption requirement
const encCandidates = bm25.search('Encrypt stored survey records using AES-256 standard encryption at rest.', 3);
assert(encCandidates.length > 0, 'Encryption query returned hits');
assert(
  encCandidates[0].chunkId === 'EV-04',
  `Expected top hit for Encryption to be EV-04, got ${encCandidates[0].chunkId}`
);
console.log('');

// ---------------------------------------------------------
// Test 3: Missing Evidence Handling (Zero Hits -> Insufficient)
// ---------------------------------------------------------
console.log('Test 3: Missing Evidence Handling (Zero Hits -> Insufficient Evidence)');
const chunkMap = new Map(SAMPLE_EVIDENCE_CHUNKS.map((c) => [c.id, c]));

// Fabricate a model finding that claims GAP or MET despite ZERO candidate chunks
const ungroundedFinding: AssessmentFinding = {
  requirementId: 'REQ-99',
  requirementText: 'Policy on autonomous quantum drone telemetry.',
  status: 'GAP', // Model falsely claimed GAP
  citationId: 'EV-01',
  evidenceQuote: 'Some fabricated quote',
  explanation: 'Fabricated explanation.',
  recommendedAction: 'None',
  retrievedCandidates: [], // Zero hits!
};

const verifiedUngrounded = verifyFinding(ungroundedFinding, [], chunkMap);
assert(
  verifiedUngrounded.status === 'INSUFFICIENT',
  `Expected zero-hit claim to be downgraded to INSUFFICIENT, got ${verifiedUngrounded.status}`
);
assert(
  verifiedUngrounded.evidenceQuote === '',
  'Downgraded finding must have empty evidenceQuote'
);
assert(
  verifiedUngrounded.verificationNote?.includes('No relevant passage') ?? false,
  'Verification note must explain zero-hit gating'
);
console.log('');

// ---------------------------------------------------------
// Test 4: Bad Citation & Substring Validation
// ---------------------------------------------------------
console.log('Test 4: Bad Citation & Substring Validation');

// Subcase 4A: Citation not in retrieved candidates
const invalidCitationFinding: AssessmentFinding = {
  requirementId: 'REQ-01',
  requirementText: 'Delete survey data within 30 days',
  status: 'GAP',
  citationId: 'EV-07', // Not in top retrieved set for retention
  evidenceQuote: 'Survey data records shall be retained on department storage systems for an archival period of 90 days',
  explanation: 'Contradiction found.',
  recommendedAction: 'Fix retention',
  retrievedCandidates: retentionCandidates, // contains EV-05, EV-04, EV-01, but NOT EV-07
};

const verifiedBadCitation = verifyFinding(invalidCitationFinding, retentionCandidates, chunkMap);
assert(
  verifiedBadCitation.status === 'INSUFFICIENT',
  `Expected unretrieved citation to be downgraded to INSUFFICIENT, got ${verifiedBadCitation.status}`
);

// Subcase 4B: Fabricated quote not in cited chunk
const fabricatedQuoteFinding: AssessmentFinding = {
  requirementId: 'REQ-01',
  requirementText: 'Delete survey data within 30 days',
  status: 'GAP',
  citationId: 'EV-05',
  evidenceQuote: 'We strictly delete data after 365 calendar days using manual shredding', // Hallucinated quote
  explanation: 'Contradiction found.',
  recommendedAction: 'Fix retention',
  retrievedCandidates: retentionCandidates,
};

const verifiedFabrication = verifyFinding(fabricatedQuoteFinding, retentionCandidates, chunkMap);
assert(
  verifiedFabrication.status === 'INSUFFICIENT',
  `Expected fabricated quote to be downgraded to INSUFFICIENT, got ${verifiedFabrication.status}`
);
assert(
  verifiedFabrication.verificationNote?.includes('Citation rejected') ?? false,
  'Verification note should flag citation mismatch'
);

// Subcase 4C: Legitimate verbatim quote passes verification
const legitFinding: AssessmentFinding = {
  requirementId: 'REQ-01',
  requirementText: 'Delete survey data within 30 days',
  status: 'GAP',
  citationId: 'EV-05',
  evidenceQuote: 'Survey data records shall be retained on department storage systems for an archival period of 90 days',
  explanation: 'SOP specifies 90 days archival period instead of 30 days.',
  recommendedAction: 'Adjust purge cron schedule from 90 to 30 days.',
  retrievedCandidates: retentionCandidates,
};

// An almost identical sentence cannot be used to change the numeric deadline.
for (const tampered of [legitFinding.evidenceQuote.replace('90 days','30 days'), legitFinding.evidenceQuote.replace('shall be','shall not be')]) {
  const result = verifyFinding({ ...legitFinding, evidenceQuote: tampered }, retentionCandidates, chunkMap);
  assert(result.status === 'INSUFFICIENT' && !result.evidenceQuote && !result.citationId, 'Reject altered numbers or negations and clear the unverified quote');
}
const longPassage = 'Repeat.\nRepeat.\n' + 'Study material. '.repeat(44) + 'Last unpunctuated phrase';
const pieces = segmentEvidence(longPassage);
assert(pieces[pieces.length - 1].text.endsWith('Last unpunctuated phrase'), 'Keep the trailing sentence');
assert(pieces.every((part,i) => part.text === longPassage.slice(part.startChar,part.endChar) && (!i || part.startChar >= pieces[i-1].endChar)), 'Source offsets track even repeated passages');
const verifiedLegit = verifyFinding(legitFinding, retentionCandidates, chunkMap);
assert(
  verifiedLegit.status === 'GAP',
  `Expected verified finding to remain GAP, got ${verifiedLegit.status}`
);
assert(
  verifiedLegit.isVerified === true,
  'Expected isVerified flag to be true'
);
assert(
  verifiedLegit.verificationNote?.includes('Exact quote in') ?? false,
  'Verification note should confirm grounding'
);
console.log('');

// ---------------------------------------------------------
// Test 5: Deterministic Compliance Scoring Formulation
// ---------------------------------------------------------
console.log('Test 5: Deterministic Compliance Scoring Formulation');

// 3 met, 2 gap, 1 insufficient out of 6 -> 3/6 = 50%
const testFindings: AssessmentFinding[] = [
  { ...legitFinding, requirementId: 'R1', status: 'MET' },
  { ...legitFinding, requirementId: 'R2', status: 'MET' },
  { ...legitFinding, requirementId: 'R3', status: 'MET' },
  { ...legitFinding, requirementId: 'R4', status: 'GAP' },
  { ...legitFinding, requirementId: 'R5', status: 'GAP' },
  { ...legitFinding, requirementId: 'R6', status: 'INSUFFICIENT' },
];

const metrics = computeAssessmentMetrics(testFindings);
assert(metrics.scorePercent === 50, `Expected 50% score for 3/6 met, got ${metrics.scorePercent}%`);
assert(metrics.counts.met === 3, `Expected met=3, got ${metrics.counts.met}`);
assert(metrics.counts.gap === 2, `Expected gap=2, got ${metrics.counts.gap}`);
assert(metrics.counts.insufficient === 1, `Expected insufficient=1, got ${metrics.counts.insufficient}`);
assert(metrics.counts.total === 6, `Expected total=6, got ${metrics.counts.total}`);

// 100% case
const allMet = testFindings.map((f) => ({ ...f, status: 'MET' as const }));
const allMetMetrics = computeAssessmentMetrics(allMet);
assert(allMetMetrics.scorePercent === 100, `Expected 100% for all met, got ${allMetMetrics.scorePercent}%`);

// 0% case
const zeroMet = testFindings.map((f) => ({ ...f, status: 'GAP' as const }));
const zeroMetMetrics = computeAssessmentMetrics(zeroMet);
assert(zeroMetMetrics.scorePercent === 0, `Expected 0% for zero met, got ${zeroMetMetrics.scorePercent}%`);

console.log('\n========================================');
console.log('🎉 ALL 5 CLAUSELENS TEST SUITES PASSED! 🎉');
console.log('========================================\n');
