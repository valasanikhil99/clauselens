/**
 * ClauseLens Domain Types
 * AI-Powered Policy Compliance Assessment System Using RAG
 */

export type ComplianceStatus = 'MET' | 'GAP' | 'INSUFFICIENT';

export interface Requirement {
  id: string; // e.g. "REQ-01"
  index: number;
  text: string;
  category?: string;
}

export interface EvidenceChunk {
  id: string; // e.g. "EV-01"
  index: number;
  text: string;
  paragraphIndex: number;
  startChar: number;
  endChar: number;
}

export interface RetrievalCandidate {
  chunkId: string;
  score: number;
  rank: number;
  snippet: string;
}

export interface AssessmentFinding {
  requirementId: string;
  requirementText: string;
  status: ComplianceStatus;
  evidenceQuote: string; // Exact substring from cited chunk, or empty
  citationId: string;    // e.g. "EV-01" or empty
  explanation: string;
  recommendedAction: string;
  retrievedCandidates: RetrievalCandidate[];
  verificationNote?: string;
  isVerified?: boolean;
}

export interface AssessmentSummary {
  id: string;
  name: string;
  timestamp: string;
  policyDocName: string;
  evidenceDocName: string;
  policyRawText: string;
  evidenceRawText: string;
  requirements: Requirement[];
  evidenceChunks: EvidenceChunk[];
  findings: AssessmentFinding[];
  scorePercent: number; // 0 to 100
  counts: {
    met: number;
    gap: number;
    insufficient: number;
    total: number;
  };
  isSample?: boolean;
  modelUsed?: string;
  executionTimeMs?: number;
}

export interface RunAssessmentRequest {
  assessmentName: string;
  policyDocName: string;
  evidenceDocName: string;
  policyText: string;
  evidenceText: string;
}

export interface RunAssessmentResponse {
  success: boolean;
  assessment?: AssessmentSummary;
  error?: string;
}
