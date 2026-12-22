import React from 'react';
import { Download, Plus } from 'lucide-react';
import { AssessmentSummary } from '../types/index.ts';

interface TopNavProps {
  currentTab: 'assessment' | 'history' | 'how-it-works';
  onTabChange: (tab: 'assessment' | 'history' | 'how-it-works') => void;
  onOpenNewModal: () => void;
  currentAssessment: AssessmentSummary;
  onExportReport: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTab,
  onTabChange,
  onOpenNewModal,
  currentAssessment,
  onExportReport,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3 min-[835px]:py-0 min-[835px]:h-16 flex flex-wrap min-[835px]:flex-nowrap items-center justify-between gap-x-2 gap-y-2">
        {/* Brand Zone: Stacked documents + checkmark emblem and wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Stacked document layers */}
              <path d="M4 7V4a1 1 0 0 1 1-1h11l4 4v11a1 1 0 0 1-1 1h-2" />
              <path d="M8 9h9v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z" />
              {/* Checkmark overlay */}
              <polyline points="10 15 12 17 16 13" stroke="white" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight text-slate-900 leading-none">
              ClauseLens
            </span>
            <span className="hidden min-[500px]:block text-[11px] text-slate-500 font-medium tracking-wide">
              Compliance Audit System
            </span>
          </div>
        </div>

        {/* Center Zone: Nav Links */}
        <nav className="order-last min-[835px]:order-none w-full min-[835px]:w-auto flex justify-center items-center gap-1 sm:gap-2">
          <button
            onClick={() => onTabChange('assessment')}
            className={`px-1.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              currentTab === 'assessment'
                ? 'bg-slate-100 text-indigo-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Assessment
          </button>
          <button
            onClick={() => onTabChange('history')}
            className={`px-1.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              currentTab === 'history'
                ? 'bg-slate-100 text-indigo-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            History
          </button>
          <button
            onClick={() => onTabChange('how-it-works')}
            className={`px-1.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              currentTab === 'how-it-works'
                ? 'bg-slate-100 text-indigo-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            How it works
          </button>
        </nav>

        {/* Right Zone: Primary Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onExportReport}
            aria-label="Export report" title="Download complete audit report as Markdown"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export report</span>
          </button>

          <button
            aria-label="New assessment" onClick={onOpenNewModal}
            className="inline-flex items-center gap-1.5 px-2 sm:px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New<span className="hidden min-[390px]:inline"> assessment</span></span>
          </button>
        </div>
      </div>
    </header>
  );
};
