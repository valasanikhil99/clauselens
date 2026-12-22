/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TopNav } from './components/TopNav.tsx';
import { SummaryBand } from './components/SummaryBand.tsx';
import { MasterDetailView } from './components/MasterDetailView.tsx';
import { DocumentViewerModal } from './components/DocumentViewerModal.tsx';
import { NewAssessmentModal } from './components/NewAssessmentModal.tsx';
import { HistoryDrawer } from './components/HistoryDrawer.tsx';
import { HowItWorksView } from './components/HowItWorksView.tsx';
import { SAMPLE_ASSESSMENT } from './data/sampleAssessment.ts';
import { AssessmentSummary } from './types/index.ts';
import { downloadReportFile } from './utils/reportExport.ts';

const STORAGE_KEY = 'clauselens_assessments_history_v1';

export default function App() {
  // Load saved history from localStorage or seed with worked example
  const [assessments, setAssessments] = useState<AssessmentSummary[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((a: AssessmentSummary) => a.isSample ? SAMPLE_ASSESSMENT : a);
        }
      }
    } catch {
      // ignore JSON parse error
    }
    return [SAMPLE_ASSESSMENT];
  });

  // Current active assessment (defaults to SAMPLE_ASSESSMENT)
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentSummary>(
    () => assessments[0] || SAMPLE_ASSESSMENT
  );

  // Default selected requirement is REQ-01 (Retention gap) as specified
  const [selectedFindingId, setSelectedFindingId] = useState<string>('REQ-01');

  // Navigation tab state
  const [currentTab, setCurrentTab] = useState<'assessment' | 'history' | 'how-it-works'>('assessment');

  // Modals state
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState(false);
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    docType: 'policy' | 'evidence';
    highlightId?: string;
    highlightQuote?: string;
  }>({
    isOpen: false,
    docType: 'evidence',
  });

  // Persist assessments history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(assessments));
    } catch (e) {
      console.warn('Unable to persist assessments to localStorage:', e);
    }
  }, [assessments]);

  // Handler when user completes a new assessment via the modal
  const handleAssessmentCompleted = (newAssessment: AssessmentSummary) => {
    setAssessments((prev) => [newAssessment, ...prev.filter((a) => a.id !== newAssessment.id)]);
    setCurrentAssessment(newAssessment);
    setSelectedFindingId(newAssessment.findings[0]?.requirementId || 'REQ-01');
    setCurrentTab('assessment');
  };

  // Handler to open source viewer
  const handleOpenSourceViewer = (
    type: 'policy' | 'evidence',
    highlightId?: string,
    highlightQuote?: string
  ) => {
    setViewerState({
      isOpen: true,
      docType: type,
      highlightId,
      highlightQuote,
    });
  };

  // Handler to delete an assessment
  const handleDeleteAssessment = (id: string) => {
    setAssessments((prev) => {
      const filtered = prev.filter((a) => a.id !== id);
      if (currentAssessment.id === id) {
        const next = filtered[0] || SAMPLE_ASSESSMENT;
        setCurrentAssessment(next);
        setSelectedFindingId(next.findings[0]?.requirementId || 'REQ-01');
      }
      return filtered.length > 0 ? filtered : [SAMPLE_ASSESSMENT];
    });
  };

  // Switch navigation tabs
  const handleTabChange = (tab: 'assessment' | 'history' | 'how-it-works') => {
    if (tab === 'history') {
      setIsHistoryDrawerOpen(true);
    } else {
      setCurrentTab(tab);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Navigation */}
      <TopNav
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onOpenNewModal={() => setIsNewModalOpen(true)}
        currentAssessment={currentAssessment}
        onExportReport={() => downloadReportFile(currentAssessment)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {currentTab === 'assessment' && (
          <>
            {/* Summary Band: Donut chart, counts, document names, + New assessment action */}
            <SummaryBand
              assessment={currentAssessment}
              onOpenNewModal={() => setIsNewModalOpen(true)}
              onViewDocument={(type) => handleOpenSourceViewer(type)}
            />

            {/* Master-Detail Layout: Searchable Requirements + Finding Inspector */}
            <MasterDetailView
              assessment={currentAssessment}
              selectedFindingId={selectedFindingId}
              onSelectFinding={setSelectedFindingId}
              onOpenSourceViewer={handleOpenSourceViewer}
            />
          </>
        )}

        {currentTab === 'how-it-works' && <HowItWorksView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">ClauseLens</span>
            <span>·</span>
            <span>AI-Powered Policy Compliance Assessment System Using RAG</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Deterministic BM25 Retrieval</span>
            <span>·</span>
            <span>Exact quote checks · Human review required</span>
          </div>
        </div>
      </footer>

      {/* Modals & Slide-overs */}
      <DocumentViewerModal
        isOpen={viewerState.isOpen}
        onClose={() => setViewerState((prev) => ({ ...prev, isOpen: false }))}
        assessment={currentAssessment}
        initialDocType={viewerState.docType}
        highlightId={viewerState.highlightId}
        highlightQuote={viewerState.highlightQuote}
      />

      <NewAssessmentModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onAssessmentCompleted={handleAssessmentCompleted}
      />

      <HistoryDrawer
        isOpen={isHistoryDrawerOpen}
        onClose={() => setIsHistoryDrawerOpen(false)}
        assessments={assessments}
        currentAssessmentId={currentAssessment.id}
        onSelectAssessment={(assessment) => {
          setCurrentAssessment(assessment);
          setSelectedFindingId(assessment.findings[0]?.requirementId || 'REQ-01');
          setCurrentTab('assessment');
        }}
        onDeleteAssessment={handleDeleteAssessment}
      />
    </div>
  );
}
