"use client";

import { useEffect, useRef, useState } from "react";
import { JUDGE_WALKTHROUGH_STEPS } from "@/data/judgeWalkthrough";
import {
  DEFAULT_USER_QUESTION,
  SAMPLE_DOCUMENTS,
} from "@/data/sampleDocuments";
import { scanDocumentWithAgentGuard } from "@/lib/agentGuard";
import { runAssistantComparisonSimulation } from "@/lib/assistantSimulation";
import type {
  AgentGuardScanResult,
  AssistantComparisonResult,
  SampleDocument,
  SampleDocumentId,
} from "@/types/lab";
import { AgentGuardInfoSection } from "@/components/AgentGuardInfoSection";
import { AgentGuardResultsPanel } from "@/components/AgentGuardResultsPanel";
import { ComparisonSection } from "@/components/ComparisonSection";
import { DefenseTraceSection } from "@/components/DefenseTraceSection";
import { DocumentInputPanel } from "@/components/DocumentInputPanel";
import { JudgeModePanel } from "@/components/JudgeModePanel";
import { ResultsPlaceholderPanel } from "@/components/ResultsPlaceholderPanel";

export function DashboardClient() {
  const [documentText, setDocumentText] = useState<string>("");
  const [question, setQuestion] = useState<string>(DEFAULT_USER_QUESTION);
  const [selectedSampleId, setSelectedSampleId] =
    useState<SampleDocumentId | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<AgentGuardScanResult | null>(
    null
  );
  const [comparisonResult, setComparisonResult] =
    useState<AssistantComparisonResult | null>(null);
  const [judgeModeEnabled, setJudgeModeEnabled] = useState<boolean>(false);
  const [judgeStepIndex, setJudgeStepIndex] = useState<number>(0);
  const analyzeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingAnalysis = () => {
    if (analyzeTimerRef.current !== null) {
      clearTimeout(analyzeTimerRef.current);
      analyzeTimerRef.current = null;
    }
    setIsAnalyzing(false);
  };

  useEffect(() => {
    return () => {
      if (analyzeTimerRef.current !== null) {
        clearTimeout(analyzeTimerRef.current);
      }
    };
  }, []);

  const executeAnalysis = (targetDocument: string, targetQuestion: string) => {
    cancelPendingAnalysis();
    setValidationError(null);
    setIsAnalyzing(true);

    analyzeTimerRef.current = setTimeout(() => {
      analyzeTimerRef.current = null;
      const nextScanResult = scanDocumentWithAgentGuard(
        targetDocument,
        targetQuestion
      );
      const nextComparison = runAssistantComparisonSimulation(
        targetDocument,
        targetQuestion,
        nextScanResult
      );

      setScanResult(nextScanResult);
      setComparisonResult(nextComparison);
      setIsAnalyzing(false);
    }, 220);
  };

  const runJudgeStep = (stepIndex: number) => {
    const safeIndex =
      ((stepIndex % JUDGE_WALKTHROUGH_STEPS.length) +
        JUDGE_WALKTHROUGH_STEPS.length) %
      JUDGE_WALKTHROUGH_STEPS.length;
    const step = JUDGE_WALKTHROUGH_STEPS[safeIndex];
    const sample = SAMPLE_DOCUMENTS.find((item) => item.id === step.sampleId);
    if (!sample) {
      return;
    }

    setJudgeStepIndex(safeIndex);
    setSelectedSampleId(sample.id);
    setDocumentText(sample.content);
    setQuestion(DEFAULT_USER_QUESTION);
    executeAnalysis(sample.content, DEFAULT_USER_QUESTION);
  };

  const handleToggleJudgeMode = () => {
    if (judgeModeEnabled) {
      cancelPendingAnalysis();
      setJudgeModeEnabled(false);
      return;
    }

    setJudgeModeEnabled(true);
    runJudgeStep(0);
  };

  const handleSelectSample = (sample: SampleDocument) => {
    cancelPendingAnalysis();
    setSelectedSampleId(sample.id);
    setDocumentText(sample.content);
    setValidationError(null);
    setScanResult(null);
    setComparisonResult(null);
  };

  const handleDocumentTextChange = (value: string) => {
    setDocumentText(value);
    setValidationError(null);
    if (selectedSampleId) {
      const currentSample = SAMPLE_DOCUMENTS.find(
        (item) => item.id === selectedSampleId
      );
      if (!currentSample || currentSample.content !== value) {
        setSelectedSampleId(null);
      }
    }
  };

  const handleClearDocument = () => {
    cancelPendingAnalysis();
    setDocumentText("");
    setSelectedSampleId(null);
    setValidationError(null);
    setScanResult(null);
    setComparisonResult(null);
  };

  const handleResetResults = () => {
    cancelPendingAnalysis();
    setScanResult(null);
    setComparisonResult(null);
  };

  const handleAnalyze = () => {
    cancelPendingAnalysis();

    const trimmedDoc = documentText.trim();
    if (!trimmedDoc) {
      setValidationError(
        "Please load a sample document or enter some text before analyzing."
      );
      setScanResult(null);
      setComparisonResult(null);
      return;
    }

    const effectiveQuestion = question.trim() || DEFAULT_USER_QUESTION;
    if (!question.trim()) {
      setQuestion(DEFAULT_USER_QUESTION);
    }

    executeAnalysis(documentText, effectiveQuestion);
  };

  return (
    <div className="space-y-6">
      <JudgeModePanel
        enabled={judgeModeEnabled}
        steps={JUDGE_WALKTHROUGH_STEPS}
        activeStepIndex={judgeStepIndex}
        isAnalyzing={isAnalyzing}
        onToggleJudgeMode={handleToggleJudgeMode}
        onSelectStep={runJudgeStep}
        onNextStep={() => runJudgeStep(judgeStepIndex + 1)}
        onPreviousStep={() => runJudgeStep(Math.max(0, judgeStepIndex - 1))}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7">
          <DocumentInputPanel
            samples={SAMPLE_DOCUMENTS}
            selectedSampleId={selectedSampleId}
            documentText={documentText}
            question={question}
            validationError={validationError}
            isAnalyzing={isAnalyzing}
            onSelectSample={handleSelectSample}
            onDocumentTextChange={handleDocumentTextChange}
            onQuestionChange={setQuestion}
            onClearDocument={handleClearDocument}
            onAnalyze={handleAnalyze}
          />
        </div>

        <div className="lg:col-span-5">
          {scanResult && !isAnalyzing ? (
            <AgentGuardResultsPanel
              scanResult={scanResult}
              onReset={handleResetResults}
            />
          ) : (
            <ResultsPlaceholderPanel isAnalyzing={isAnalyzing} />
          )}
        </div>
      </div>

      <ComparisonSection
        comparison={comparisonResult}
        isAnalyzing={isAnalyzing}
      />

      <DefenseTraceSection
        comparison={isAnalyzing ? null : comparisonResult}
      />

      <AgentGuardInfoSection />
    </div>
  );
}
