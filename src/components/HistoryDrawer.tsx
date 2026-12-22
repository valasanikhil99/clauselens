import React from 'react';
import { Clock, Trash2, ArrowRight, Sparkles, CheckCircle2, AlertTriangle, HelpCircle, X } from 'lucide-react';
import { AssessmentSummary } from '../types/index.ts';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  assessments: AssessmentSummary[];
  currentAssessmentId: string;
  onSelectAssessment: (assessment: AssessmentSummary) => void;
  onDeleteAssessment: (id: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  assessments,
  currentAssessmentId,
  onSelectAssessment,
  onDeleteAssessment,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Assessment History
            </h3>
            <span className="text-xs font-mono text-slate-500">
              ({assessments.length})
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-4 space-y-3">
          {assessments.map((item) => {
            const isCurrent = item.id === currentAssessmentId;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-indigo-50/50 border-indigo-300 ring-1 ring-indigo-400'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                      {item.name}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>

                  {item.isSample ? (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      <Sparkles className="w-2.5 h-2.5" />
                      Sample
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Live Run
                    </span>
                  )}
                </div>

                {/* Score & Counts Bar */}
                <div className="flex items-center justify-between text-xs py-2 border-y border-slate-100 my-2">
                  <span className="font-mono font-bold text-indigo-700">
                    {item.scorePercent}% Met
                  </span>

                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="text-teal-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {item.counts.met}
                    </span>
                    <span className="text-rose-700 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> {item.counts.gap}
                    </span>
                    <span className="text-amber-700 flex items-center gap-1">
                      <HelpCircle className="w-3 h-3" /> {item.counts.insufficient}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => {
                      onSelectAssessment(item);
                      onClose();
                    }}
                    className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                      isCurrent
                        ? 'text-indigo-800'
                        : 'text-indigo-600 hover:text-indigo-800'
                    }`}
                  >
                    <span>{isCurrent ? 'Currently Active' : 'Open Assessment'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {!item.isSample && (
                    <button
                      onClick={() => onDeleteAssessment(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Delete assessment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500">
          History is saved in this browser until you remove it.
        </div>

      </div>
    </div>
  );
};
