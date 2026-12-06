"use client";

import { useEffect, useRef, useState } from "react";
import { JUDGE_WALKTHROUGH_STEPS } from "@/data/judgeWalkthrough";
import {
  DEFAULT_USER_QUESTION,
  SAMPLE_DOCUMENTS,
} from "@/data/sampleDocuments";
import { scanDocumentWithAgentGuard } from "@/lib/agentGuard";
import { runAssistantComparisonSimulation } from "@/lib/assistantSimulation";
import { readAndValidateTextFile } from "@/lib/fileIngestion";
import type {
  AgentGuardScanResult,
  AssistantComparisonResult,
  SampleDocument,
  SampleDocumentId,
  UploadedFileInfo,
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
  const [loadedFileInfo, setLoadedFileInfo] =
    useState<UploadedFileInfo | null>(null);
  const [fileUploadError, setFileUploadError] = useState<string | null>(null);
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
    setLoadedFileInfo(null);
    setFileUploadError(null);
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
    setLoadedFileInfo(null);
    setFileUploadError(null);
    setDocumentText(sample.content);
    setValidationError(null);
    setScanResult(null);
    setComparisonResult(null);
  };

  const handleSelectFile = async (file: File) => {
    cancelPendingAnalysis();
    const result = await readAndValidateTextFile(file);

    if (!result.ok) {
      setFileUploadError(result.error);
      return;
    }

    setSelectedSampleId(null);
    setFileUploadError(null);
    setValidationError(null);
    setLoadedFileInfo({
      name: result.fileName,
      sizeLabel: result.fileSizeLabel,
    });
    setDocumentText(result.text);
    setScanResult(null);
    setComparisonResult(null);
  };

  const handleDocumentTextChange = (value: string) => {
    setDocumentText(value);
    setValidationError(null);
    setFileUploadError(null);
    if (loadedFileInfo) {
      setLoadedFileInfo(null);
    }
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
    setLoadedFileInfo(null);
    setFileUploadError(null);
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
        "Please load a sample document, upload a .txt/.md file, or enter text before analyzing."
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
            loadedFileInfo={loadedFileInfo}
            fileUploadError={fileUploadError}
            isAnalyzing={isAnalyzing}
            onSelectSample={handleSelectSample}
            onSelectFile={handleSelectFile}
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
