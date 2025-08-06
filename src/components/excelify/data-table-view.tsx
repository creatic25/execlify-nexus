"use client";

import { useState, useMemo } from "react";
import type { ExcelFile, SheetData } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Eye, Search } from "lucide-react";

const ROWS_PER_PAGE = 20;

export function DataTableView({ file }: { file: ExcelFile }) {
  const [selectedSheetName, setSelectedSheetName] = useState(file.sheets[0].name);
  const [currentPage, setCurrentPage] = useState(1);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(
    new Set(file.sheets[0].columns.filter(c => c.isHidden).map(c => c.key))
  );
  const [globalFilter, setGlobalFilter] = useState("");

  const selectedSheet = useMemo(() => {
    const sheet = file.sheets.find((s) => s.name === selectedSheetName);
    if (sheet) {
      const initialHidden = new Set(sheet.columns.filter(c => c.isHidden).map(c => c.key));
      setHiddenColumns(initialHidden);
    }
    return sheet;
  }, [file.sheets, selectedSheetName]);

  const visibleColumns = useMemo(() => {
    return selectedSheet?.columns.filter(c => !hiddenColumns.has(c.key)) || [];
  }, [selectedSheet, hiddenColumns]);

  const filteredData = useMemo(() => {
    if (!selectedSheet) return [];
    if (!globalFilter) return selectedSheet.data;

    const lowercasedFilter = globalFilter.toLowerCase();

    return selectedSheet.data.filter(row => {
      return visibleColumns.some(col => {
        const cellValue = row[col.key];
        return String(cellValue).toLowerCase().includes(lowercasedFilter);
      });
    });
  }, [selectedSheet, globalFilter, visibleColumns]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);
  
  const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);

  const handleSheetChange = (sheetName: string) => {
    setSelectedSheetName(sheetName);
    setCurrentPage(1);
    setGlobalFilter("");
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

  if (!selectedSheet) return <div>Feuille non trouvée</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={selectedSheetName} onValueChange={handleSheetChange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Sélectionner une feuille" />
            </SelectTrigger>
            <SelectContent>
              {file.sheets.map((sheet) => (
                <SelectItem key={sheet.name} value={sheet.name}>{sheet.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input 
                placeholder="Filtrer les données..."
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="pl-10 w-[250px]"
             />
           </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm"><Eye className="mr-2 h-4 w-4"/>Colonnes visibles</Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-4">
              <div className="grid gap-4">
                <p className="font-medium text-sm">Afficher/Masquer les colonnes</p>
                <div className="grid gap-2">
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
