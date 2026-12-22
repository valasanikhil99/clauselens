import React, { useEffect, useRef, useState } from 'react';
import { X, FileText, Search, Copy, Check } from 'lucide-react';
import { AssessmentSummary } from '../types/index.ts';

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: AssessmentSummary;
  initialDocType?: 'policy' | 'evidence';
  highlightId?: string;
  highlightQuote?: string;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  isOpen,
  onClose,
  assessment,
  initialDocType = 'evidence',
  highlightId,
  highlightQuote,
}) => {
  const [activeDoc, setActiveDoc] = useState<'policy' | 'evidence'>(initialDocType);
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);
  const highlightedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveDoc(initialDocType);
  }, [initialDocType, isOpen]);

  // Scroll to highlighted element when opened
  useEffect(() => {
    if (isOpen && highlightedRef.current) {
      setTimeout(() => {
        highlightedRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 150);
    }
  }, [isOpen, activeDoc, highlightId]);

  if (!isOpen) return null;

  const currentDocName =
    activeDoc === 'policy' ? assessment.policyDocName : assessment.evidenceDocName;
  const currentDocRaw =
    activeDoc === 'policy' ? assessment.policyRawText : assessment.evidenceRawText;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentDocRaw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white w-full max-w-4xl max-h-[88vh] rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 truncate">
                  {currentDocName}
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                  {activeDoc === 'policy' ? 'Ground Truth Policy' : 'Procedure SOP'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                ClauseLens Traceable Ground Truth Viewer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Doc Switcher Tabs */}
            <div className="p-0.5 bg-slate-200 rounded-lg flex items-center text-xs">
              <button
                onClick={() => setActiveDoc('evidence')}
                className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                  activeDoc === 'evidence'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Procedure SOP
              </button>
              <button
                onClick={() => setActiveDoc('policy')}
                className={`px-2.5 py-1 font-medium rounded-md transition-colors ${
                  activeDoc === 'policy'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Reference Policy
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="p-1.5 text-slate-500 hover:text-slate-700 rounded-md hover:bg-slate-200 transition-colors"
              title="Copy document text"
            >
              {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar inside Viewer */}
        <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Find text in document..."
              className="w-full pl-8 pr-3 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          {highlightId && (
            <span className="text-xs text-indigo-700 font-mono bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
              Active Focus: {highlightId}
            </span>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 max-h-[60vh] bg-slate-50/30 font-sans text-xs sm:text-sm text-slate-800 leading-relaxed">
          {activeDoc === 'evidence' ? (
            // Render structured evidence chunks
            assessment.evidenceChunks.map((chunk) => {
              const isTargetChunk = highlightId === chunk.id;
              const matchesSearch =
                !searchTerm || chunk.text.toLowerCase().includes(searchTerm.toLowerCase());

              if (!matchesSearch) return null;

              return (
                <div
                  key={chunk.id}
                  ref={isTargetChunk ? highlightedRef : null}
                  className={`p-4 rounded-xl border transition-all ${
                    isTargetChunk
                      ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/50 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-slate-100 text-[11px] font-mono text-slate-500">
                    <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {chunk.id}
                    </span>
                    <span>Paragraph {chunk.paragraphIndex} · Chars {chunk.startChar}-{chunk.endChar}</span>
                  </div>

                  <p className="whitespace-pre-line text-slate-800">
                    {/* Render with quote highlight if present */}
                    {highlightQuote && isTargetChunk && chunk.text.includes(highlightQuote) ? (
                      <>
                        {chunk.text.substring(0, chunk.text.indexOf(highlightQuote))}
                        <mark className="bg-amber-200/90 text-slate-900 px-1 rounded font-semibold ring-1 ring-amber-400">
                          {highlightQuote}
                        </mark>
                        {chunk.text.substring(
                          chunk.text.indexOf(highlightQuote) + highlightQuote.length
                        )}
                      </>
                    ) : (
                      chunk.text
                    )}
                  </p>
                </div>
              );
            })
          ) : (
            // Render policy requirements
            assessment.requirements.map((req) => {
              const isTargetReq = highlightId === req.id;
              const matchesSearch =
                !searchTerm || req.text.toLowerCase().includes(searchTerm.toLowerCase());

              if (!matchesSearch) return null;

              return (
                <div
                  key={req.id}
                  ref={isTargetReq ? highlightedRef : null}
                  className={`p-4 rounded-xl border transition-all ${
                    isTargetReq
                      ? 'bg-indigo-50/70 border-indigo-300 ring-2 ring-indigo-400/50 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] font-mono text-slate-500">
                    <span className="font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {req.id}
                    </span>
                    <span>Clause #{req.index}</span>
                  </div>
                  <p className="text-slate-800 font-medium">{req.text}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>All text processed locally by BM25 retrieval index before verification.</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  );
};
