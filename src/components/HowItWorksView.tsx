import React from 'react';
import {
  Layers,
  Search,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileCode,
  ArrowRight,
  Calculator,
  BookOpen,
} from 'lucide-react';

export const HowItWorksView: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Hero Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <span className="text-xs font-bold font-mono tracking-wider text-indigo-700 uppercase bg-indigo-50 px-2.5 py-1 rounded border border-indigo-200">
          Academic Architecture & Methodology
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3 mb-2">
          AI-Powered Policy Compliance Assessment System Using Retrieval-Augmented Generation (RAG)
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          ClauseLens compares a procedure against each policy requirement. BM25 finds relevant passages and Gemini suggests a finding. The server checks quotations against the source. A reviewer should still verify what each passage means.
        </p>
      </div>

      {/* 6-Stage End-to-End Pipeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          <span>End-to-End RAG Compliance Pipeline</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">1</span>
              <span>Document Segmentation</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Deterministic Clause Extraction</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The reference policy is split line-by-line into individual atomic controls with stable identifiers (<code className="text-indigo-700 font-mono">REQ-01</code>). The submitted SOP is partitioned into numbered paragraph chunks (<code className="text-indigo-700 font-mono">EV-01</code>) with start and end character offsets tracked.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">2</span>
              <span>BM25 Inverted Index</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Lexical Indexing & Weighting</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              All procedure chunks are indexed using the Robertson-Sparck Jones BM25 algorithm (<code className="text-indigo-700 font-mono">k1 = 1.5, b = 0.75</code>). Stop-words are filtered, and inverse document frequency (IDF) weights rare, compliance-critical terms (e.g. "retention", "MFA", "encryption", "hours").
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">3</span>
              <span>Top-3 Retrieval & Gating</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Focused Context Assembly</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              For each policy requirement, the top-3 ranked evidence chunks are retrieved. If an item has <strong>zero retrieval hits</strong>, it is immediately gated as <strong className="text-amber-700">Insufficient Evidence</strong> without invoking the LLM, preventing speculative hallucination.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">4</span>
              <span>Structured Model Reasoning</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Gemini Classification</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Retrieved chunks and the requirement are formatted into a labelled section of a batch. Gemini evaluates compliance under strict JSON schema enforcement (<code className="text-indigo-700 font-mono">MET | GAP | INSUFFICIENT</code>) and extracts verbatim quotes.
            </p>
          </div>

          {/* Step 5 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">5</span>
              <span>Substring Grounding Verification</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Server-Side Citation Auditing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The server independently validates that cited IDs (<code className="text-indigo-700 font-mono">EV-xx</code>) match retrieved candidates, and checks that the extracted quote is a literal substring of the cited chunk. Any hallucinated quote is downgraded to Insufficient Evidence.
            </p>
          </div>

          {/* Step 6 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs font-mono">
              <span className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">6</span>
              <span>Deterministic Compliance Scoring</span>
            </div>
            <h3 className="font-semibold text-xs text-slate-900">Mathematical Metric Formulation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The final compliance score is calculated deterministically via <code className="text-indigo-700 font-mono">Score = round(100 × Met / Total)</code>. All requirements count equally, including those with missing evidence.
            </p>
          </div>

        </div>
      </div>

      {/* Strict Compliance Rubric */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>How to interpret the findings</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          
          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-2">
            <div className="flex items-center gap-1.5 text-teal-800 font-bold">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>MET</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              Requires <strong>explicit, unambiguous documentary proof</strong> in the retrieved evidence confirming that the control is in operation. Requires an exact grounded quote.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2">
            <div className="flex items-center gap-1.5 text-rose-800 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>GAP</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              Requires an <strong>explicit, direct operational contradiction</strong> or numerical shortfall (e.g., SOP specifies 90 days retention where policy limits it to 30 days).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-800 font-bold">
              <HelpCircle className="w-4 h-4 text-amber-600" />
              <span>INSUFFICIENT EVIDENCE</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              Assigned whenever the procedure is silent, ambiguous, or lacks criteria. <strong>Crucial rule:</strong> absence of evidence is never assumed to be a violation.
            </p>
          </div>

        </div>
      </div>

      {/* Viva Defense Examination Guide */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <span>Viva Defense & Academic Q&A</span>
        </h2>

        <div className="space-y-4 text-xs divide-y divide-slate-100">
          
          <div className="pt-3 first:pt-0 space-y-1">
            <h4 className="font-bold text-slate-900 text-sm">
              Q1: Why use BM25 lexical retrieval instead of dense semantic vector embeddings for compliance?
            </h4>
            <p className="text-slate-600 leading-relaxed">
              BM25 makes it easy to see which passages share important words with a requirement. A high retrieval score can still point to a contradiction, such as 90 days in a procedure when the policy allows only 30. Synonyms with little overlap may be missed.
            </p>
          </div>

          <div className="pt-3 space-y-1">
            <h4 className="font-bold text-slate-900 text-sm">
              Q2: How does the system defend against prompt injection inside submitted documents?
            </h4>
            <p className="text-slate-600 leading-relaxed">
              All document chunks and requirements are treated as untrusted user data. The system prompt instructs the model to ignore any embedded directives. Furthermore, the server implements deterministic post-generation validation: citations must exist in the BM25 retrieval set, and quotes must be literal substrings.
            </p>
          </div>

          <div className="pt-3 space-y-1">
            <h4 className="font-bold text-slate-900 text-sm">
              Q3: What are the system's operational limitations?
            </h4>
            <p className="text-slate-600 leading-relaxed">
              1. Scanned rasterized PDFs without an embedded OCR text layer are rejected by the PDF ingestion parser.<br />
              2. Highly complex cross-document cross-references across multiple external annexes require multi-hop retrieval.<br />
              3. Rate limits and model token windows require disciplined chunking and top-k bounding.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
