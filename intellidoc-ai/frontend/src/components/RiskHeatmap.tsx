"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { AlertTriangle, ShieldCheck, ShieldAlert, AlertCircle } from 'lucide-react';

export interface RiskItem {
    severity: string;  // e.g., 'Low', 'Medium', 'High', 'Critical'
    description: string;
    mitigation?: string;
}

interface RiskHeatmapProps {
    risks: RiskItem[];
}

export function RiskHeatmap({ risks }: RiskHeatmapProps) {
    const [activeTooltip, setActiveTooltip] = useState<number | null>(null);

    // Group risks by severity mapping
    const severityConfig: Record<string, { color: string; icon: React.ReactNode; bg: string; border: string }> = {
        low: {
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10',
            border: 'border-emerald-500/20',
            icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />,
        },
        medium: {
            color: 'text-amber-500',
            bg: 'bg-amber-500/10',
            border: 'border-amber-500/20',
            icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
        },
        high: {
            color: 'text-rose-500',
            bg: 'bg-rose-500/10',
            border: 'border-rose-500/20',
            icon: <AlertTriangle className="w-5 h-5 text-rose-500" />,
        },
        critical: {
            color: 'text-rose-600',
            bg: 'bg-rose-600/10',
            border: 'border-rose-600/30',
            icon: <ShieldAlert className="w-5 h-5 text-rose-600" />,
        },
    };

    const getSeverityLevel = (severity: string) => {
        const s = severity.toLowerCase();
        return severityConfig[s] || severityConfig['medium'];
    };

    if (!risks || risks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-8 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                <ShieldCheck className="w-12 h-12 mb-3" style={{ color: '#34d399' }} />
                <h3 className="font-medium" style={{ color: 'var(--text-primary)' }}>No Risks Detected</h3>
                <p className="text-sm text-center max-w-sm mt-1" style={{ color: 'var(--text-muted)' }}>The document analysis did not uncover any significant risks.</p>
            </div>
        );
    }

    // Pre-sort risks so High/Critical show up first
    const order = { critical: 1, high: 2, medium: 3, low: 4 };
    const sortedRisks = [...risks].sort(
        (a, b) => (order[a.severity.toLowerCase() as keyof typeof order] || 5) - (order[b.severity.toLowerCase() as keyof typeof order] || 5)
    );

    return (
        <div className="w-full">
            <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Risk Heatmap</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                    {risks.length} Identifications
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                    {sortedRisks.map((risk, idx) => {
                        const config = getSeverityLevel(risk.severity);

                        return (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                                className="relative"
                                onMouseEnter={() => setActiveTooltip(idx)}
                                onMouseLeave={() => setActiveTooltip(null)}
                            >
                                {/* Risk Card */}
                                <div className={cn(
                                    "flex items-start gap-4 p-4 h-full rounded-2xl border transition-all duration-300 cursor-default",
                                    "hover:shadow-lg",
                                    config.bg, config.border
                                )}>
                                    <div className="mt-1 shrink-0 p-2 rounded-full border" style={{ background: 'rgba(0,0,0,0.25)', borderColor: 'rgba(255,255,255,0.08)' }}>
                                        {config.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className={cn("text-sm font-bold uppercase tracking-wider mb-1", config.color)}>
                                            {risk.severity} Risk
                                        </h4>
                                        <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'rgba(255,255,255,0.75)' }}>
                                            {risk.description}
                                        </p>
                                    </div>
                                </div>

                                {/* Animated Tooltip */}
                                <AnimatePresence>
                                    {activeTooltip === idx && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-72 z-50 pointer-events-none"
                                        >
                                            <div className="bg-slate-800 text-slate-100 p-4 rounded-xl shadow-xl border border-slate-700">
                                                <h5 className="font-medium text-white mb-2 text-sm flex items-center gap-2">
                                                    <AlertCircle className="w-4 h-4 text-amber-400" />
                                                    Risk Detail
                                                </h5>
                                                <p className="text-xs text-slate-300 mb-3">{risk.description}</p>

                                                {risk.mitigation && (
                                                    <div className="bg-slate-700/50 p-2.5 rounded-lg border border-slate-600/50">
                                                        <h6 className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1">Suggested Mitigation</h6>
                                                        <p className="text-xs text-emerald-100/90">{risk.mitigation}</p>
                                                    </div>
                                                )}

                                                {/* Tooltip Arrow */}
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-800" />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
