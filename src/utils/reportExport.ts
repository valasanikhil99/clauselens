/**
 * ClauseLens Audit Report Exporter
 * Generates an academic-grade compliance audit report
 */

import { AssessmentSummary } from '../types/index.ts';

export function generateMarkdownReport(assessment: AssessmentSummary): string {
  const dateStr = new Date(assessment.timestamp).toLocaleString();
  const divider = '--------------------------------------------------------------------------------';

  let report = `# ClauseLens Compliance Assessment Report
Academic System: AI-Powered Policy Compliance Assessment System Using RAG
Assessment: ${assessment.name}
Generated: ${dateStr}
Reference Policy: ${assessment.policyDocName}
Submitted Procedure: ${assessment.evidenceDocName}
Model / Mode: ${assessment.isSample ? 'Worked example' : assessment.modelUsed || 'Gemini RAG'}
Execution Time: ${!assessment.isSample && assessment.executionTimeMs ? `${assessment.executionTimeMs}ms` : 'N/A'}

${divider}

## Executive Summary

- Overall Compliance Score: ${assessment.scorePercent}%
- Total Controls Assessed: ${assessment.counts.total}
- Requirements Met: ${assessment.counts.met} (${Math.round((assessment.counts.met / assessment.counts.total) * 100)}%)
- Compliance Gaps Detected: ${assessment.counts.gap} (${Math.round((assessment.counts.gap / assessment.counts.total) * 100)}%)
- Insufficient Evidence: ${assessment.counts.insufficient} (${Math.round((assessment.counts.insufficient / assessment.counts.total) * 100)}%)

${divider}

## Detailed Clause-by-Clause Findings

`;

  assessment.findings.forEach((finding, index) => {
    const statusLabel =
      finding.status === 'MET'
        ? '[MET]'
        : finding.status === 'GAP'
        ? '[GAP - ACTION REQUIRED]'
        : '[INSUFFICIENT EVIDENCE]';

    report += `### ${index + 1}. ${finding.requirementId}: ${finding.requirementText}
- Status: ${statusLabel}
- Citation Reference: ${finding.citationId || 'No conclusive citation'}
- Quoted Evidence: ${finding.evidenceQuote ? `"${finding.evidenceQuote}"` : 'None cited'}
- Audit Analysis: ${finding.explanation}
- Recommended Remediation: ${finding.recommendedAction}
- Verification Note: ${finding.verificationNote || 'Verified via RAG Substring Grounding'}

Top Retrieved Chunks (BM25 Retrieval Diagnostics):
${
  finding.retrievedCandidates && finding.retrievedCandidates.length > 0
    ? finding.retrievedCandidates
        .map(
          (c) =>
            `  * Rank #${c.rank} [${c.chunkId}] (BM25: ${c.score.toFixed(3)}): "${c.snippet.replace(/\n/g, ' ')}"`
        )
        .join('\n')
    : '  * No relevant chunks retrieved above similarity threshold.'
}

`;
  });

  report += `${divider}
## Reference policy
${assessment.policyRawText}

${divider}
## Submitted Procedure Text
${assessment.evidenceRawText}

${divider}
ClauseLens Academic Audit System — Review the original evidence before acting.
`;

  return report;
}

export function downloadReportFile(assessment: AssessmentSummary): void {
  const markdown = generateMarkdownReport(assessment);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = assessment.name.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  anchor.href = url;
  anchor.download = `clauselens_audit_report_${safeName}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
