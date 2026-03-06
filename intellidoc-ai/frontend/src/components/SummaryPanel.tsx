"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ChevronRight } from 'lucide-react';

interface DocumentClassification {
    category: string;
    confidence: number;
    reasoning: string;
}

interface SummaryPanelProps {
    summary: string;
    classification: DocumentClassification;
}

export function SummaryPanel({ summary, classification }: SummaryPanelProps) {
    if (!summary && !classification?.category) return null;

    const bulletPoints = summary
        ? summary.split('\n').filter(l => l.trim().length > 0)
        : [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 lg:p-8 h-full flex flex-col"
        >
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl" style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        <FileText className="w-5 h-5" style={{ color: '#a5b4fc' }} />
                    </div>
                    <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Executive Summary</h2>
                </div>

                {classification?.category && (
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', color: '#a5b4fc' }}>
                        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                        {classification.category}
                    </div>
                )}
            </div>

            <div className="flex-1 space-y-6">
                <div className="space-y-2.5">
                    {bulletPoints.length > 0 ? (
                        bulletPoints.map((line, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-start gap-3 text-sm leading-relaxed"
                                style={{ color: 'var(--text-secondary)' }}
                            >
                                <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-400 opacity-70" />
                                <span>{line.replace(/^[•\-\*]\s*/, '')}</span>
                            </motion.div>
                        ))
                    ) : (
                        <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No executive summary available.</p>
                    )}
                </div>

                {classification?.reasoning && (
                    <div className="mt-6 pt-5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
                            <ChevronRight className="w-3 h-3" /> Classification Reasoning
                        </h4>
                        <p className="text-sm leading-relaxed p-4 rounded-xl" style={{ color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                            {classification.reasoning}
                        </p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
