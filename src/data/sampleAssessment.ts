/**
 * Explicitly Seeded Worked Example for ClauseLens
 * "Campus data handling" assessment (50% met: 3 Met, 2 Gaps, 1 Insufficient Evidence)
 */

import type { AssessmentSummary, AssessmentFinding } from '../types/index.ts';
import { segmentPolicy, segmentEvidence, retrieveContextForRequirements } from '../services/ragEngine.ts';
import { verifyFinding, computeAssessmentMetrics } from '../services/verification.ts';

export const SAMPLE_POLICY_TEXT = `1. Delete survey data within 30 days of study completion.
2. Mandatory MFA for administrator accounts accessing sensitive data.
3. Encrypt stored survey records using AES-256 standard encryption at rest.
4. Obtain written participant consent prior to data collection.
5. Report incidents within 24 hours to the Information Security Office.
6. Review access quarterly for all researcher and technician privileges.`;

export const SAMPLE_EVIDENCE_TEXT = `1. Purpose and Data Ingestion
This Standard Operating Procedure (SOP) governs all campus field surveys, participant interviews, and experimental data gathering conducted across academic departments.

2. Participant Registration and Ethics
Investigators must obtain written participant consent prior to administering questionnaires or initiating data collection. Signed physical consent slips or verified cryptographic e-signatures are stored in the department archive.

3. System Access and Credentials
All system administrator accounts must use mandatory multi-factor authentication (MFA) via hardware security keys or authenticator applications when logging into survey management dashboards. General student researchers authenticate via standard campus SSO credentials.

4. Data Protection and Encryption
All active and archived survey records must be encrypted using AES-256 standard encryption at rest on institutional network drives, and protected with TLS 1.3 during transit. Cryptographic keys are rotated semi-annually by central IT.

5. Data Retention and Purging
Survey data records shall be retained on department storage systems for an archival period of 90 days following formal project conclusion, after which automated scripts purge the raw records.

6. Incident Escalation
Any confirmed or suspected security anomaly, credential compromise, or data spill must be escalated and reported within 48 hours to the university Information Security Office via the emergency ticketing portal.

7. Infrastructure Maintenance and Onboarding
Routine server vulnerability scanning is performed on the first Sunday of each month. New research staff undergo onboarding training upon lab assignment.`;

// The example has illustrative labels. Retrieval, citation checks and scoring are live.
export const SAMPLE_REQUIREMENTS = segmentPolicy(SAMPLE_POLICY_TEXT);
export const SAMPLE_EVIDENCE_CHUNKS = segmentEvidence(SAMPLE_EVIDENCE_TEXT);
const index = retrieveContextForRequirements(SAMPLE_REQUIREMENTS, SAMPLE_EVIDENCE_CHUNKS);
const sources = new Map(SAMPLE_EVIDENCE_CHUNKS.map(c => [c.id, c]));
const workedLabels: AssessmentFinding[] = [
  {
    requirementId: 'REQ-01',
    requirementText: 'Delete survey data within 30 days of study completion.',
    status: 'GAP',
    citationId: 'EV-05',
    evidenceQuote: 'Survey data records shall be retained on department storage systems for an archival period of 90 days following formal project conclusion',
    explanation: 'The reference policy mandates survey data deletion within 30 days, but Section 5 of the department SOP explicitly establishes an archival retention timeline of 90 days before automated deletion.',
    recommendedAction: 'Adjust automated purge cron schedules and department retention parameters in SOP-RES-09 from 90 days to 30 days to align with University Institutional Data Policy.',
    retrievedCandidates: [],
  },
  {
    requirementId: 'REQ-02',
    requirementText: 'Mandatory MFA for administrator accounts accessing sensitive data.',
    status: 'MET',
    citationId: 'EV-03',
    evidenceQuote: 'All system administrator accounts must use mandatory multi-factor authentication (MFA) via hardware security keys or authenticator applications',
    explanation: 'Section 3 of the procedure directly enforces multi-factor authentication (MFA) with hardware keys or authenticator apps for all system administrator accounts.',
    recommendedAction: 'Maintain current enforcement and periodically audit hardware security token assignment logs during security reviews.',
    retrievedCandidates: [],
  },
  {
    requirementId: 'REQ-03',
    requirementText: 'Encrypt stored survey records using AES-256 standard encryption at rest.',
    status: 'MET',
    citationId: 'EV-04',
    evidenceQuote: 'All active and archived survey records must be encrypted using AES-256 standard encryption at rest on institutional network drives',
    explanation: 'Section 4 explicitly requires AES-256 standard encryption at rest for all active and archived survey records, with additional transit protection.',
    recommendedAction: 'Continue semi-annual key rotation schedule and ensure automated cryptographic integrity tests run weekly.',
    retrievedCandidates: [],
  },
  {
    requirementId: 'REQ-04',
    requirementText: 'Obtain written participant consent prior to data collection.',
    status: 'MET',
    citationId: 'EV-02',
    evidenceQuote: 'Investigators must obtain written participant consent prior to administering questionnaires or initiating data collection',
    explanation: 'Section 2 mandates obtaining written participant consent prior to survey administration, supporting physical signed slips or verified cryptographic e-signatures.',
    recommendedAction: 'Ensure research assistants verify consent archiving before participant data is keyed into primary databases.',
    retrievedCandidates: [],
  },
  {
    requirementId: 'REQ-05',
    requirementText: 'Report incidents within 24 hours to the Information Security Office.',
    status: 'GAP',
    citationId: 'EV-06',
    evidenceQuote: 'reported within 48 hours to the university Information Security Office',
    explanation: 'The university policy requires security incidents to be reported within a 24-hour window, whereas Section 6 of the department procedure allows up to 48 hours.',
    recommendedAction: 'Update Section 6 incident reporting threshold to 24 hours and configure automated alerts directly into the university ISO hotline.',
    retrievedCandidates: [],
  },
  {
    requirementId: 'REQ-06',
    requirementText: 'Review access quarterly for all researcher and technician privileges.',
    status: 'INSUFFICIENT',
    citationId: '',
    evidenceQuote: '',
    explanation: 'The procedure explains how users sign in. It gives no schedule for reviewing account privileges.',
    recommendedAction: 'Request a dated record of quarterly access reviews from the department head.',
    retrievedCandidates: [],
  },
];

export const SAMPLE_FINDINGS = workedLabels.map(row => verifyFinding(row, index.get(row.requirementId) ?? [], sources));
export const SAMPLE_ASSESSMENT: AssessmentSummary = {
  id: 'sample-assessment-01',
  name: 'Campus data handling',
  timestamp: '2026-12-21T18:30:00Z',
  policyDocName: 'University Institutional Data Handling Policy (POL-2024-DH)',
  evidenceDocName: 'Department Data Collection SOP (SOP-RES-09)',
  policyRawText: SAMPLE_POLICY_TEXT,
  evidenceRawText: SAMPLE_EVIDENCE_TEXT,
  requirements: SAMPLE_REQUIREMENTS,
  evidenceChunks: SAMPLE_EVIDENCE_CHUNKS,
  findings: SAMPLE_FINDINGS,
  ...computeAssessmentMetrics(SAMPLE_FINDINGS),
  isSample: true,
  modelUsed: 'BM25 · Illustrative findings',
};
