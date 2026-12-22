import React from 'react';
import { Plus, FileText, CheckCircle2, AlertTriangle, HelpCircle, Sparkles } from 'lucide-react';
import { AssessmentSummary } from '../types/index.ts';

interface SummaryBandProps {
  assessment: AssessmentSummary;
  onOpenNewModal: () => void;
  onViewDocument: (type: 'policy' | 'evidence') => void;
}

export const SummaryBand: React.FC<SummaryBandProps> = ({
  assessment,
  onOpenNewModal,
  onViewDocument,
}) => {
  const { counts, scorePercent } = assessment;
  const total = counts.total || 1;

  // Segment calculations for SVG Donut
  const radius = 34;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;

  const metLength = (counts.met / total) * circumference;
  const gapLength = (counts.gap / total) * circumference;
  const insufficientLength = (counts.insufficient / total) * circumference;

  const metOffset = 0;
  const gapOffset = -metLength;
  const insufficientOffset = -(metLength + gapLength);

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        
        {/* Left Info: Assessment Title, Metadata, Sample Marker */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
              {assessment.name}
            </h1>
            
            {assessment.isSample ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                <Sparkles className="w-3 h-3" />
                Sample assessment
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                Live assessment
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 mb-4 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{assessment.isSample ? 'Worked example' : 'Assessment date'}</span>
            <span aria-hidden="true">·</span>
            <span>{new Date(assessment.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{assessment.modelUsed || 'Gemini RAG'}</span>
          </p>

          {/* Document Names with Clickable Viewers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => onViewDocument('policy')}
              title="Click to view full reference policy text"
              className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-left border border-slate-200/70 transition-colors group cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-semibold text-slate-600 tracking-wider">
                  Reference Policy
                </div>
                <div className="text-slate-800 font-medium truncate group-hover:text-indigo-600">
                  {assessment.policyDocName}
                </div>
              </div>
            </button>

            <button
              onClick={() => onViewDocument('evidence')}
              title="Click to view full submitted procedure text"
              className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-left border border-slate-200/70 transition-colors group cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-semibold text-slate-600 tracking-wider">
                  Submitted Procedure
                </div>
                <div className="text-slate-800 font-medium truncate group-hover:text-indigo-600">
                  {assessment.evidenceDocName}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Center / Right: Donut Chart + Legend */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-8">
          
          {/* Segmented Donut */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
              {/* Background circle */}
              <circle
                cx="44"
                cy="44"
                r={radius}
                className="stroke-slate-100"
                strokeWidth={strokeWidth}
                fill="none"
              />
              
              {/* Met Segment (Teal) */}
              {counts.met > 0 && (
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  className="stroke-teal-600 transition-all duration-700 ease-out"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${metLength} ${circumference}`}
                  strokeDashoffset={metOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {/* Gap Segment (Coral) */}
              {counts.gap > 0 && (
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  className="stroke-rose-600 transition-all duration-700 ease-out"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${gapLength} ${circumference}`}
                  strokeDashoffset={gapOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              )}

              {/* Insufficient Evidence Segment (Amber) */}
              {counts.insufficient > 0 && (
                <circle
                  cx="44"
                  cy="44"
                  r={radius}
                  className="stroke-amber-500 transition-all duration-700 ease-out"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${insufficientLength} ${circumference}`}
                  strokeDashoffset={insufficientOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </svg>

            {/* Inner Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-bold font-mono tracking-tight text-slate-900 leading-none">
                {scorePercent}%
              </span>
              <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mt-0.5">
                met
              </span>
            </div>
          </div>

          {/* Counts Legend */}
          <div className="flex flex-col gap-2 min-w-[150px]">
            {/* Met */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0" />
                <span className="font-medium">Met</span>
              </span>
              <span className="font-mono font-semibold text-slate-900">
                {counts.met}
              </span>
            </div>

            {/* Gap */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
                <span className="font-medium">Gap</span>
              </span>
              <span className="font-mono font-semibold text-slate-900">
                {counts.gap}
              </span>
            </div>

            {/* Insufficient Evidence */}
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-slate-700">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                <span className="font-medium">Insufficient</span>
              </span>
              <span className="font-mono font-semibold text-slate-900">
                {counts.insufficient}
              </span>
            </div>

            <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] gap-4 text-slate-600 font-mono">
              <span>Total controls</span>
              <span className="font-semibold text-slate-800">{counts.total}</span>
            </div>
          </div>


        </div>

      </div>
    </section>
  );
};
