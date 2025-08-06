import type { AnalyzeDataQualityOutput } from "@/ai/flows/analyze-data-quality";

export interface SheetData {
  name: string;
  data: Record<string, any>[];
  columns: { key: string; label: string; isHidden?: boolean }[];
  merges?: string[];
}

export interface PreAnalysisReport {
  drawingSize: number; // in MB
  hasMacros: boolean;
  oleObjectCount: number;
  imageCount: number;
}

export interface ExcelFile {
  id: string;
  name: string;
  size: number; // in bytes
  sheets: SheetData[];
  preAnalysis: PreAnalysisReport;
  analysis?: AnalyzeDataQualityOutput;
  isCleaned?: boolean;
}
