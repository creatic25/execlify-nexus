import type { ExcelFile } from "@/types";

const generateSheetData = (rowCount: number, hasAnomalies: boolean) => {
  const data = [];
  for (let i = 1; i <= rowCount; i++) {
    let date = `2023-01-${String(i).padStart(2, '0')}`;
    let value = 1000 + i * 10;
    
    if (hasAnomalies) {
      if (i % 5 === 0) date = `${String(i).padStart(2, '0')}/01/2023`; // Inconsistent date format
      if (i % 7 === 0) value = parseFloat(`${1000 + i * 10}.001`); // Inconsistent number format
    }

    data.push({
      ID: `ID-${i}`,
      Name: `Produit ${i}`,
      Category: `Catégorie ${Math.ceil(i/10)}`,
      Date: date,
      Value: value,
      "Stock Count": i * 2,
    });
  }
  return {
    name: "Données de Vente",
    columns: [
      { key: "ID", label: "ID" },
      { key: "Name", label: "Nom du Produit" },
      { key: "Category", label: "Catégorie" },
      { key: "Date", label: "Date" },
      { key: "Value", label: "Valeur" },
      { key: "Stock Count", label: "Nombre en Stock", isHidden: true },
    ],
    data,
  };
};

const generateSheetDataV2 = (rowCount: number) => {
  const data = [];
  for (let i = 1; i <= rowCount; i++) {
    data.push({
      ID: `ID-${i}`,
      Name: `Produit ${i}`,
      Category: `Catégorie ${Math.ceil(i/10)}`,
      Date: `2023-01-${String(i).padStart(2, '0')}`,
      Value: 1000 + i * 15, // Modified value
      "Stock Count": i * 2,
    });
  }
  // Add a new row
  data.push({
      ID: `ID-${rowCount+1}`,
      Name: `Produit ${rowCount+1}`,
      Category: `Catégorie ${Math.ceil((rowCount+1)/10)}`,
      Date: `2023-02-01`,
      Value: 5000,
      "Stock Count": 50,
  });
  // remove a row
  data.splice(5, 1); 

  return {
    name: "Données de Vente",
    columns: [
      { key: "ID", label: "ID" },
      { key: "Name", label: "Nom du Produit" },
      { key: "Category", label: "Catégorie" },
      { key: "Date", label: "Date" },
      { key: "Value", label: "Valeur" },
      { key: "Stock Count", label: "Nombre en Stock", isHidden: true },
    ],
    data,
  };
};

export const getMockFiles = (): ExcelFile[] => [
  {
    id: "file1",
    name: "Rapport_Ventes_T1.xlsx",
    size: 25 * 1024 * 1024,
    sheets: [generateSheetData(50, true)],
    preAnalysis: {
      drawingSize: 15.2,
      hasMacros: true,
      oleObjectCount: 2,
      imageCount: 5,
    },
  },
  {
    id: "file2",
    name: "Rapport_Ventes_T1_v2.xlsx",
    size: 5 * 1024 * 1024,
    sheets: [generateSheetDataV2(50)],
     preAnalysis: {
      drawingSize: 0.1,
      hasMacros: false,
      oleObjectCount: 0,
      imageCount: 2,
    },
    isCleaned: true,
  },
];
