"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AnalysisLoaderProps {
    isAnalyzing: boolean;
    progressMessage?: string;
    isComplete?: boolean;
}

export function AnalysisLoader({ isAnalyzing, progressMessage = "Analyzing Document...", isComplete = false }: AnalysisLoaderProps) {

    // Simulated steps for visual feedback
    const steps = React.useMemo(() => [
        "Uploading & Initializing...",
        "Classifying Document Types",
        "Extracting Key Information",
        "Synthesizing Executive Summary",
        "Running Risk Detection Models",
        "Validating Outputs against Hallucinations",
        "Finalizing Evaluation Report"
    ], []);

    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        if (!isAnalyzing || isComplete) return;

        // Simulate progression through steps while analyzing is true
        const interval = setInterval(() => {
            setCurrentStep((prev) => {
                if (prev < steps.length - 1) return prev + 1;
                return prev;
            });
        }, 2500); // advance every 2.5s

        return () => clearInterval(interval);
    }, [isAnalyzing, isComplete, steps]);

    if (!isAnalyzing && !isComplete) return null;

    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full bg-white border rounded-3xl p-8 shadow-sm overflow-hidden relative"
        >
            <div className="absolute top-0 inset-x-0 h-1 bg-slate-100">
                {!isComplete && (
                    <motion.div
                        className="h-full bg-indigo-500"
                        initial={{ width: "0%" }}
                        animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                )}
                {isComplete && <div className="h-full bg-emerald-500 w-full" />}
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                <div className="shrink-0 relative">
                    {isComplete ? (
                        <motion.div
                            initial={{ scale: 0 }} animate={{ scale: 1 }}
                            className="w-20 h-20 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100"
                        >
                            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                        </motion.div>
                    ) : (
                        <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100 relative overflow-hidden">
                            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                            <motion.div
                                className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-transparent"
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                            />
                        </div>
                    )}
                </div>

                <div className="flex-1 w-full text-center md:text-left">
                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                        {isComplete ? "Analysis Complete" : progressMessage}
                    </h3>
                    <p className="text-slate-500 text-sm mb-6">
                        {isComplete
                            ? "The document has been fully processed. Review the intelligence below."
                            : "Our pipeline is actively processing the document layers."}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6">
                        {steps.map((step, idx) => {
                            const isPast = isComplete || idx < currentStep;
                            const isCurrent = !isComplete && idx === currentStep;

                            return (
                                <div key={idx} className={cn(
                                    "flex items-center gap-3 text-sm transition-all duration-300",
                                    isPast ? "text-slate-700" : isCurrent ? "text-indigo-600 font-medium" : "text-slate-400 opacity-60"
                                )}>
                                    {isPast ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                    ) : isCurrent ? (
                                        <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />
                                    ) : (
                                        <Circle className="w-4 h-4 shrink-0" />
                                    )}
                                    <span className="truncate">{step}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
