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

export function DataTableView({ file }: { file: ExcelFile }) {
  const [selectedSheetName, setSelectedSheetName] = useState(file.sheets[0].name);
  const [currentPage, setCurrentPage] = useState(1);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  const selectedSheet = useMemo(() => {
    return file.sheets.find((s) => s.name === selectedSheetName);
  }, [file.sheets, selectedSheetName]);
  
  useEffect(() => {
    if (selectedSheet) {
      const initialHidden = new Set(selectedSheet.columns.filter(c => c.isHidden).map(c => c.key));
      setHiddenColumns(initialHidden);
      setColumnFilters({});
      setCurrentPage(1);
    }
  }, [selectedSheet]);

  const visibleColumns = useMemo(() => {
    return selectedSheet?.columns.filter(c => !hiddenColumns.has(c.key)) || [];
  }, [selectedSheet, hiddenColumns]);

  const filteredData = useMemo(() => {
    if (!selectedSheet) return [];
    
    let data = selectedSheet.data;

    const activeFilters = Object.entries(columnFilters).filter(([, value]) => value);

    if (activeFilters.length > 0) {
        data = data.filter(row => {
            return activeFilters.every(([key, value]) => {
                const cellValue = String(row[key] ?? '').toLowerCase();
                const filterValue = value.toLowerCase();
                return cellValue.includes(filterValue);
            });
        });
    }

    return data;
  }, [selectedSheet, columnFilters]);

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

  const handleFilterChange = (columnKey: string, value: string) => {
    setColumnFilters(prev => ({ ...prev, [columnKey]: value }));
    setCurrentPage(1);
  };
  
  const filterableColumns = [
    "SHIP'S NAME", "HARBOR ARRIVAL DATE", "FAIRWAY ENTRANCE", 
    "FAIRWAY EXIT", "SAILING DATE", "TYPE OF SHIP", 
    "SHIPPING AGENCY", "SHIP OWNERS"
  ];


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
                <TableHead key={col.key}>
                  {col.label}
                  {filterableColumns.includes(col.label) && (
                     <Input
                        placeholder={`Filtrer ${col.label}...`}
                        value={columnFilters[col.key] || ''}
                        onChange={(e) => handleFilterChange(col.key, e.target.value)}
                        className="mt-1 h-8"
                      />
                  )}
                </TableHead>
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
