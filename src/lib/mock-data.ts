import type { ExcelFile } from "@/types";

const generateSheetData = (rowCount: number, hasAnomalies: boolean) => {
  const data = [];
  const ships = ["GRANDE AFRICA", "X-PRESS MEGHNA", "MSC LINA", "CMA CGM A. LINCOLN", "MAERSK HONAM"];
  const shipTypes = ["RO-RO", "FEEDER", "CONTAINER SHIP", "BULK CARRIER"];
  const agencies = ["AGL", "MAERSK", "MSC", "CMA-CGM"];
  const owners = ["ACL VESSEL TWO H16964 AB", "EASTAWAY SHIPMANAGEMENT", "ZODIAC MARITIME", "EASTERN PACIFIC SHIPPING"];

  for (let i = 1; i <= rowCount; i++) {
    let harborArrival = `01/04/2025 07:${String(i % 60).padStart(2, '0')}`;
    let fairwayEntrance = `01/04/2025 11:${String(i % 60).padStart(2, '0')}`;
    
    if (hasAnomalies && i % 5 === 0) {
      harborArrival = `2025-04-01 07:${String(i % 60).padStart(2, '0')}`; // Inconsistent date format
    }

    data.push({
      "N°": i,
      "SHIP'S NAME": ships[i % ships.length],
      "HARBOR ARRIVAL DATE": harborArrival,
      "FAIRWAY ENTRANCE": fairwayEntrance,
      "FAIRWAY EXIT": `02/04/2025 13:${String(i % 60).padStart(2, '0')}`,
      "SAILING DATE": `02/04/2025 15:${String(i % 60).padStart(2, '0')}`,
      "TYPE OF SHIP": shipTypes[i % shipTypes.length],
      "SHIPPING AGENCY": agencies[i % agencies.length],
      "SHIP OWNERS": owners[i % owners.length],
    });
  }
  return {
    name: "PAPN DOC 01",
    columns: [
      { key: "N°", label: "N°" },
      { key: "SHIP'S NAME", label: "SHIP'S NAME" },
      { key: "HARBOR ARRIVAL DATE", label: "HARBOR ARRIVAL DATE" },
      { key: "FAIRWAY ENTRANCE", label: "FAIRWAY ENTRANCE" },
      { key: "FAIRWAY EXIT", label: "FAIRWAY EXIT" },
      { key: "SAILING DATE", label: "SAILING DATE" },
      { key: "TYPE OF SHIP", label: "TYPE OF SHIP" },
      { key: "SHIPPING AGENCY", label: "SHIPPING AGENCY" },
      { key: "SHIP OWNERS", label: "SHIP OWNERS" },
    ],
    data,
  };
};

const generateSheetDataV2 = (rowCount: number) => {
    const data = [];
  const ships = ["GRANDE AFRICA", "X-PRESS MEGHNA", "MSC LINA", "CMA CGM A. LINCOLN", "MAERSK HONAM"];
  const shipTypes = ["RO-RO", "FEEDER", "CONTAINER SHIP", "BULK CARRIER"];
  const agencies = ["AGL", "MAERSK", "MSC", "CMA-CGM"];
  const owners = ["ACL VESSEL TWO H16964 AB", "EASTAWAY SHIPMANAGEMENT", "ZODIAC MARITIME", "EASTERN PACIFIC SHIPPING"];

  for (let i = 1; i <= rowCount; i++) {
    data.push({
      "N°": i,
      "SHIP'S NAME": ships[i % ships.length],
      "HARBOR ARRIVAL DATE": `01/04/2025 08:${String(i % 60).padStart(2, '0')}`, // Modified time
      "FAIRWAY ENTRANCE": `03/04/2025 20:${String(i % 60).padStart(2, '0')}`, // Modified time
      "FAIRWAY EXIT": `05/04/2025 11:${String(i % 60).padStart(2, '0')}`, // Modified time
      "SAILING DATE": `05/04/2025 11:${String(i % 60).padStart(2, '0')}`, // Modified time
      "TYPE OF SHIP": shipTypes[i % shipTypes.length],
      "SHIPPING AGENCY": agencies[i % agencies.length],
      "SHIP OWNERS": owners[i % owners.length],
    });
  }
   // Add a new row
   data.push({
    "N°": rowCount + 1,
    "SHIP'S NAME": "NEW SHIP",
    "HARBOR ARRIVAL DATE": "10/04/2025 10:00",
    "FAIRWAY ENTRANCE": "10/04/2025 12:00",
    "FAIRWAY EXIT": "11/04/2025 14:00",
    "SAILING DATE": "11/04/2025 16:00",
    "TYPE OF SHIP": "CARGO",
    "SHIPPING AGENCY": "NEW AGENCY",
    "SHIP OWNERS": "NEW OWNER",
   });
   // remove a row
   data.splice(5, 1);
  return {
    name: "PAPN DOC 01",
    columns: [
      { key: "N°", label: "N°" },
      { key: "SHIP'S NAME", label: "SHIP'S NAME" },
      { key: "HARBOR ARRIVAL DATE", label: "HARBOR ARRIVAL DATE" },
      { key: "FAIRWAY ENTRANCE", label: "FAIRWAY ENTRANCE" },
      { key: "FAIRWAY EXIT", label: "FAIRWAY EXIT" },
      { key: "SAILING DATE", label: "SAILING DATE" },
      { key: "TYPE OF SHIP", label: "TYPE OF SHIP" },
      { key: "SHIPPING AGENCY", label: "SHIPPING AGENCY" },
      { key: "SHIP OWNERS", label: "SHIP OWNERS" },
    ],
    data,
  };
};

export const getMockFiles = (): ExcelFile[] => [
  {
    id: "file1",
    name: "PAPN_DOC_01.xlsx",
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
    name: "PAPN_DOC_01_v2.xlsx",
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
