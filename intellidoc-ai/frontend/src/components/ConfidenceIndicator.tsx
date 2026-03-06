"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Zap, CheckCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EvaluationReport } from '@/lib/api';

interface ConfidenceIndicatorProps {
    evaluation: EvaluationReport;
}

export function ConfidenceIndicator({ evaluation }: ConfidenceIndicatorProps) {
    if (!evaluation) return null;

    const score = Math.round(evaluation.overall_confidence * 100);
    const completeness = Math.round(evaluation.completeness.completeness_score * 100);

    let strokeColor = "#10b981"; // emerald
    let gradientFrom = "#10b981";
    let gradientTo = "#34d399";
    if (score < 70) { strokeColor = "#f59e0b"; gradientFrom = "#f59e0b"; gradientTo = "#fbbf24"; }
    if (score < 40) { strokeColor = "#ef4444"; gradientFrom = "#ef4444"; gradientTo = "#f87171"; }

    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="glass-card p-6 flex flex-col md:flex-row items-center gap-6 h-full justify-between overflow-hidden relative">
            {/* Background glow */}
            <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full pointer-events-none" style={{ background: `radial-gradient(circle, ${gradientFrom}18 0%, transparent 70%)` }} />

            {/* Left Stats */}
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-5">
                    <div className="p-2 rounded-lg" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        <Activity className="w-4 h-4" style={{ color: '#a5b4fc' }} />
                    </div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Intelligence Metrics</h3>
                </div>

                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-xs font-semibold mb-2">
                            <span style={{ color: 'var(--text-secondary)' }}>Extraction Completeness</span>
                            <span style={{ color: 'var(--text-primary)' }}>{completeness}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                            <motion.div
                                className="h-full rounded-full"
                                style={{ background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})` }}
                                initial={{ width: 0 }}
                                animate={{ width: `${completeness}%` }}
                                transition={{ duration: 1.2, ease: "easeOut" }}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                        {evaluation.has_hallucinations ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider" style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                                <AlertTriangle className="w-3 h-3" /> Hallucinations Flagged
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider" style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', color: '#6ee7b7' }}>
                                <CheckCircle className="w-3 h-3" /> Factually Grounded
                            </span>
                        )}

                        {evaluation.critical_risks_found && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider" style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)', color: '#fcd34d' }}>
                                <Zap className="w-3 h-3" /> Critical Risks
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Circular Gauge */}
            <div className="shrink-0 relative flex items-center justify-center">
                <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r={radius} strokeWidth="7" fill="transparent"
                        stroke="rgba(255,255,255,0.07)" />
                    <motion.circle
                        cx="64" cy="64" r={radius}
                        strokeWidth="7" fill="transparent"
                        strokeLinecap="round"
                        stroke={strokeColor}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{ strokeDasharray: circumference, filter: `drop-shadow(0 0 8px ${strokeColor}80)` }}
                    />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5, duration: 0.5 }}
                        className="text-3xl font-black tracking-tighter"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {score}<span className="text-sm font-medium ml-0.5" style={{ color: 'var(--text-muted)' }}>%</span>
                    </motion.span>
                    <span className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>Confidence</span>
                </div>
            </div>
        </div>
    );
}
