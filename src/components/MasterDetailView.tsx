import React, { useState } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { AssessmentFinding, ComplianceStatus, AssessmentSummary } from '../types/index.ts';

interface MasterDetailViewProps {
  assessment: AssessmentSummary;
  selectedFindingId: string;
  onSelectFinding: (reqId: string) => void;
  onOpenSourceViewer: (type: 'policy' | 'evidence', highlightId?: string, highlightQuote?: string) => void;
}

export const MasterDetailView: React.FC<MasterDetailViewProps> = ({
  assessment,
  selectedFindingId,
  onSelectFinding,
  onOpenSourceViewer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplianceStatus>('ALL');
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Filtered requirements list
  const filteredFindings = assessment.findings.filter((f) => {
    const matchesSearch =
      f.requirementId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.requirementText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.evidenceQuote.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedFinding =
    assessment.findings.find((f) => f.requirementId === selectedFindingId) ||
    assessment.findings[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      
      {/* Left Column: Requirements Master List (5 cols) */}
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
        
        {/* Search & Filter Header */}
        <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 space-y-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search requirements or evidence..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-colors placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            )}
          </div>

          {/* Status Filter Tabs (Functional segmented buttons) */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-200/60 rounded-lg text-xs">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`flex-1 py-1 text-center font-medium rounded-md transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({assessment.findings.length})
            </button>
            <button
              onClick={() => setStatusFilter('MET')}
              className={`flex-1 py-1 text-center font-medium rounded-md transition-colors ${
                statusFilter === 'MET'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Met ({assessment.counts.met})
            </button>
            <button
              onClick={() => setStatusFilter('GAP')}
              className={`flex-1 py-1 text-center font-medium rounded-md transition-colors ${
                statusFilter === 'GAP'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Gaps ({assessment.counts.gap})
            </button>
            <button
              onClick={() => setStatusFilter('INSUFFICIENT')}
              className={`flex-1 py-1 text-center font-medium rounded-md transition-colors ${
                statusFilter === 'INSUFFICIENT'
                  ? 'bg-white text-amber-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Insufficient ({assessment.counts.insufficient})
            </button>
          </div>
        </div>

        {/* Requirements Scrollable List */}
        <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
          {filteredFindings.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No matching requirements found.
            </div>
          ) : (
            filteredFindings.map((finding) => {
              const isSelected = finding.requirementId === selectedFinding.requirementId;

              return (
                <button
                  key={finding.requirementId}
                  onClick={() => onSelectFinding(finding.requirementId)}
                  className={`w-full text-left p-3.5 transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/60 border-l-3 border-indigo-600'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Status Indicator Icon */}
                  <div className="mt-0.5 shrink-0">
                    {finding.status === 'MET' && (
                      <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-600 border border-teal-200 flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {finding.status === 'GAP' && (
                      <span className="w-5 h-5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {finding.status === 'INSUFFICIENT' && (
                      <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
                        <HelpCircle className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  {/* Text details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-[11px] font-bold text-slate-700">
                        {finding.requirementId}
                      </span>
                      <span
                        className={`text-[10px] font-semibold tracking-wide uppercase ${
                          finding.status === 'MET'
                            ? 'text-teal-700'
                            : finding.status === 'GAP'
                            ? 'text-rose-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {finding.status === 'MET' ? 'Met' : finding.status === 'GAP' ? 'Gap' : 'Insufficient'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-800 font-medium line-clamp-2 leading-relaxed">
                      {finding.requirementText}
                    </p>

                    {finding.citationId && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-600">
                        <span>Cited:</span>
                        <span className="font-mono font-medium text-slate-700 bg-slate-100 px-1.5 py-0.2 rounded">
                          {finding.citationId}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

      </div>

      {/* Right Column: Selected Finding Inspector (7 cols) */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col">
        {selectedFinding ? (
          <div className="p-5 sm:p-6 space-y-6">
            
            {/* Inspector Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenSourceViewer('policy', selectedFinding.requirementId)}
                    title="Click to view requirement in full policy"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-xs font-bold bg-slate-100 text-indigo-700 hover:bg-indigo-50 border border-slate-200 transition-colors cursor-pointer"
                  >
                    <span>{selectedFinding.requirementId}</span>
                    <ExternalLink className="w-3 h-3 text-indigo-500" />
                  </button>

                  <span className="text-xs text-slate-600">
                    Requirement Inspector
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {selectedFinding.requirementText}
                </h2>
              </div>

              {/* Status Badge */}
              <div className="shrink-0">
                {selectedFinding.status === 'MET' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    Requirement Met
                  </span>
                )}
                {selectedFinding.status === 'GAP' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Compliance Gap Detected
                  </span>
                )}
                {selectedFinding.status === 'INSUFFICIENT' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    Insufficient Evidence
                  </span>
                )}
              </div>
            </div>

            {/* Quoted Procedure Evidence Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Traceable Evidence
                </span>
                
                {selectedFinding.citationId && (
                  <button
                    onClick={() =>
                      onOpenSourceViewer(
                        'evidence',
                        selectedFinding.citationId,
                        selectedFinding.evidenceQuote
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                  >
                    <span>View in source ({selectedFinding.citationId})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {selectedFinding.evidenceQuote ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 relative">
                  <p className="italic font-serif leading-relaxed text-slate-800">
                    "{selectedFinding.evidenceQuote}"
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="font-mono">
                      Cited Section: <strong className="text-slate-800 font-bold">{selectedFinding.citationId}</strong>
                    </span>
                    <span className="text-teal-700 font-medium flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Quote verified against source
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-amber-50/50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
                  <p className="font-medium mb-1">No explicit evidence quote found in submitted procedure.</p>
                  <p className="text-slate-600">
                    The available passages do not settle this requirement. Request more evidence before deciding.
                  </p>
                </div>
              )}
            </div>

            {/* Audit Analysis & Explanation */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Audit Analysis & Findings
              </span>
              <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                {selectedFinding.explanation}
              </div>
            </div>

            {/* Recommended Remediation Action */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Recommended Remediation Action
              </span>
              <div className="p-3.5 rounded-lg bg-indigo-50/40 border border-indigo-100 text-xs sm:text-sm text-slate-800 leading-relaxed flex items-start gap-2.5">
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>{selectedFinding.recommendedAction}</span>
              </div>
            </div>

            {/* Expandable BM25 Diagnostics (Crucial for Viva demonstration) */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowDiagnostics(!showDiagnostics)}
                className="w-full flex items-center justify-between p-2.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Retrieval-Augmented Generation Diagnostics & BM25 Scoring</span>
                </span>
                {showDiagnostics ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {showDiagnostics && (
                <div className="mt-3 p-4 rounded-lg bg-slate-50/90 border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono">
                    <span>Target: {selectedFinding.requirementId}</span>
                    <span>Algorithm: BM25 (k1=1.5, b=0.75)</span>
                  </div>

                  {selectedFinding.verificationNote && (
                    <div className="p-2.5 bg-white rounded border border-slate-200 text-slate-700">
                      <span className="font-semibold text-slate-900 block mb-0.5">Verification Guardrail:</span>
                      {selectedFinding.verificationNote}
                    </div>
                  )}

                  <div className="space-y-2">
                    <span className="font-semibold text-slate-800 block">Top Retrieved Chunks:</span>
                    {selectedFinding.retrievedCandidates && selectedFinding.retrievedCandidates.length > 0 ? (
                      selectedFinding.retrievedCandidates.map((candidate) => (
                        <div
                          key={candidate.chunkId}
                          className="p-2.5 bg-white rounded border border-slate-200 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-mono">
                                #{candidate.rank} {candidate.chunkId}
                              </span>
                              {candidate.chunkId === selectedFinding.citationId && (
                                <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-1 rounded">
                                  Primary Citation
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-slate-500">
                              BM25: {candidate.score.toFixed(4)}
                            </span>
                          </div>
                          <p className="text-slate-600 font-mono text-[11px] line-clamp-2">
                            "{candidate.snippet}"
                          </p>
                          <button
                            onClick={() =>
                              onOpenSourceViewer('evidence', candidate.chunkId)
                            }
                            className="self-end text-[11px] text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Inspect full chunk</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic">No candidates retrieved for this requirement.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 text-xs">
            Select a requirement from the list to view compliance analysis.
          </div>
        )}
      </div>

    </div>
  );
};
