"use client";

import type { ExcelFile } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Wand2, AlertTriangle, FileText, Bot, Loader2 } from "lucide-react";

interface AnalysisPanelProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  file: ExcelFile;
  onCleanFile: (fileId: string) => void;
  onRunAnalysis: () => Promise<void>;
  isAnalyzing: boolean;
}

export function AnalysisPanel({ isOpen, onOpenChange, file, onCleanFile, onRunAnalysis, isAnalyzing }: AnalysisPanelProps) {
  const { preAnalysis, analysis, id: fileId } = file;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-[90vw]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-accent" />
            Analyser & Nettoyer
          </SheetTitle>
          <SheetDescription>
            Examinez les problèmes potentiels et nettoyez votre fichier. Le fichier original sera sauvegardé.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4 space-y-6">
          {preAnalysis && (
            <div>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><FileText className="h-5 w-5"/>Inspection du fichier</h3>
              <div className="grid grid-cols-2 gap-2 text-sm p-3 bg-muted/50 rounded-lg">
                  <p>Dessins volumineux :</p><Badge variant={preAnalysis.drawingSize > 10 ? 'destructive' : 'secondary'}>{preAnalysis.drawingSize} MB</Badge>
                  <p>Contient des macros :</p><Badge variant={preAnalysis.hasMacros ? 'destructive' : 'secondary'}>{preAnalysis.hasMacros ? 'Oui' : 'Non'}</Badge>
                  <p>Objets OLE :</p><Badge variant={preAnalysis.oleObjectCount > 0 ? 'destructive' : 'secondary'}>{preAnalysis.oleObjectCount}</Badge>
                  <p>Images :</p><Badge variant="secondary">{preAnalysis.imageCount}</Badge>
              </div>
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><Bot className="h-5 w-5"/>Analyse IA de la qualité des données</h3>
            {!analysis && (
              <Button onClick={onRunAnalysis} disabled={isAnalyzing}>
                {isAnalyzing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Analyse en cours...</> : <>Lancer l'analyse IA</>}
              </Button>
            )}
            {analysis && analysis.issues.length > 0 && (
               <Accordion type="single" collapsible className="w-full">
                {analysis.issues.map((issue, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <span>{issue.issueType} à la ligne {issue.row}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <p><strong>Colonne :</strong> {issue.column}</p>
                      <p><strong>Description :</strong> {issue.description}</p>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
            {analysis && analysis.issues.length === 0 && (
                <p className="text-sm text-green-600 bg-green-50 p-3 rounded-md">Aucun problème de qualité des données trouvé par l'IA.</p>
            )}
          </div>
           {preAnalysis && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Options de nettoyage</h3>
              <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Checkbox id="clean-drawings" defaultChecked={preAnalysis.drawingSize > 10} />
                  <Label htmlFor="clean-drawings">Supprimer les dessins volumineux</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="clean-macros" defaultChecked={preAnalysis.hasMacros} />
                  <Label htmlFor="clean-macros">Supprimer les macros VBA</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="clean-ole" defaultChecked={preAnalysis.oleObjectCount > 0} />
                  <Label htmlFor="clean-ole">Supprimer les objets OLE</Label>
                </div>
              </div>
            </div>
           )}
        </div>
        <SheetFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button onClick={() => onCleanFile(fileId)} className="bg-accent text-accent-foreground hover:bg-accent/90">Nettoyer le fichier</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
