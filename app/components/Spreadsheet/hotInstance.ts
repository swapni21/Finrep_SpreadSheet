import type { HotTableClass } from "@handsontable/react";

let currentHot: any = null;
let selectedCell: { row: number; col: number } | null = null;

export const setCurrentHot = (hot: any) => {
  currentHot = hot;
};

export const getCurrentHot = (): any => {
  return currentHot;
};

export const setSelectedCell = (cell: { row: number; col: number } | null) => {
  selectedCell = cell;
};

export const getSelectedCell = (): { row: number; col: number } | null => {
  return selectedCell;
};
