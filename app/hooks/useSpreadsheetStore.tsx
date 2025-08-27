import {create} from 'zustand';
import { Cell, Sheet, CellStyle, NumberFormat } from '@/app/components/Spreadsheet/types';

interface SpreadsheetState {
  sheets: Sheet[];
  activeSheetId: string;
  selectedCell: { row: number; col: number } | null;
  loading: boolean;
  setSheets: (sheets: Sheet[]) => void;
  setActiveSheet: (id: string) => void;
  setSelectedCell: (cell: { row: number; col: number } | null) => void;
  setLoading: (loading: boolean) => void;
  updateCell: (sheetId: string, row: number, col: number, value: any) => void;
  updateCellStyle: (sheetId: string, row: number, col: number, style: Partial<CellStyle>) => void;
  updateCellFormat: (sheetId: string, row: number, col: number, format: NumberFormat) => void;
  updateCellComment: (sheetId: string, row: number, col: number, comment: string) => void;
  addSheet: (name: string) => void;
  deleteSheet: (sheetId: string) => void;
}

export const useSpreadsheetStore = create<SpreadsheetState>((set, get) => ({
  sheets: [],
  activeSheetId: '',
  selectedCell: null,
  loading: false,
  setSheets: (sheets) => set({ sheets }),
  setActiveSheet: (id) => set({ activeSheetId: id }),
  setSelectedCell: (cell) => set({ selectedCell: cell }),
  setLoading: (loading) => set({ loading }),
  updateCell: (sheetId, row, col, value) => 
    set((state) => ({
      sheets: state.sheets.map((sheet) => {
        if (sheet.id === sheetId) {
          // Create a new data array
          const newData = [...(sheet.data || [])];
          
          // Ensure the row exists
          if (!newData[row]) {
            newData[row] = [];
          }
          
          // Update the cell value
          newData[row][col] = { 
            ...newData[row][col],
            value 
          };
          return { ...sheet, data: newData };
        }
        return sheet;
      }),
    })),
  updateCellStyle: (sheetId, row, col, style) =>
    set((state) => ({
      sheets: state.sheets.map((sheet) => {
        if (sheet.id === sheetId) {
          const newData = [...(sheet.data || [])];
          if (!newData[row]) {
            newData[row] = [];
          }
          newData[row][col] = {
            ...newData[row][col],
            style: { ...newData[row][col]?.style, ...style }
          };
          return { ...sheet, data: newData };
        }
        return sheet;
      }),
    })),
  updateCellFormat: (sheetId, row, col, format) =>
    set((state) => ({
      sheets: state.sheets.map((sheet) => {
        if (sheet.id === sheetId) {
          const newData = [...(sheet.data || [])];
          if (!newData[row]) {
            newData[row] = [];
          }
          newData[row][col] = {
            ...newData[row][col],
            format
          };
          return { ...sheet, data: newData };
        }
        return sheet;
      }),
    })),
  updateCellComment: (sheetId, row, col, comment) =>
    set((state) => ({
      sheets: state.sheets.map((sheet) => {
        if (sheet.id === sheetId) {
          const newData = [...(sheet.data || [])];
          if (!newData[row]) {
            newData[row] = [];
          }
          newData[row][col] = {
            ...newData[row][col],
            comment
          };
          return { ...sheet, data: newData };
        }
        return sheet;
      }),
    })),
  addSheet: (name) => {
    const { v4: uuid } = require('uuid');
    set((state) => ({
      sheets: [...state.sheets, {
        id: uuid(),
        name,
        data: []
      }]
    }));
  },
  deleteSheet: (sheetId) => {
    set((state) => {
      const newSheets = state.sheets.filter(sheet => sheet.id !== sheetId);
      const newActiveSheetId = state.activeSheetId === sheetId 
        ? (newSheets[0]?.id || '') 
        : state.activeSheetId;
      return {
        sheets: newSheets,
        activeSheetId: newActiveSheetId
      };
    });
  },
}));