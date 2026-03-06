"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { UploadDropzone } from '@/components/UploadDropzone';
import { AnalysisLoader } from '@/components/AnalysisLoader';
import { SummaryPanel } from '@/components/SummaryPanel';
import { StructuredDataViewer } from '@/components/StructuredDataViewer';
import { RiskHeatmap } from '@/components/RiskHeatmap';
import { ConfidenceIndicator } from '@/components/ConfidenceIndicator';
import { RagAssistant } from '@/components/RagAssistant';
import { ShieldAlert, Cpu } from 'lucide-react';
import { uploadDocument, analyzeDocument, evaluateDocument, FinalAnalysisOutput, EvaluationReport } from '@/lib/api';

export default function Home() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeDocId, setActiveDocId] = useState<number | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FinalAnalysisOutput | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    setAnalysisResult(null);
    setEvaluationResult(null);
    setError(null);

    try {
      // 1. Upload
      const uploadRes = await uploadDocument(file);
      setActiveDocId(uploadRes.id);

      // 2. Analyze (Modular Prompt Chaining)
      const analysisRes = await analyzeDocument(uploadRes.id);
      setAnalysisResult(analysisRes);

      // 3. Evaluate Confidence & Completeness
      const evalRes = await evaluateDocument(uploadRes.id, analysisRes);
      setEvaluationResult(evalRes);

    } catch (err: unknown) {
      console.error(err);
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || err.message || "An error occurred during processing.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred. Is the backend running?");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen relative overflow-x-hidden" style={{ background: 'var(--bg-primary)' }}>

      {/* Aurora background */}
      <div className="aurora-bg">
        <div className="aurora-blob aurora-blob-1" />
        <div className="aurora-blob aurora-blob-2" />
        <div className="aurora-blob aurora-blob-3" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b" style={{ background: 'rgba(8,12,20,0.8)', borderColor: 'var(--border-subtle)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="btn-glow p-2 rounded-xl">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              <span className="gradient-text">IntelliDoc</span>
              <span style={{ color: 'var(--text-secondary)' }}> AI</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Powered by Groq · Llama 3.3
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">

        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6 uppercase tracking-widest" style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
            ✦ AI-Powered Document Intelligence
          </div>
          <h1 className="text-5xl sm:text-6xl font-black tracking-tight mb-5 leading-none">
            <span className="gradient-text">Intelligent</span>
            <span style={{ color: 'var(--text-primary)' }}> Document<br />Analysis</span>
          </h1>
          <p className="text-lg mb-10 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Automate risk detection, structural entity extraction, and fact‑checking with modular AI prompt chains.
          </p>

          <div className="max-w-xl mx-auto">
            <UploadDropzone onFileUpload={handleFileUpload} isUploading={isProcessing} />
            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-medium" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                <ShieldAlert className="w-4 h-4" /> {error}
              </motion.div>
            )}
          </div>
        </section>

        {/* Loader */}
        <section className="mb-12">
          <AnimatePresence mode="wait">
            {isProcessing && (
              <AnalysisLoader isAnalyzing={isProcessing} key="loader" />
            )}
          </AnimatePresence>
        </section>

        {/* Dashboard Panels */}
        <AnimatePresence>
          {analysisResult && evaluationResult && !isProcessing && (
            <motion.section
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 pb-20"
            >
              {/* Top Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5">
                  <ConfidenceIndicator evaluation={evaluationResult} />
                </div>
                <div className="lg:col-span-7">
                  <SummaryPanel
                    summary={analysisResult.extraction.summary}
                    classification={analysisResult.classification}
                  />
                </div>
              </div>

              {/* Middle Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 lg:p-8">
                  <RiskHeatmap risks={analysisResult.risks} />
                </div>
                <div>
                  <StructuredDataViewer extraction={analysisResult.extraction} />
                </div>
              </div>

              {/* RAG Chat */}
              <div className="flex justify-center">
                <div className="w-full max-w-4xl mx-auto">
                  <RagAssistant documentId={activeDocId!} />
                </div>
              </div>

            </motion.section>
          )}
        </AnimatePresence>

      </div>
    </main>
  );
}
