import axios from 'axios';
import { StructuredExtraction } from '@/components/StructuredDataViewer';
import { RiskItem } from '@/components/RiskHeatmap';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface DocumentResponse {
    id: number;
    filename: string;
    status: string;
}

export interface DocumentClassification {
    category: string;
    confidence: number;
    reasoning: string;
}

export interface FinalAnalysisOutput {
    document_id: number;
    classification: DocumentClassification;
    extraction: StructuredExtraction;
    risks: RiskItem[];
    action_items: unknown[];
}

export interface CompletenessCheck {
    is_complete: boolean;
    missing_fields: string[];
    completeness_score: number;
}

export interface EvaluationReport {
    document_id: number;
    completeness: CompletenessCheck;
    overall_confidence: number;
    has_hallucinations: boolean;
    critical_risks_found: boolean;
    warnings: string[];
}

export async function uploadDocument(file: File): Promise<DocumentResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<DocumentResponse>('/upload/', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

export async function analyzeDocument(documentId: number): Promise<FinalAnalysisOutput> {
    const response = await apiClient.post<FinalAnalysisOutput>(`/analyze/${documentId}`);
    return response.data;
}

export async function evaluateDocument(documentId: number, analysisResult: FinalAnalysisOutput): Promise<EvaluationReport> {
    const response = await apiClient.post<EvaluationReport>(`/evaluation/${documentId}/evaluate`, analysisResult);
    return response.data;
}

export async function askQuestion(question: string, documentIds?: number[]): Promise<{ answer: string; sources: string[] }> {
    const response = await apiClient.post('/ask/', {
        question,
        document_ids: documentIds,
    });
    return response.data;
}

export default apiClient;
