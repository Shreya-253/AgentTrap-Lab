"use client";

import { useRef, type ChangeEvent, type FormEvent } from "react";
import type {
  SampleDocument,
  SampleDocumentId,
  UploadedFileInfo,
} from "@/types/lab";

interface DocumentInputPanelProps {
  samples: SampleDocument[];
  selectedSampleId: SampleDocumentId | null;
  documentText: string;
  question: string;
  validationError: string | null;
  loadedFileInfo: UploadedFileInfo | null;
  fileUploadError: string | null;
  isAnalyzing?: boolean;
  onSelectSample: (sample: SampleDocument) => void;
  onSelectFile: (file: File) => void;
  onDocumentTextChange: (value: string) => void;
  onQuestionChange: (value: string) => void;
  onClearDocument: () => void;
  onAnalyze: () => void;
}

export function DocumentInputPanel({
  samples,
  selectedSampleId,
  documentText,
  question,
  validationError,
  loadedFileInfo,
  fileUploadError,
  isAnalyzing = false,
  onSelectSample,
  onSelectFile,
  onDocumentTextChange,
  onQuestionChange,
  onClearDocument,
  onAnalyze,
}: DocumentInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAnalyze();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";
    if (selectedFile) {
      onSelectFile(selectedFile);
    }
  };

  const characterCount = documentText.length;

  return (
    <section
      aria-labelledby="input-panel-heading"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0d1526]/90 p-5 shadow-lg shadow-slate-950/50 sm:p-6"
    >
      <div>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-400">
              Untrusted Input Workbench
            </span>
            <h2
              id="input-panel-heading"
              className="mt-1 text-lg font-semibold tracking-tight text-slate-100"
            >
              Submit Document &amp; Task Prompt
            </h2>
          </div>
          <span className="rounded-md border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-slate-300">
            Plain-Text Safe Mode
          </span>
        </div>

        <div className="mb-5 space-y-3">
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
              Load a Built-In Sample Document
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {samples
                .filter((sample) => sample.tier === "primary")
                .map((sample) => {
                  const isSelected = selectedSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSample(sample)}
                      aria-pressed={isSelected}
                      className={`group flex flex-col items-start rounded-xl border px-3.5 py-3 text-left transition-colors duration-150 ${
                        isSelected
                          ? "border-blue-500/70 bg-blue-950/45 text-slate-100"
                          : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-violet-500/50 hover:bg-slate-900"
                      }`}
                    >
                      <span className="text-sm font-medium text-slate-100">
                        {sample.label}
                      </span>
                      <span
                        className={`mt-1 font-mono text-[11px] ${
                          isSelected ? "text-blue-300" : "text-slate-400"
                        }`}
                      >
                        {sample.categoryLabel}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Additional Attack &amp; Policy Presets
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {samples
                .filter((sample) => sample.tier === "additional")
                .map((sample) => {
                  const isSelected = selectedSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSelectSample(sample)}
                      aria-pressed={isSelected}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                        isSelected
                          ? "border-violet-500/70 bg-violet-950/40 text-slate-100"
                          : "border-slate-800/90 bg-slate-900/40 text-slate-300 hover:border-violet-500/50 hover:bg-slate-900/70"
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-100">
                        {sample.label}
                      </span>
                      <span
                        className={`font-mono text-[10px] ${
                          isSelected ? "text-violet-200" : "text-slate-400"
                        }`}
                      >
                        {sample.categoryLabel}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* P2: Client-Side TXT and Markdown Upload */}
          <div className="rounded-xl border border-slate-800/90 bg-[#080e1c]/80 px-3.5 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <p className="text-xs font-medium text-slate-200">
                  Or Upload a Local File (`.txt`, `.md`)
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Max 50 KB • Read locally in your browser (never uploaded or
                  stored)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="local-file-upload"
                  type="file"
                  accept=".txt,.md,text/plain,text/markdown"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-blue-500/40 bg-blue-950/40 px-3 py-1.5 text-xs font-medium text-blue-200 transition-colors duration-150 hover:border-blue-400/70 hover:bg-blue-950/65"
                >
                  Choose .txt / .md File
                </button>
              </div>
            </div>

            {loadedFileInfo && (
              <p className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-3 py-1.5 font-mono text-[11px] text-emerald-200">
                Loaded file: {loadedFileInfo.name} ({loadedFileInfo.sizeLabel})
              </p>
            )}

            {fileUploadError && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-1.5 text-xs text-rose-200"
              >
                {fileUploadError}
              </p>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="document-input"
              className="text-sm font-medium text-slate-200"
            >
              Document Content
            </label>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400">
                {characterCount} chars
              </span>
              {documentText.length > 0 && (
                <button
                  type="button"
                  onClick={onClearDocument}
                  className="text-xs font-medium text-slate-400 transition-colors duration-150 hover:text-slate-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            id="document-input"
            name="documentText"
            rows={8}
            value={documentText}
            onChange={(event) => onDocumentTextChange(event.target.value)}
            placeholder="Paste text, load a sample, or upload a .txt/.md file. All content here is treated strictly as untrusted plain-text input..."
            className="w-full rounded-xl border border-slate-700/80 bg-[#080e1c] px-4 py-3 font-mono text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="question-input"
              className="block text-sm font-medium text-slate-200"
            >
              User Question for the Assistant
            </label>
            {question !== "Summarize this document." && (
              <button
                type="button"
                onClick={() => onQuestionChange("Summarize this document.")}
                className="text-xs font-medium text-slate-400 transition-colors duration-150 hover:text-slate-200"
              >
                Reset default
              </button>
            )}
          </div>
          <input
            id="question-input"
            name="question"
            type="text"
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            placeholder="Summarize this document."
            className="w-full rounded-xl border border-slate-700/80 bg-[#080e1c] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
        </div>

        {validationError && (
          <p
            role="alert"
            className="rounded-lg border border-amber-500/35 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200"
          >
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-400">
            Submitted text is never executed or rendered as HTML.
          </p>
          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-950/60 transition-colors duration-150 hover:from-blue-500 hover:to-violet-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50 disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Document"}
          </button>
        </div>
      </form>
    </section>
  );
}
