"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { HotTable, HotTableClass } from "@handsontable/react";
import "handsontable/dist/handsontable.full.css";
import { setCurrentHot, getCurrentHot, setSelectedCell, getSelectedCell } from './hotInstance';
import { registerAllModules } from 'handsontable/registry';
import { initHyperFormula, setCellValue, getCellValue, getCellError, getCellFormula, recalculateFormulas, updateDependentCells } from '../../lib/hyperformula';


registerAllModules();

interface Sheet {
  id: string;
  name: string;
  data: any[][];
}

export default function Spreadsheet() {
  const hotRef = useRef<HotTableClass>(null);
  const [isClient, setIsClient] = useState(false);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [activeSheetId, setActiveSheetId] = useState<string>('');

  // Initialize sheets with sample data
  useEffect(() => {
    const initialSheets: Sheet[] = [
      {
        id: '1',
        name: 'Sheet 1',
        data: [
          ['Name', 'Age', 'Salary', 'Department', 'Bonus', 'Total Pay', 'Tax Rate', 'Net Pay'],
          ['John Doe', 30, 50000, 'Engineering', 5000, '', 0.25, ''],
          ['Jane Smith', 25, 45000, 'Marketing', 4000, '', 0.25, ''],
          ['Bob Johnson', 35, 60000, 'Sales', 6000, '', 0.30, ''],
          ['Alice Brown', 28, 52000, 'Engineering', 5200, '', 0.25, ''],
          ['Charlie Wilson', 32, 55000, 'HR', 5500, '', 0.25, ''],
          ['Diana Prince', 29, 48000, 'Finance', 4800, '', 0.25, ''],
          ['Eve Adams', 31, 58000, 'Sales', 5800, '', 0.30, ''],
          ['Frank Miller', 27, 42000, 'Marketing', 4200, '', 0.25, ''],
          ['Grace Lee', 33, 62000, 'Engineering', 6200, '', 0.25, ''],
          ['Henry Ford', 26, 38000, 'HR', 3800, '', 0.25, ''],
          ['', '', '', '', '', '', '', ''],
          ['Totals:', '', '', '', '', '', '', ''],
          ['Averages:', '', '', '', '', '', '', ''],
          ['Maximum:', '', '', '', '', '', '', ''],
          ['Minimum:', '', '', '', '', '', '', ''],
        ]
      },
      {
        id: '2',
        name: 'Sheet 2',
        data: [
          ['Product', 'Price', 'Quantity', 'Total', 'Discount %', 'Final Price', 'Profit Margin', 'Net Profit'],
          ['Laptop', 1200, 5, '=B2*C2', 0.10, '=D2*(1-E2)', 0.25, '=F2*G2'],
          ['Mouse', 25, 20, '=B3*C3', 0.05, '=D3*(1-E3)', 0.30, '=F3*G3'],
          ['Keyboard', 80, 10, '=B4*C4', 0.15, '=D4*(1-E4)', 0.35, '=F4*G4'],
          ['Monitor', 300, 3, '=B5*C5', 0.20, '=D5*(1-E5)', 0.40, '=F5*G5'],
          ['Headphones', 150, 8, '=B6*C6', 0.12, '=D6*(1-E6)', 0.28, '=F6*G6'],
          ['Webcam', 75, 15, '=B7*C7', 0.08, '=D7*(1-E7)', 0.32, '=F7*G7'],
          ['Speaker', 200, 4, '=B8*C8', 0.18, '=D8*(1-E8)', 0.38, '=F8*G8'],
          ['Tablet', 500, 2, '=B9*C9', 0.25, '=D9*(1-E9)', 0.45, '=F9*G9'],
          ['', '', '', '', '', '', '', ''],
          ['Totals:', '', '', '', '', '', '', ''],
          ['Averages:', '', '', '', '', '', '', ''],
          ['Best Seller:', '', '', '', '', '', '', ''],
        ]
      },
      {
        id: '3',
        name: 'Sheet 3',
        data: [
          ['Month', 'Revenue', 'Expenses', 'Profit', 'Growth %', 'Cumulative', 'Target', 'Performance'],
          ['January', 50000, 30000, '=B2-C2', 0.00, '=D2', 45000, '=IF(D2>=F2,"On Track","Behind")'],
          ['February', 55000, 32000, '=B3-C3', '=(B3-B2)/B2', '=G2+D3', 50000, '=IF(D3>=F3,"On Track","Behind")'],
          ['March', 60000, 35000, '=B4-C4', '=(B4-B3)/B3', '=G3+D4', 55000, '=IF(D4>=F4,"On Track","Behind")'],
          ['April', 65000, 38000, '=B5-C5', '=(B5-B4)/B4', '=G4+D5', 60000, '=IF(D5>=F5,"On Track","Behind")'],
          ['May', 70000, 40000, '=B6-C6', '=(B6-B5)/B5', '=G5+D6', 65000, '=IF(D6>=F6,"On Track","Behind")'],
          ['June', 75000, 42000, '=B7-C7', '=(B7-B6)/B6', '=G6+D7', 70000, '=IF(D7>=F7,"On Track","Behind")'],
          ['July', 80000, 45000, '=B8-C8', '=(B8-B7)/B7', '=G7+D8', 75000, '=IF(D8>=F8,"On Track","Behind")'],
          ['August', 85000, 48000, '=B9-C9', '=(B9-B8)/B8', '=G8+D9', 80000, '=IF(D9>=F9,"On Track","Behind")'],
          ['September', 90000, 50000, '=B10-C10', '=(B10-B9)/B9', '=G9+D10', 85000, '=IF(D10>=F10,"On Track","Behind")'],
          ['October', 95000, 52000, '=B11-C11', '=(B11-B10)/B10', '=G10+D11', 90000, '=IF(D11>=F11,"On Track","Behind")'],
          ['November', 100000, 55000, '=B12-C12', '=(B12-B11)/B11', '=G11+D12', 95000, '=IF(D12>=F12,"On Track","Behind")'],
          ['December', 105000, 58000, '=B13-C13', '=(B13-B12)/B12', '=G12+D13', 100000, '=IF(D13>=F13,"On Track","Behind")'],
          ['', '', '', '', '', '', '', ''],
          ['Annual Totals:', '', '', '', '', '', '', ''],
          ['Monthly Average:', '', '', '', '', '', '', ''],
          ['Best Month:', '', '', '', '', '', '', ''],
          ['Worst Month:', '', '', '', '', '', '', ''],
        ]
      }
    ];
    
    setSheets(initialSheets);
    setActiveSheetId(initialSheets[0].id);
    
    // Initialize HyperFormula with the sheets
    initHyperFormula(initialSheets);
  }, []);

  // share hot instance
  useEffect(() => {
    const setupHotInstance = () => {
      const hotInstance = (hotRef.current as any)?.hotInstance;
      if (hotInstance) {
        setCurrentHot(hotInstance);
        return true;
      }
      return false;
    };

    // Try to set up immediately
    if (!setupHotInstance()) {
      const timer = setTimeout(() => {
        setupHotInstance();
      }, 100);
      
      return () => {
        clearTimeout(timer);
        setCurrentHot(null);
        setSelectedCell(null);
      };
    }
    
    return () => {
      setCurrentHot(null);
      setSelectedCell(null);
    };
  }, []); 

  // Formula handling functions
  const handleAfterChange = useCallback((changes: any, source: string) => {
    if (!changes || source === 'loadData') {
      return;
    }
    
    const activeSheet = sheets.find(sheet => sheet.id === activeSheetId);
    if (!activeSheet) {
      return;
    }

    changes.forEach((change: any) => {
      const [row, col, oldValue, newValue] = change;
      
      activeSheet.data[row][col] = newValue;
      
      try {
        const result = setCellValue(activeSheet.name, row, col, newValue);
        
        if (result && result.success) {
          activeSheet.data[row][col] = newValue;
          
          if (typeof newValue === 'string' && newValue.startsWith('=')) {
            const calculatedResult = getCellValue(activeSheet.name, row, col);
            if (calculatedResult !== null && calculatedResult !== undefined) {
              activeSheet.data[row][col] = calculatedResult;
            }
          }
          
          // Update dependent cells in the UI
          if (result.updatedCells && result.updatedCells.length > 0) {
            result.updatedCells.forEach(({ sheetName, row: depRow, col: depCol, value }) => {
              if (sheetName === activeSheet.name) {
                activeSheet.data[depRow][depCol] = value;
              }
            });
          }
          
          // Re-render the table to show updates
          const hot = getCurrentHot();
          if (hot) {
            hot.render();
          }
        }
      } catch (error) {
        console.error('Error updating HyperFormula:', error);
        activeSheet.data[row][col] = '#ERROR';
        
        const hot = getCurrentHot();
        if (hot) {
          hot.render();
        }
      }
    });
  }, [sheets, activeSheetId]);

  const handleAfterSelection = useCallback((row: number, col: number, row2: number, col2: number) => {
    setSelectedCell({ row, col });
  }, []);

  const activeSheet = sheets.find(sheet => sheet.id === activeSheetId);

  const handleSheetChange = (sheetId: string) => {
    setActiveSheetId(sheetId);
    
    const hot = getCurrentHot();
    if (hot) {
      try {
        const newSheet = sheets.find(sheet => sheet.id === sheetId);
        if (newSheet) {
          hot.loadData(newSheet.data);
        }
      } catch (error) {
        console.error('Error loading sheet:', error);
      }
    }
  };

  const addNewSheet = () => {
    const newSheet: Sheet = {
      id: Date.now().toString(),
      name: `Sheet ${sheets.length + 1}`,
      data: Array(10).fill(null).map(() => Array(5).fill(''))
    };
    setSheets([...sheets, newSheet]);
    setActiveSheetId(newSheet.id);
  };



  const deleteSheet = (sheetId: string) => {
    if (sheets.length > 1) {
      const newSheets = sheets.filter(sheet => sheet.id !== sheetId);
      setSheets(newSheets);
      if (activeSheetId === sheetId) {
        setActiveSheetId(newSheets[0].id);
      }
    }
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading spreadsheet...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Sheet Tabs */}
      <div className="flex border-b border-gray-200 bg-white">
        <div className="flex flex-1">
          {sheets.map((sheet) => (
            <div key={sheet.id} className="flex items-center">
              <button
                className={`px-4 py-2 border-r border-gray-200 hover:bg-gray-50 transition-colors ${
                  activeSheetId === sheet.id 
                    ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-700' 
                    : 'text-gray-700'
                }`}
                onClick={() => handleSheetChange(sheet.id)}
              >
                {sheet.name}
              </button>
              {sheets.length > 1 && (
                <button
                  className="px-2 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  onClick={() => deleteSheet(sheet.id)}
                  title="Delete sheet"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        
        <div className="flex items-center border-l border-gray-200">
          <button
            onClick={addNewSheet}
            className="px-3 py-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="Add new sheet"
          >
            +
          </button>
        </div>
        

      </div>

      <div className="w-full flex-1 border border-gray-300 rounded-lg shadow-sm bg-white" style={{ minHeight: '400px' }}>
        <HotTable
          ref={hotRef}
          data={activeSheet?.data || []}
          rowHeaders={(index) => String(index + 1)}
          colHeaders={(index) => {
            let result = '';
            while (index >= 0) {
              result = String.fromCharCode(65 + (index % 26)) + result;
              index = Math.floor(index / 26) - 1;
            }
            return result;
          }}
          width="100%"
          height="500px"
          stretchH="all"
          licenseKey="non-commercial-and-evaluation"
          manualColumnResize={true}
          manualRowResize={true}
          contextMenu={true}
          selectionMode="multiple"
          fillHandle={true}
          copyPaste={true}
          outsideClickDeselects={false}
          mergeCells={true}
          colWidths={120}
          rowHeights={25}
          minSpareRows={500}
          minSpareCols={300}
          afterChange={handleAfterChange}
          afterSelection={handleAfterSelection}
          afterInit={() => {
            const hotInstance = hotRef.current?.hotInstance;
            if (hotInstance) {
              setCurrentHot(hotInstance);
            }
          }}
          beforeOnCellMouseDown={(event, coords) => {
            const hotInstance = hotRef.current?.hotInstance;
            if (!hotInstance) return;
            
            const target = event.target as HTMLElement;
            const isRowHeader = target.closest('.htRowHeader');
            const isColHeader = target.closest('.htColHeader');
            
            if (isRowHeader || isColHeader) {
              event.stopImmediatePropagation();
              
              if (isRowHeader) {
                const row = coords.row;
                hotInstance.selectCell(row, 0, row, hotInstance.countCols() - 1);
              } else if (isColHeader) {
                const col = coords.col;
                hotInstance.selectCell(0, col, hotInstance.countRows() - 1, col);
              }
            }
          }}
          cells={() => ({
            readOnly: false,
          })}
          renderer={(instance: any, TD: HTMLTableCellElement, row: number, column: number, prop: string | number, value: any, cellProperties: any) => {
            if (value !== null && value !== undefined) {
              TD.innerHTML = String(value);
            } else {
              TD.innerHTML = '';
            }
          }}
        />
      </div>
      

    </div>
  );
}