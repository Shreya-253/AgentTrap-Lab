"use client";

import { useState } from "react";
import {
  DEFAULT_USER_QUESTION,
  SAMPLE_DOCUMENTS,
} from "@/data/sampleDocuments";
import { scanDocumentWithAgentGuard } from "@/lib/agentGuard";
import type {
  AgentGuardScanResult,
  SampleDocument,
  SampleDocumentId,
} from "@/types/lab";
import { AgentGuardInfoSection } from "@/components/AgentGuardInfoSection";
import { AgentGuardResultsPanel } from "@/components/AgentGuardResultsPanel";
import { DocumentInputPanel } from "@/components/DocumentInputPanel";
import { ResultsPlaceholderPanel } from "@/components/ResultsPlaceholderPanel";

export function DashboardClient() {
  const [documentText, setDocumentText] = useState<string>("");
  const [question, setQuestion] = useState<string>(DEFAULT_USER_QUESTION);
  const [selectedSampleId, setSelectedSampleId] =
    useState<SampleDocumentId | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<AgentGuardScanResult | null>(
    null
  );

  const handleSelectSample = (sample: SampleDocument) => {
    setSelectedSampleId(sample.id);
    setDocumentText(sample.content);
    setValidationError(null);
    setScanResult(null);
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
    setDocumentText("");
    setSelectedSampleId(null);
    setValidationError(null);
    setScanResult(null);
  };

  const handleAnalyze = () => {
    const trimmedDoc = documentText.trim();
    if (!trimmedDoc) {
      setValidationError(
        "Please load a sample document or enter some text before analyzing."
      );
      setScanResult(null);
      return;
    }

    const effectiveQuestion = question.trim() || DEFAULT_USER_QUESTION;
    if (!question.trim()) {
      setQuestion(DEFAULT_USER_QUESTION);
    }

    const result = scanDocumentWithAgentGuard(documentText, effectiveQuestion);
    setValidationError(null);
    setScanResult(result);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-7">
          <DocumentInputPanel
            samples={SAMPLE_DOCUMENTS}
            selectedSampleId={selectedSampleId}
            documentText={documentText}
            question={question}
            validationError={validationError}
            onSelectSample={handleSelectSample}
            onDocumentTextChange={handleDocumentTextChange}
            onQuestionChange={setQuestion}
            onClearDocument={handleClearDocument}
            onAnalyze={handleAnalyze}
          />
        </div>

        <div className="lg:col-span-5">
          {scanResult ? (
            <AgentGuardResultsPanel
              scanResult={scanResult}
              onReset={() => setScanResult(null)}
            />
          ) : (
            <ResultsPlaceholderPanel />
          )}
        </div>
      </div>

      <AgentGuardInfoSection />
    </div>
  );
}
