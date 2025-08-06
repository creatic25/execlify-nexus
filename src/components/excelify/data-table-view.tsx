"use client";

import { useState, useMemo, useEffect } from "react";
import type { ExcelFile } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Eye, Search, ListFilter, X } from "lucide-react";

const ROWS_PER_PAGE = 15;

type Filter = {
  id: string;
  column: string;
  condition: 'contains' | 'not_contains' | 'equals' | 'not_equals' | 'starts_with' | 'ends_with';
  value: string;
};

const filterConditions = [
    { value: 'contains', label: 'Contient' },
    { value: 'not_contains', label: 'Ne contient pas' },
    { value: 'equals', label: 'Est égal à' },
    { value: 'not_equals', label: 'N\'est pas égal à' },
    { value: 'starts_with', label: 'Commence par' },
    { value: 'ends_with', label: 'Finit par' },
] as const;


export function DataTableView({ file }: { file: ExcelFile }) {
  const [selectedSheetName, setSelectedSheetName] = useState(file.sheets[0].name);
  const [currentPage, setCurrentPage] = useState(1);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Filter[]>([]);

  const selectedSheet = useMemo(() => {
    return file.sheets.find((s) => s.name === selectedSheetName);
  }, [file.sheets, selectedSheetName]);
  
  useEffect(() => {
    if (selectedSheet) {
      const initialHidden = new Set(selectedSheet.columns.filter(c => c.isHidden).map(c => c.key));
      setHiddenColumns(initialHidden);
      setFilters([]);
      setCurrentPage(1);
    }
  }, [selectedSheet]);

  const visibleColumns = useMemo(() => {
    return selectedSheet?.columns.filter(c => !hiddenColumns.has(c.key)) || [];
  }, [selectedSheet, hiddenColumns]);

  const filteredData = useMemo(() => {
    if (!selectedSheet) return [];
    if (filters.length === 0) return selectedSheet.data;

    return selectedSheet.data.filter(row => {
        return filters.every(filter => {
            if (!filter.column || !filter.value) return true;
            const cellValue = String(row[filter.column] ?? '').toLowerCase();
            const filterValue = filter.value.toLowerCase();

            switch (filter.condition) {
                case 'contains': return cellValue.includes(filterValue);
                case 'not_contains': return !cellValue.includes(filterValue);
                case 'equals': return cellValue === filterValue;
                case 'not_equals': return cellValue !== filterValue;
                case 'starts_with': return cellValue.startsWith(filterValue);
                case 'ends_with': return cellValue.endsWith(filterValue);
                default: return true;
            }
        });
    });
  }, [selectedSheet, filters]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);
  
  const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);

  const handleSheetChange = (sheetName: string) => {
    setSelectedSheetName(sheetName);
  };
  
  const toggleColumnVisibility = (columnKey: string) => {
    setHiddenColumns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(columnKey)) {
        newSet.delete(columnKey);
      } else {
        newSet.add(columnKey);
      }
      return newSet;
    })
  }

  const addFilter = () => {
    setFilters(prev => [...prev, { id: Date.now().toString(), column: '', condition: 'contains', value: '' }]);
  };

  const removeFilter = (id: string) => {
    setFilters(prev => prev.filter(f => f.id !== id));
  };

  const updateFilter = (id: string, newFilter: Partial<Filter>) => {
    setFilters(prev => prev.map(f => f.id === id ? { ...f, ...newFilter } : f));
  };


  if (!selectedSheet) return <div>Feuille non trouvée</div>;

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Select value={selectedSheetName} onValueChange={handleSheetChange}>
            <SelectTrigger className="w-auto min-w-[200px]">
              <SelectValue placeholder="Sélectionner une feuille" />
            </SelectTrigger>
            <SelectContent>
              {file.sheets.map((sheet) => (
                <SelectItem key={sheet.name} value={sheet.name}>{sheet.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm"><ListFilter className="mr-2 h-4 w-4"/>Filtres ({filters.length})</Button>
            </PopoverTrigger>
            <PopoverContent className="w-96 p-4" align="start">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <p className="font-medium text-sm">Filtres avancés</p>
                    <Button variant="ghost" size="sm" onClick={addFilter}>Ajouter un filtre</Button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filters.map(filter => (
                    <div key={filter.id} className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2 items-center">
                      <Select value={filter.column} onValueChange={(v) => updateFilter(filter.id, { column: v })}>
                        <SelectTrigger><SelectValue placeholder="Colonne"/></SelectTrigger>
                        <SelectContent>{visibleColumns.map(c => <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={filter.condition} onValueChange={(v) => updateFilter(filter.id, { condition: v as any })}>
                        <SelectTrigger><SelectValue placeholder="Condition"/></SelectTrigger>
                        <SelectContent>{filterConditions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input 
                        placeholder="Valeur..."
                        value={filter.value}
                        onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                      />
                      <Button variant="ghost" size="icon" onClick={() => removeFilter(filter.id)}><X className="h-4 w-4"/></Button>
                    </div>
                  ))}
                  {filters.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Aucun filtre appliqué.</p>}
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4"/>Colonnes ({visibleColumns.length})</Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-4">
              <div className="grid gap-4">
                <p className="font-medium text-sm">Afficher/Masquer les colonnes</p>
                <div className="grid gap-2 max-h-64 overflow-y-auto">
                  {selectedSheet.columns.map(col => (
                    <div key={col.key} className="flex items-center space-x-2">
                      <Checkbox id={col.key} checked={!hiddenColumns.has(col.key)} onCheckedChange={() => toggleColumnVisibility(col.key)} />
                      <Label htmlFor={col.key} className="text-sm font-normal">{col.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Page {currentPage} sur {totalPages > 0 ? totalPages : 1}</span>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Précédent</Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0}>Suivant</Button>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                    {visibleColumns.map((col) => (
                    <TableCell key={col.key}>{String(row[col.key])}</TableCell>
                    ))}
                </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={visibleColumns.length} className="h-24 text-center">
                        Aucun résultat.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
