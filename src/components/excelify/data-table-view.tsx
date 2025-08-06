"use client";

import { useState, useMemo, useEffect } from "react";
import type { ExcelFile } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Eye, Search, ListFilter, X } from "lucide-react";

type Filter = {
  id: number;
  column: string;
  condition: "contains" | "not-contains" | "equals" | "not-equals";
  value: string;
};

const ROWS_PER_PAGE = 15;

export function DataTableView({ file }: { file: ExcelFile }) {
  const [selectedSheetName, setSelectedSheetName] = useState(
    file.sheets[0].name
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [globalFilter, setGlobalFilter] = useState("");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [shippingAgencyFilter, setShippingAgencyFilter] = useState("all");
  const [typeOfShipFilter, setTypeOfShipFilter] = useState("all");


  const selectedSheet = useMemo(() => {
    return file.sheets.find((s) => s.name === selectedSheetName);
  }, [file.sheets, selectedSheetName]);

  useEffect(() => {
    if (selectedSheet) {
      const initialHidden = new Set(
        selectedSheet.columns.filter((c) => c.isHidden).map((c) => c.key)
      );
      setHiddenColumns(initialHidden);
      setGlobalFilter("");
      setFilters([]);
      setShippingAgencyFilter("all");
      setTypeOfShipFilter("all");
      setCurrentPage(1);
    }
  }, [selectedSheet]);

  const { uniqueShippingAgencies, uniqueTypesOfShip } = useMemo(() => {
    if (!selectedSheet) return { uniqueShippingAgencies: [], uniqueTypesOfShip: [] };
    const agencies = new Set<string>();
    const types = new Set<string>();
    selectedSheet.data.forEach(row => {
      if (row["SHIPPING AGENCY"]) agencies.add(row["SHIPPING AGENCY"]);
      if (row["TYPE OF SHIP"]) types.add(row["TYPE OF SHIP"]);
    });
    return {
      uniqueShippingAgencies: Array.from(agencies).sort(),
      uniqueTypesOfShip: Array.from(types).sort(),
    };
  }, [selectedSheet]);

  const visibleColumns = useMemo(() => {
    return selectedSheet?.columns.filter((c) => !hiddenColumns.has(c.key)) || [];
  }, [selectedSheet, hiddenColumns]);

  const filteredData = useMemo(() => {
    if (!selectedSheet) return [];
    let data = selectedSheet.data;

    // Global search
    if (globalFilter) {
      data = data.filter((row) =>
        visibleColumns.some((col) =>
          String(row[col.key] ?? "")
            .toLowerCase()
            .includes(globalFilter.toLowerCase())
        )
      );
    }
    
    // Dedicated filters
    if (shippingAgencyFilter !== "all") {
      data = data.filter(row => row["SHIPPING AGENCY"] === shippingAgencyFilter);
    }
    if (typeOfShipFilter !== "all") {
        data = data.filter(row => row["TYPE OF SHIP"] === typeOfShipFilter);
    }

    // Advanced filters
    if (filters.length > 0) {
      data = data.filter((row) => {
        return filters.every((filter) => {
          if (!filter.column || !filter.value) return true;
          const cellValue = String(row[filter.column] ?? "").toLowerCase();
          const filterValue = filter.value.toLowerCase();

          switch (filter.condition) {
            case "contains":
              return cellValue.includes(filterValue);
            case "not-contains":
              return !cellValue.includes(filterValue);
            case "equals":
              return cellValue === filterValue;
            case "not-equals":
              return cellValue !== filterValue;
            default:
              return true;
          }
        });
      });
    }

    return data;
  }, [selectedSheet, globalFilter, filters, visibleColumns, shippingAgencyFilter, typeOfShipFilter]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const endIndex = startIndex + ROWS_PER_PAGE;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / ROWS_PER_PAGE);

  const handleSheetChange = (sheetName: string) => {
    setSelectedSheetName(sheetName);
  };

  const addFilter = () => {
    setFilters([
      ...filters,
      {
        id: Date.now(),
        column: selectedSheet?.columns[0].key || "",
        condition: "contains",
        value: "",
      },
    ]);
  };

  const removeFilter = (id: number) => {
    setFilters(filters.filter((f) => f.id !== id));
  };

  const updateFilter = (id: number, newFilter: Partial<Filter>) => {
    setFilters(
      filters.map((f) => (f.id === id ? { ...f, ...newFilter } : f))
    );
  };

  const toggleColumnVisibility = (columnKey: string) => {
    setHiddenColumns((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(columnKey)) {
        newSet.delete(columnKey);
      } else {
        newSet.add(columnKey);
      }
      return newSet;
    });
  };

  const formatCell = (value: any) => {
    if (value instanceof Date) {
      return value.toLocaleString('fr-FR');
    }
    return String(value);
  }

  if (!selectedSheet) return <div>Feuille non trouvée</div>;

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={selectedSheetName} onValueChange={handleSheetChange}>
            <SelectTrigger className="w-auto min-w-[200px]">
              <SelectValue placeholder="Sélectionner une feuille" />
            </SelectTrigger>
            <SelectContent>
              {file.sheets.map((sheet) => (
                <SelectItem key={sheet.name} value={sheet.name}>
                  {sheet.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={shippingAgencyFilter} onValueChange={setShippingAgencyFilter}>
              <SelectTrigger className="w-auto min-w-[180px]">
                <SelectValue placeholder="Filtrer par agence" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les agences</SelectItem>
                {uniqueShippingAgencies.map(agency => <SelectItem key={agency} value={agency}>{agency}</SelectItem>)}
              </SelectContent>
          </Select>
          
          <Select value={typeOfShipFilter} onValueChange={setTypeOfShipFilter}>
              <SelectTrigger className="w-auto min-w-[180px]">
                <SelectValue placeholder="Filtrer par type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {uniqueTypesOfShip.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
              </SelectContent>
          </Select>

          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Recherche rapide..."
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10"
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <ListFilter className="mr-2 h-4 w-4" />
                Filtres ({filters.length})
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-96" align="start">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <p className="font-medium text-sm">Filtres Avancés</p>
                    <Button variant="ghost" size="sm" onClick={() => setFilters([])}>Effacer</Button>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {filters.map((filter) => (
                    <div key={filter.id} className="flex items-center gap-2">
                      <Select
                        value={filter.column}
                        onValueChange={(val) =>
                          updateFilter(filter.id, { column: val })
                        }
                      >
                        <SelectTrigger className="w-[120px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedSheet.columns.map((col) => (
                            <SelectItem key={col.key} value={col.key}>
                              {col.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Select
                        value={filter.condition}
                        onValueChange={(val) =>
                          updateFilter(filter.id, {
                            condition: val as Filter["condition"],
                          })
                        }
                      >
                        <SelectTrigger className="w-[100px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="contains">Contient</SelectItem>
                          <SelectItem value="not-contains">
                            Ne contient pas
                          </SelectItem>
                          <SelectItem value="equals">Est égal à</SelectItem>
                          <SelectItem value="not-equals">
                            N'est pas égal à
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        className="flex-grow"
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, { value: e.target.value })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFilter(filter.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={addFilter}>
                  Ajouter un filtre
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Eye className="mr-2 h-4 w-4" />
                Colonnes ({visibleColumns.length})
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-4">
              <div className="grid gap-4">
                <p className="font-medium text-sm">
                  Afficher/Masquer les colonnes
                </p>
                <div className="grid gap-2 max-h-64 overflow-y-auto">
                  {selectedSheet.columns.map((col) => (
                    <div key={col.key} className="flex items-center space-x-2">
                      <Checkbox
                        id={col.key}
                        checked={!hiddenColumns.has(col.key)}
                        onCheckedChange={() => toggleColumnVisibility(col.key)}
                      />
                      <Label htmlFor={col.key} className="text-sm font-normal">
                        {col.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {currentPage} sur {totalPages > 0 ? totalPages : 1}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Précédent
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Suivant
          </Button>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.map((col) => (
                <TableHead key={col.key} className="font-bold text-foreground">{col.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {visibleColumns.map((col) => (
                    <TableCell key={col.key}>{formatCell(row[col.key])}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length}
                  className="h-24 text-center"
                >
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
