"use client";

import { useState, useMemo, useCallback, type FC } from "react";
import {
  FileSpreadsheet,
  UploadCloud,
  Wand2,
  GitCompareArrows,
  Download,
  CheckCircle,
  FileCheck2,
  X,
  Loader2,
} from "lucide-react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { ExcelFile, SheetData } from "@/types";
import { LandingPage } from "@/components/excelify/landing-page";
import { DataTableView } from "@/components/excelify/data-table-view";
import { ComparisonView } from "@/components/excelify/comparison-view";
import { ExcelifyLogo } from "@/components/excelify/excelify-logo";
import { AnalysisPanel } from "@/components/excelify/analysis-panel";
import { analyzeDataQuality, type AnalyzeDataQualityOutput } from "@/ai/flows/analyze-data-quality";

type ViewMode = "dashboard" | "compare";

export default function ExcelifyPage() {
  const [files, setFiles] = useState<ExcelFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [isAnalysisPanelOpen, setAnalysisPanelOpen] = useState(false);
  const [comparisonFileIds, setComparisonFileIds] = useState<[string, string] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const handleFilesUpload = useCallback((uploadedFiles: File[]) => {
    const newFiles: ExcelFile[] = [];
    const filePromises = uploadedFiles.map(file => {
      return new Promise<ExcelFile>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: 'array', cellDates: true });
            const sheets: SheetData[] = workbook.SheetNames.map(name => {
              const worksheet = workbook.Sheets[name];
              const jsonData = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet);
              
              if (jsonData.length === 0) {
                 return { name, columns: [], data: [] };
              }

              const columns = Object.keys(jsonData[0]).map(key => ({ key, label: key }));
              return { name, columns, data: jsonData };
            });

            resolve({
              id: `${file.name}-${file.lastModified}`,
              name: file.name,
              size: file.size,
              sheets,
              preAnalysis: {
                drawingSize: 0, // Placeholder
                hasMacros: false, // Placeholder
                oleObjectCount: 0, // Placeholder
                imageCount: 0, // Placeholder
              },
            });
          } catch (error) {
            console.error("Failed to parse file:", file.name, error);
            reject(new Error(`Failed to parse file: ${file.name}`));
          }
        };
        reader.onerror = (error) => {
            console.error("FileReader error:", error);
            reject(new Error(`Failed to read file: ${file.name}`));
        };
        reader.readAsArrayBuffer(file);
      });
    });

    Promise.all(filePromises)
      .then(parsedFiles => {
        setFiles(parsedFiles);
        setActiveFileId(parsedFiles[0]?.id || null);
        toast({
          title: "Fichiers chargés",
          description: `${parsedFiles.length} fichiers ont été chargés avec succès.`,
          variant: "default",
        });
      })
      .catch(error => {
        toast({
          title: "Erreur de chargement",
          description: error.message,
          variant: "destructive",
        });
      });
  }, [toast]);


  const activeFile = useMemo(() => {
    if (!activeFileId) return null;
    return files.find((f) => f.id === activeFileId) || null;
  }, [activeFileId, files]);
  
  const handleStartCompare = () => {
    if (files.length < 2) {
      toast({
        title: "Pas assez de fichiers",
        description: "Veuillez télécharger au moins deux fichiers pour comparer.",
        variant: "destructive",
      });
      return;
    }
    setComparisonFileIds([files[0].id, files[1].id]);
    setViewMode("compare");
  };

  const handleRunAnalysis = useCallback(async () => {
    if (!activeFile) return;
    setIsAnalyzing(true);
    setAnalysisPanelOpen(true);
    try {
      // For simplicity, we analyze the first sheet.
      const dataString = JSON.stringify(activeFile.sheets[0].data);
      const result = await analyzeDataQuality({ excelData: dataString });
      
      setFiles(prev => prev.map(f => f.id === activeFile.id ? {...f, analysis: result} : f));
      toast({
        title: "Analyse terminée",
        description: `${result.issues.length} problèmes potentiels trouvés.`,
      });
    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        title: "L'analyse a échoué",
        description: "Impossible d'analyser les données. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [activeFile, toast]);

  const handleCleanFile = (fileId: string) => {
    // This is a mock implementation.
    // In a real app, you would apply cleaning logic and offer a download.
    setFiles(prev => prev.map(f => f.id === fileId ? {...f, isCleaned: true, name: `${f.name.replace(/\.(xlsx|xls|csv)$/,'_cleaned.xlsx')}` } : f));
    setAnalysisPanelOpen(false);
    toast({
      title: "Fichier nettoyé",
      description: `Le fichier a été nettoyé et est prêt pour le téléchargement.`,
      action: <FileCheck2 className="h-5 w-5 text-green-500" />,
    });
  };
  
  const Header = () => (
    <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <ExcelifyLogo className="h-10 w-10" />
        <h1 className="text-2xl font-bold font-headline tracking-tight text-foreground">
          Excelify
        </h1>
      </div>
      {files.length > 0 && (
         <div className="flex items-center gap-2">
           <Button variant="outline" onClick={() => { setFiles([]); setActiveFileId(null); setViewMode('dashboard'); }}>
            <UploadCloud className="mr-2 h-4 w-4" />
            Télécharger de nouveaux fichiers
           </Button>
         </div>
      )}
    </header>
  );

  const renderDashboard = () => (
    <div className="flex flex-col h-full">
      <Tabs value={activeFileId || ""} onValueChange={setActiveFileId} className="flex-grow flex flex-col">
        <div className="flex justify-between items-center pr-4 border-b">
          <TabsList>
            {files.map((file) => (
              <TabsTrigger key={file.id} value={file.id} className="relative">
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                {file.name}
                {file.isCleaned && <CheckCircle className="ml-2 h-4 w-4 text-green-500" />}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {files.map((file) => (
          <TabsContent key={file.id} value={file.id} className="mt-0 flex-grow">
             <Card className="h-full border-0 rounded-none">
              <CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-card/95 backdrop-blur-sm z-10">
                <CardTitle>{file.name}</CardTitle>
                 <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleStartCompare}>
                    <GitCompareArrows className="mr-2 h-4 w-4" /> Comparer
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setAnalysisPanelOpen(true)}>
                    <Wand2 className="mr-2 h-4 w-4" /> Analyser & Nettoyer
                  </Button>
                  <Button size="sm">
                    <Download className="mr-2 h-4 w-4" /> Exporter
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {file ? <DataTableView file={file} /> : <p>Sélectionnez un fichier pour voir son contenu.</p>}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-body">
      <Header />
      <main className="flex-grow">
        {files.length === 0 ? (
          <LandingPage onFilesUpload={handleFilesUpload} />
        ) : viewMode === 'dashboard' ? (
          renderDashboard()
        ) : (
          <div className="p-4 md:p-6 lg:p-8">
            {comparisonFileIds ? (
              <ComparisonView
                files={files}
                comparisonFileIds={comparisonFileIds}
                setComparisonFileIds={setComparisonFileIds}
                onBack={() => setViewMode("dashboard")}
              />
            ) : (
              <p>Sélectionnez des fichiers à comparer.</p>
            )}
          </div>
        )}
      </main>
      {activeFile && (
        <AnalysisPanel 
          isOpen={isAnalysisPanelOpen}
          onOpenChange={setAnalysisPanelOpen}
          file={activeFile}
          onCleanFile={handleCleanFile}
          onRunAnalysis={handleRunAnalysis}
          isAnalyzing={isAnalyzing}
        />
      )}
    </div>
  );
}
