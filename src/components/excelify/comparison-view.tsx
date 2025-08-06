"use client";

import { useState, useMemo } from "react";
import type { ExcelFile, SheetData } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GitCompareArrows } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ComparisonViewProps {
  files: ExcelFile[];
  comparisonFileIds: [string, string];
  setComparisonFileIds: (ids: [string, string]) => void;
  onBack: () => void;
}

type DiffRow = {
  status: 'added' | 'removed' | 'modified' | 'unchanged';
  dataA?: Record<string, any>;
  dataB?: Record<string, any>;
};

export function ComparisonView({ files, comparisonFileIds, setComparisonFileIds, onBack }: ComparisonViewProps) {
  const [fileAId, fileBId] = comparisonFileIds;

  const fileA = useMemo(() => files.find(f => f.id === fileAId), [files, fileAId]);
  const fileB = useMemo(() => files.find(f => f.id === fileBId), [files, fileBId]);

  const [sheetAName, setSheetAName] = useState(fileA?.sheets[0].name || "");
  const [sheetBName, setSheetBName] = useState(fileB?.sheets[0].name || "");

  const sheetA = useMemo(() => fileA?.sheets.find(s => s.name === sheetAName), [fileA, sheetAName]);
  const sheetB = useMemo(() => fileB?.sheets.find(s => s.name === sheetBName), [fileB, sheetBName]);

  const { diff, summary } = useMemo(() => {
    if (!sheetA || !sheetB) return { diff: [], summary: { added: 0, removed: 0, modified: 0 } };

    const key_column = sheetA.columns[0].key;
    const dataAMap = new Map(sheetA.data.map(row => [row[key_column], row]));
    const dataBMap = new Map(sheetB.data.map(row => [row[key_column], row]));

    const result: DiffRow[] = [];
    let added = 0, removed = 0, modified = 0;

    dataAMap.forEach((rowA, key) => {
      if (dataBMap.has(key)) {
        const rowB = dataBMap.get(key)!;
        if (JSON.stringify(rowA) !== JSON.stringify(rowB)) {
          result.push({ status: 'modified', dataA: rowA, dataB: rowB });
          modified++;
        }
      } else {
        result.push({ status: 'removed', dataA: rowA });
        removed++;
      }
    });

    dataBMap.forEach((rowB, key) => {
      if (!dataAMap.has(key)) {
        result.push({ status: 'added', dataB: rowB });
        added++;
      }
    });
    
    return { diff: result, summary: { added, removed, modified }};
  }, [sheetA, sheetB]);

  const allColumns = useMemo(() => {
    if (!sheetA || !sheetB) return [];
    const columns = new Map<string, string>();
    sheetA.columns.forEach(c => columns.set(c.key, c.label));
    sheetB.columns.forEach(c => columns.set(c.key, c.label));
    return Array.from(columns.entries()).map(([key, label]) => ({ key, label }));
  }, [sheetA, sheetB]);

  const getRowClassName = (status: DiffRow['status']) => {
    switch (status) {
      case 'added': return 'bg-green-100 dark:bg-green-900/50';
      case 'removed': return 'bg-red-100 dark:bg-red-900/50';
      case 'modified': return 'bg-yellow-100 dark:bg-yellow-900/50';
      default: return '';
    }
  };

  const statusText = {
    added: "Ajouté",
    removed: "Supprimé",
    modified: "Modifié",
    unchanged: "Inchangé",
  }
  
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <Button variant="outline" size="sm" onClick={onBack}><ArrowLeft className="mr-2 h-4 w-4"/>Retour au tableau de bord</Button>
          <CardTitle className="flex items-center gap-2">
            <GitCompareArrows /> Comparaison de fichiers
          </CardTitle>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-green-100 text-green-800">{summary.added} Ajouté</Badge>
            <Badge variant="secondary" className="bg-red-100 text-red-800">{summary.removed} Supprimé</Badge>
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">{summary.modified} Modifié</Badge>
          </div>
        </div>
        <div className="flex gap-4 pt-4">
          <div className="flex-1 space-y-2">
            <p className="font-semibold">Fichier A</p>
            <Select value={fileAId} onValueChange={(val) => setComparisonFileIds([val, fileBId])}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{files.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={sheetAName} onValueChange={setSheetAName} disabled={!fileA}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{fileA?.sheets.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex-1 space-y-2">
            <p className="font-semibold">Fichier B</p>
            <Select value={fileBId} onValueChange={(val) => setComparisonFileIds([fileAId, val])}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{files.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={sheetBName} onValueChange={setSheetBName} disabled={!fileB}>
              <SelectTrigger><SelectValue/></SelectTrigger>
              <SelectContent>{fileB?.sheets.map(s => <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Statut</TableHead>
              {allColumns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {diff.map((row, index) => (
              <TableRow key={index} className={getRowClassName(row.status)}>
                <TableCell><Badge variant={row.status === 'modified' ? 'default': row.status === 'added' ? 'secondary' : 'destructive'} className={`${
                    row.status === 'added' ? 'bg-green-500' :
                    row.status === 'removed' ? 'bg-red-500' :
                    row.status === 'modified' ? 'bg-yellow-500' :
                     ''} text-white`
                }>{statusText[row.status]}</Badge></TableCell>
                {allColumns.map(c => {
                  const valA = row.dataA?.[c.key];
                  const valB = row.dataB?.[c.key];
                  const isModifiedCell = row.status === 'modified' && valA !== valB;
                  return (
                    <TableCell key={c.key} className={isModifiedCell ? 'font-bold text-accent-foreground bg-accent/20' : ''}>
                      {row.status === 'removed' && String(valA ?? '')}
                      {row.status === 'added' && String(valB ?? '')}
                      {row.status === 'modified' && <>
                        <span className="text-red-600 line-through dark:text-red-400">{String(valA ?? '')}</span>
                        <br/>
                        <span className="text-green-600 dark:text-green-400">{String(valB ?? '')}</span>
                      </>}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      </CardContent>
    </Card>
  );
}
