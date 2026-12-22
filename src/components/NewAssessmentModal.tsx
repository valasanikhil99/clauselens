import React, { useState, useId } from 'react';
import {
  X,
  Upload,
  Sparkles,
  AlertCircle,
  FileText,
  Loader2,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';
import { segmentPolicy } from '../services/ragEngine.ts';
import {
  SAMPLE_POLICY_TEXT,
  SAMPLE_EVIDENCE_TEXT,
} from '../data/sampleAssessment.ts';
import { AssessmentSummary } from '../types/index.ts';

interface NewAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssessmentCompleted: (assessment: AssessmentSummary) => void;
}

export const NewAssessmentModal: React.FC<NewAssessmentModalProps> = ({
  isOpen,
  onClose,
  onAssessmentCompleted,
}) => {
  const policyFileId = useId();
  const evidenceFileId = useId();

  const [assessmentName, setAssessmentName] = useState('Campus Research Audit');
  const [policyDocName, setPolicyDocName] = useState('University Institutional Policy');
  const [evidenceDocName, setEvidenceDocName] = useState('Department SOP 2026');
  const [policyText, setPolicyText] = useState('');
  const [evidenceText, setEvidenceText] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Live parsed requirements count
  const detectedReqs = segmentPolicy(policyText);

  // Load example data into form
  const handleUseExample = () => {
    setAssessmentName('Campus data handling (Live Run)');
    setPolicyDocName('University Institutional Data Handling Policy (POL-2024-DH)');
    setEvidenceDocName('Department Data Collection SOP (SOP-RES-09)');
    setPolicyText(SAMPLE_POLICY_TEXT);
    setEvidenceText(SAMPLE_EVIDENCE_TEXT);
    setErrorMessage(null);
  };

  // Handle file uploads (.txt, .md, .pdf)
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'policy' | 'evidence'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setErrorMessage(null);
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const { extractTextFromPdf } = await import('../utils/pdfExtractor.ts');
        const extracted = await extractTextFromPdf(file);
        if (target === 'policy') {
          setPolicyText(extracted);
          setPolicyDocName(file.name.replace(/\.pdf$/i, ''));
        } else {
          setEvidenceText(extracted);
          setEvidenceDocName(file.name.replace(/\.pdf$/i, ''));
        }
      } else {
        // Plain text or markdown
        const text = await file.text();
        if (target === 'policy') {
          setPolicyText(text);
          setPolicyDocName(file.name.replace(/\.[^/.]+$/, ''));
        } else {
          setEvidenceText(text);
          setEvidenceDocName(file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to read document file.');
    } finally {
      e.target.value = '';
    }
  };

  // Run real assessment against server endpoint
  const handleRunAssessment = async () => {
    if (!policyText.trim()) {
      setErrorMessage('Please provide the reference policy requirements (paste or upload).');
      return;
    }
    if (!evidenceText.trim()) {
      setErrorMessage('Please provide the standard operating procedure (SOP) text.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setLoadingStep('Comparing the rules with the most relevant passages…');

    try {
      const response = await fetch('/api/assess', {
        method: 'POST',
        signal: AbortSignal.timeout(210000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessmentName: assessmentName.trim() || 'Custom Compliance Audit',
          policyDocName: policyDocName.trim() || 'Reference Policy',
          evidenceDocName: evidenceDocName.trim() || 'Procedure SOP',
          policyText,
          evidenceText,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Server error occurred during compliance assessment.');
      }

      onAssessmentCompleted(data.assessment);
      onClose();
    } catch (err: any) {
      setErrorMessage(
        err.name === 'TimeoutError' ? 'The assessment took too long. Please retry with fewer clauses.' : err.message || 'Could not run this assessment. Please retry.'
      );
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              New Compliance Assessment
            </h2>
            <p className="text-xs text-slate-500">
              Compare a reference policy with a written procedure.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUseExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Use example</span>
            </button>

            <button
              onClick={onClose}
              disabled={isLoading}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          
          {/* Assessment Title */}
          <div className="space-y-1">
            <label className="font-semibold text-slate-700 block">
              Assessment Name
            </label>
            <input
              type="text"
              value={assessmentName}
              onChange={(e) => setAssessmentName(e.target.value)}
              placeholder="e.g. Campus data handling 2026"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* Reference Policy Box */}
          <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block text-xs">
                  1. Reference Policy Requirements
                </span>
                <span className="text-[11px] text-slate-500">
                  One rule per line. Up to 40 rules and 20,000 characters.
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  id={policyFileId}
                  accept=".txt,.md,.pdf"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'policy')}
                />
                <label
                  htmlFor={policyFileId}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer transition-colors shadow-2xs"
                >
                  <Upload className="w-3 h-3 text-slate-500" />
                  <span>Upload .txt/.md/.pdf</span>
                </label>
              </div>
            </div>

            <textarea
              rows={5}
              value={policyText}
              onChange={(e) => setPolicyText(e.target.value)}
              placeholder={`1. Delete survey data within 30 days of study completion.\n2. Mandatory MFA for administrator accounts accessing sensitive data.\n3. Encrypt stored survey records using AES-256 standard encryption at rest.\n...`}
              className="w-full p-3 font-mono text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 leading-relaxed"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Detected Clauses: <strong className="text-slate-800">{detectedReqs.length}</strong></span>
              <span>Doc Label: <input
                type="text"
                value={policyDocName}
                onChange={(e) => setPolicyDocName(e.target.value)}
                className="bg-transparent border-b border-slate-300 text-slate-700 px-1 py-0.5 font-medium focus:outline-none"
              /></span>
            </div>
          </div>

          {/* Submitted SOP Evidence Box */}
          <div className="space-y-1.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 block text-xs">
                  2. Submitted Procedure / SOP Text
                </span>
                <span className="text-[11px] text-slate-500">
                  Paste or upload a procedure of up to 100,000 characters.
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="file"
                  id={evidenceFileId}
                  accept=".txt,.md,.pdf"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'evidence')}
                />
                <label
                  htmlFor={evidenceFileId}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 cursor-pointer transition-colors shadow-2xs"
                >
                  <Upload className="w-3 h-3 text-slate-500" />
                  <span>Upload .txt/.md/.pdf</span>
                </label>
              </div>
            </div>

            <textarea
              rows={7}
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="Paste SOP sections here... For example:
Section 1: Data Retention
Survey data records shall be retained for 90 days before final deletion...
Section 2: Administrator Access
All administrators must use MFA tokens..."
              className="w-full p-3 font-mono text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 leading-relaxed"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <span>Length: <strong className="text-slate-800">{evidenceText.length}</strong> chars</span>
              <span>Doc Label: <input
                type="text"
                value={evidenceDocName}
                onChange={(e) => setEvidenceDocName(e.target.value)}
                className="bg-transparent border-b border-slate-300 text-slate-700 px-1 py-0.5 font-medium focus:outline-none"
              /></span>
            </div>
          </div>

          {detectedReqs.length > 0 && <details className="text-xs text-slate-700 rounded-lg border border-slate-200 p-3"><summary className="cursor-pointer font-semibold">Preview {detectedReqs.length} policy requirements</summary><ol className="mt-2 space-y-2">{detectedReqs.map(r=><li key={r.id}><strong className="text-indigo-700">{r.id}</strong> {r.text}</li>)}</ol></details>}
          {/* Privacy & RAG Notice */}
          <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5 text-indigo-950">
            <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-semibold block text-[11px]">Academic System & Data Notice</span>
              <p className="text-[11px] text-indigo-900/90 leading-relaxed">
                The server sends each rule and up to three matching passages to Google Gemini. Reports and both documents stay in this browser’s history until you remove them. Use fictional or redacted data.
              </p>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <span className="font-bold block text-xs">Evaluation Error</span>
                <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Loading Progress Indicator */}
          {isLoading && (
            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center gap-2 text-center">
              <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
              <span className="font-bold text-xs text-slate-900">
                {loadingStep || 'Evaluating compliance...'}
              </span>
              <span className="text-[11px] text-slate-500">
                Gemini may take a minute or two. The server checks quotes before displaying findings.
              </span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleRunAssessment}
            disabled={isLoading || !policyText.trim() || !evidenceText.trim()}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Running Audit...</span>
              </>
            ) : (
              <span>Run Assessment</span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
