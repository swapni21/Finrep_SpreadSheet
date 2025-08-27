// src/components/Spreadsheet/types.ts

export type CellValue = string | number | null;

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right';
  fontSize?: number;
  textColor?: string;
  backgroundColor?: string;
}

export type NumberFormat = 'number' | 'percent' | 'currency' | 'accounting' | 'text';

export interface MergeInfo {
  rowspan?: number;
  colspan?: number;
}

export interface Cell {
  value?: CellValue;          
  computed?: CellValue;      
  formula?: string;          
  style?: CellStyle;         
  format?: NumberFormat;     
  comment?: string;          
  metadata?: Record<string, any>; 
  merge?: MergeInfo;         
}

export interface Sheet {
  id: string;              
  name: string;            
  data: Cell[][];           
}
