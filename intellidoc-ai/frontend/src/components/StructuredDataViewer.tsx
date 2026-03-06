"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Code2, Tags, AlignLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StructuredExtraction {
    summary: string;
    key_value_pairs: Record<string, string>;
    extracted_entities: string[];
}

interface StructuredDataViewerProps {
    extraction: StructuredExtraction;
}

export function StructuredDataViewer({ extraction }: StructuredDataViewerProps) {
    const [activeTab, setActiveTab] = useState<'entities' | 'kv' | 'raw'>('entities');

    if (!extraction) return null;

    return (
        <div className="bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-800 text-slate-300 h-full flex flex-col">
            {/* Header & Tabs */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                        <Database className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-semibold text-slate-100">Structured Intelligence</h2>
                </div>

                <div className="flex bg-slate-800 rounded-lg p-1 shrink-0 w-full sm:w-auto overflow-x-auto">
                    <TabButton
                        active={activeTab === 'entities'}
                        onClick={() => setActiveTab('entities')}
                        icon={<Tags className="w-3 h-3" />}
                        label="Entities"
                    />
                    <TabButton
                        active={activeTab === 'kv'}
                        onClick={() => setActiveTab('kv')}
                        icon={<AlignLeft className="w-3 h-3" />}
                        label="Key-Value"
                    />
                    <TabButton
                        active={activeTab === 'raw'}
                        onClick={() => setActiveTab('raw')}
                        icon={<Code2 className="w-3 h-3" />}
                        label="Raw JSON"
                    />
                </div>
            </div>

            {/* Content Area */}
            <div className="p-4 flex-1 overflow-y-auto max-h-[400px] min-h-[300px] custom-scrollbar">
                <AnimatePresence mode="wait">
                    {activeTab === 'entities' && (
                        <motion.div
                            key="entities"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-wrap gap-2"
                        >
                            {extraction.extracted_entities && extraction.extracted_entities.length > 0 ? (
                                extraction.extracted_entities.map((entity, idx) => (
                                    <div key={idx} className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-md text-sm">
                                        {entity}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-slate-500 italic">No salient entities extracted.</p>
                            )}
                        </motion.div>
                    )}

                    {activeTab === 'kv' && (
                        <motion.div
                            key="kv"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-2"
                        >
                            {extraction.key_value_pairs && Object.keys(extraction.key_value_pairs).length > 0 ? (
                                <div className="grid grid-cols-1 divide-y divide-slate-800/50 border border-slate-800 rounded-xl overflow-hidden bg-slate-800/20">
                                    {Object.entries(extraction.key_value_pairs).map(([key, value], idx) => (
                                        <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline p-3 hover:bg-slate-800/40 transition-colors">
                                            <span className="text-xs font-medium text-slate-400 w-1/3 shrink-0 mb-1 sm:mb-0 break-words pr-4">{key}</span>
                                            <span className="text-sm text-slate-200 font-mono break-words flex-1">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 italic">No structured key-value pairs extracted.</p>
                            )}
                        </motion.div>
                    )}

                    {activeTab === 'raw' && (
                        <motion.div
                            key="raw"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="bg-[#0d1117] p-4 rounded-xl font-mono text-xs overflow-x-auto text-emerald-400 border border-slate-800/50 shadow-inner">
                                <pre>{JSON.stringify(extraction, null, 2)}</pre>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                active ? "bg-indigo-500 text-white shadow-sm" : "hover:bg-slate-700/50 text-slate-400"
            )}
        >
            {icon}
            {label}
        </button>
    );
}
