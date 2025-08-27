import { Sheet } from '../components/Spreadsheet/types';

// Simple formula evaluator without licensing issues
let sheetsData: Record<string, any[][]> = {};
let formulaData: Record<string, any[][]> = {}; 
let evaluationStack: Set<string> = new Set(); 
let formulaCache: Map<string, any> = new Map(); 
let dependencies: Map<string, Set<string>> = new Map(); 

export const initHyperFormula = (sheets: Sheet[]) => {
  sheetsData = {};
  formulaData = {};
  evaluationStack.clear();
  formulaCache.clear();
  dependencies.clear();
  
  sheets.forEach((sheet) => {
    const data = sheet.data.map(row => 
      row.map(cell => {
        if (cell && typeof cell === 'object' && 'value' in cell) {
          return cell.value;
        }
        return cell;
      })
    );
    sheetsData[sheet.name] = data;
    
    // Initialize formula data structure
    formulaData[sheet.name] = Array(data.length).fill(null).map(() => Array(data[0]?.length || 0).fill(null));
  });
  
  console.log('Simple formula evaluator initialized');
  return true;
};

const createCellKey = (sheetName: string, row: number, col: number): string => {
  return `${sheetName}!${String.fromCharCode(65 + col)}${row + 1}`;
};

// Helper function to add dependency (for regular formulas only)
const addDependency = (dependentCell: string, dependencyCell: string) => {
  if (!dependencies.has(dependentCell)) {
    dependencies.set(dependentCell, new Set());
  }
  dependencies.get(dependentCell)!.add(dependencyCell);
};

// Helper function to get dependent cells
const getDependentCells = (cellKey: string): string[] => {
  const dependents: string[] = [];
  dependencies.forEach((deps, dependent) => {
    if (deps.has(cellKey)) {
      dependents.push(dependent);
    }
  });
  return dependents;
};

// Function to update dependent cells (for regular formulas only)
export const updateDependentCells = (changedCellKey: string) => {
  const dependents = getDependentCells(changedCellKey);
  console.log(`Updating ${dependents.length} dependent cells for ${changedCellKey}:`, dependents);
  
  const updatedCells: Array<{sheetName: string, row: number, col: number, value: any}> = [];
  
  evaluationStack.clear();
  
  dependents.forEach(dependentKey => {
    const match = dependentKey.match(/^(.+?)!([A-Z]+)(\d+)$/);
    if (match) {
      const [, sheetName, col, row] = match;
      const rowIndex = parseInt(row) - 1;
      const colIndex = colToNumber(col) - 1;
      
      const formula = getCellFormula(sheetName, rowIndex, colIndex);
      if (formula && typeof formula === 'string' && formula.startsWith('=')) {
        console.log(`🔄 Recalculating dependent cell: ${dependentKey} with formula: ${formula}`);
        
        const cacheKey = `${formula}:${sheetName}`;
        formulaCache.delete(cacheKey);
        
        const result = evaluateFormula(formula, sheetName, rowIndex, colIndex);
        
        const sheet = sheetsData[sheetName];
        if (sheet && sheet[rowIndex] && sheet[rowIndex][colIndex] !== undefined) {
          sheet[rowIndex][colIndex] = result;
          console.log(`✅ Updated ${dependentKey} = ${result}`);
          
          updatedCells.push({
            sheetName,
            row: rowIndex,
            col: colIndex,
            value: result
          });
        }
      }
    }
  });
  
  return updatedCells;
};



// Convert column letter to number (A=1, B=2, etc.)
const colToNumber = (col: string): number => {
  let result = 0;
  for (let i = 0; i < col.length; i++) {
    result = result * 26 + (col.charCodeAt(i) - 64);
  }
  return result;
};



// Simple formula evaluation functions
const evaluateFormula = (formula: string, sheetName: string, currentRow?: number, currentCol?: number): any => {
  
  try {
    if (formula.length > 3 && (formula.includes('+') || formula.includes('-') || formula.includes('*') || formula.includes('/') || formula.includes('SUM') || formula.includes('AVERAGE'))) {
      console.log(`Evaluating formula: ${formula} in sheet: ${sheetName}`);
    }
    
    const currentCellKey = currentRow !== undefined && currentCol !== undefined 
      ? createCellKey(sheetName, currentRow, currentCol) 
      : null;
    
    // Check for circular dependency
    if (currentCellKey && evaluationStack.has(currentCellKey)) {
      console.warn(`Circular dependency detected: ${currentCellKey}`);
      return '#CIRCULAR!';
    }
    
    if (currentCellKey) {
      evaluationStack.add(currentCellKey);
    }
    
    const cacheKey = `${formula}:${sheetName}`;
    if (formulaCache.has(cacheKey)) {
      return formulaCache.get(cacheKey);
    }

    // Cross-sheet references: =Sheet 2!B4 / Sheet 1!C2 
    if (formula.match(/^=.*!.*[\+\-\*\/].*!.*$/)) {
      console.log('Attempting to parse cross-sheet formula:', formula);
      
      // This pattern looks for: =Sheet 1!A1 operator Sheet 2!B2
      const match = formula.match(/^=\s*([^!]+)\s*!\s*([A-Z]+)\s*(\d+)\s*([\+\-\*\/])\s*([^!]+)\s*!\s*([A-Z]+)\s*(\d+)\s*$/);
      if (match) {
        const [, sheet1, col1, row1, op, sheet2, col2, row2] = match;
        // Trim spaces from sheet names
        const trimmedSheet1 = sheet1.trim();
        const trimmedSheet2 = sheet2.trim();
        
        const val1 = getCellValue(trimmedSheet1, parseInt(row1) - 1, colToNumber(col1) - 1);
        const val2 = getCellValue(trimmedSheet2, parseInt(row2) - 1, colToNumber(col2) - 1);
        
        // Debug: Check what's actually in the cells
        console.log(`Raw cell data: ${trimmedSheet1}[${parseInt(row1)-1}][${colToNumber(col1)-1}] = ${sheetsData[trimmedSheet1]?.[parseInt(row1)-1]?.[colToNumber(col1)-1]}`);
        console.log(`Raw cell data: ${trimmedSheet2}[${parseInt(row2)-1}][${colToNumber(col2)-1}] = ${sheetsData[trimmedSheet2]?.[parseInt(row2)-1]?.[colToNumber(col2)-1]}`);
        
        if (val1 === null || val2 === null) {
          console.log('One or both values are null, returning #REF!');
          return '#REF!';
        }
        
        const num1 = Number(val1);
        const num2 = Number(val2);
        
        if (isNaN(num1) || isNaN(num2)) {
          console.log('One or both values are not numbers, returning #VALUE!');
          return '#VALUE!';
        }
        
        let result;
        switch (op) {
          case '+': result = num1 + num2; break;
          case '-': result = num1 - num2; break;
          case '*': result = num1 * num2; break;
          case '/': 
            if (num2 === 0) {
              console.log('Division by zero, returning #DIV/0!');
              return '#DIV/0!';
            }
            result = num1 / num2; 
            break;
          default: return '#VALUE!';
        }
        
        console.log(`Cross-sheet result: ${result}`);
        return result;
      } else {
        console.log('Formula  failed:', formula);
      }
    }

    // Simple cell reference: =A1, =B2, etc.
    if (formula.match(/^=[A-Z]+\d+$/)) {
      const match = formula.match(/^=([A-Z]+)(\d+)$/);
      if (match) {
        const [, col, row] = match;
        const value = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
        
        // Track dependency for real-time updates (same sheet only)
        if (currentCellKey) {
          const dependencyKey = `${sheetName}!${col}${row}`;
          addDependency(currentCellKey, dependencyKey);
          console.log(`Added dependency: ${currentCellKey} depends on ${dependencyKey}`);
        }
        
        console.log(`Cell reference ${col}${row}: ${value}`);
        return value;
      }
    }

    // Cross-sheet cell reference: =Sheet 2!A1 
    if (formula.match(/^=.*![A-Z]+\d+$/)) {
      const match = formula.match(/^=(.*?)!([A-Z]+)(\d+)$/);
      console.log('Match:', match);
      if (match) {
        const [, sheetName, col, row] = match;
        const trimmedSheetName = sheetName.trim();
        const value = getCellValue(trimmedSheetName, parseInt(row) - 1, colToNumber(col) - 1);
        
        console.log('Value:', value);
        return value;
      }
    }

    // Handle cross-sheet formulas like =Sheet2!B5 / Sheet1!C3
    
    if (formula.includes('!') && (formula.includes('+') || formula.includes('-') || formula.includes('*') || formula.includes('/'))) {
      console.log('Detected cross-sheet formula:', formula);
      
      try {
        const cleanFormula = formula.replace(/\s+/g, '');
        console.log('🔍 Cleaned formula:', cleanFormula);
        
        // Extract sheet names, cells, and operator
        const parts = cleanFormula.match(/^=([^!]+)!([A-Z]+)(\d+)([\+\-\*\/])([^!]+)!([A-Z]+)(\d+)$/);
        
        if (parts) {
          const [, sheet1, col1, row1, operator, sheet2, col2, row2] = parts;
          console.log('Parsed successfully:', { sheet1, col1, row1, operator, sheet2, col2, row2 });
          
          const val1 = getCellValue(sheet1, parseInt(row1) - 1, colToNumber(col1) - 1);
          const val2 = getCellValue(sheet2, parseInt(row2) - 1, colToNumber(col2) - 1);
          
          console.log(`Values: ${sheet1}!${col1}${row1} = ${val1}, ${sheet2}!${col2}${row2} = ${val2}`);
          
          // Check for null values
          if (val1 === null || val2 === null) {
            console.log('One or both values are null');
            return '#REF!';
          }
          
          const num1 = Number(val1);
          const num2 = Number(val2);
          
          if (isNaN(num1) || isNaN(num2)) {
            console.log('One or both values are not numbers');
            return '#VALUE!';
          }
          
          // Perform calculation
          let result;
          switch (operator) {
            case '+':
              result = num1 + num2;
              break;
            case '-':
              result = num1 - num2;
              break;
            case '*':
              result = num1 * num2;
              break;
            case '/':
              if (num2 === 0) {
                console.log(' Division by zero');
                return '#DIV/0!';
              }
              result = num1 / num2;
              break;
            default:
              console.log(' Invalid operator');
              return '#VALUE!';
          }
          
          console.log(` Result: ${num1} ${operator} ${num2} = ${result}`);
          return result;
        } else {
          console.log('Failed to parse cross-sheet formula');
          return '#VALUE!';
        }
      } catch (error) {
        console.error('Error processing cross-sheet formula:', error);
        return '#ERROR!';
      }
    }
    

    // Basic arithmetic (same sheet): =A1+B1, =A1*B1, etc.
    if (formula.match(/^=([A-Z]+\d+[\+\-\*\/][A-Z]+\d+)$/)) {
      const match = formula.match(/^=([A-Z]+)(\d+)([\+\-\*\/])([A-Z]+)(\d+)$/);
      if (match) {
        const [, col1, row1, op, col2, row2] = match;
        const val1 = getCellValue(sheetName, parseInt(row1) - 1, colToNumber(col1) - 1);
        const val2 = getCellValue(sheetName, parseInt(row2) - 1, colToNumber(col2) - 1);
        
        console.log(`Same-sheet operation: ${col1}${row1} ${op} ${col2}${row2} = ${val1} ${op} ${val2}`);
        
        if (val1 === null || val2 === null) {
          return '#REF!';
        }
        
        switch (op) {
          case '+': return Number(val1) + Number(val2);
          case '-': return Number(val1) - Number(val2);
          case '*': return Number(val1) * Number(val2);
          case '/': return Number(val1) / Number(val2);
        }
      }
    }
    
    // SUM function (same sheet): =SUM(A1:A10)
    if (formula.match(/^=SUM\([A-Z]+\d+:[A-Z]+\d+\)$/)) {
      const match = formula.match(/^=SUM\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(` SUM function: ${startCol}${startRow}:${endCol}${endRow}`);
        
        let sum = 0;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = getCellValue(sheetName, row - 1, col - 1);
            if (value !== null && !isNaN(Number(value))) {
              sum += Number(value);
            }
            
            // Track dependency for real-time updates (same sheet only)
            if (currentCellKey) {
              const dependencyKey = `${sheetName}!${String.fromCharCode(65 + col - 1)}${row}`;
              addDependency(currentCellKey, dependencyKey);
            }
          }
        }
        return sum;
      }
    }
    
    // SUM function (cross-sheet): =SUM(Sheet2!A1:A10)
    if (formula.match(/^=SUM\(.*!.*:.*\)$/)) {
      const match = formula.match(/^=SUM\((.*?)!([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, sheetName, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`Cross-sheet SUM function: ${sheetName}!${startCol}${startRow}:${endCol}${endRow}`);
        
        let sum = 0;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = getCellValue(sheetName, row - 1, col - 1);
            if (value !== null && !isNaN(Number(value))) {
              sum += Number(value);
            }
          }
        }
        return sum;
      }
    }


    
    // AVERAGE function (same sheet): =AVERAGE(A1:A10)
    if (formula.match(/^=AVERAGE\([A-Z]+\d+:[A-Z]+\d+\)$/)) {
      const match = formula.match(/^=AVERAGE\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`AVERAGE function: ${startCol}${startRow}:${endCol}${endRow}`);
        
        let sum = 0;
        let count = 0;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = getCellValue(sheetName, row - 1, col - 1);
            if (value !== null && !isNaN(Number(value))) {
              sum += Number(value);
              count++;
            }
          }
        }
        return count > 0 ? sum / count : 0;
      }
    }
    
    // AVERAGE function (cross-sheet): =AVERAGE(Sheet2!A1:A10)
    if (formula.match(/^=AVERAGE\(.*!.*:.*\)$/)) {
      const match = formula.match(/^=AVERAGE\((.*?)!([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, sheetName, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`Cross-sheet AVERAGE function: ${sheetName}!${startCol}${startRow}:${endCol}${endRow}`);
        
        let sum = 0;
        let count = 0;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = getCellValue(sheetName, row - 1, col - 1);
            if (value !== null && !isNaN(Number(value))) {
              sum += Number(value);
              count++;
            }
          }
        }
        return count > 0 ? sum / count : 0;
      }
    }
    
    // MAX function (same sheet): =MAX(A1:A10)
    if (formula.match(/^=MAX\([A-Z]+\d+:[A-Z]+\d+\)$/)) {
      const match = formula.match(/^=MAX\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`MAX function: ${startCol}${startRow}:${endCol}${endRow}`);
        
        let max = -Infinity;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = Number(getCellValue(sheetName, row - 1, col - 1));
            if (!isNaN(value) && value > max) {
              max = value;
            }
          }
        }
        return max === -Infinity ? 0 : max;
      }
    }
    
    // MAX function (cross-sheet): =MAX(Sheet2!A1:A10)
    if (formula.match(/^=MAX\(.*!.*:.*\)$/)) {
      const match = formula.match(/^=MAX\((.*?)!([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, sheetName, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`Cross-sheet MAX function: ${sheetName}!${startCol}${startRow}:${endCol}${endRow}`);
        
        let max = -Infinity;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = Number(getCellValue(sheetName, row - 1, col - 1));
            if (!isNaN(value) && value > max) {
              max = value;
            }
          }
        }
        return max === -Infinity ? 0 : max;
      }
    }
    
    // MIN function (same sheet): =MIN(A1:A10)
    if (formula.match(/^=MIN\([A-Z]+\d+:[A-Z]+\d+\)$/)) {
      const match = formula.match(/^=MIN\(([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`MIN function: ${startCol}${startRow}:${endCol}${endRow}`);
        
        let min = Infinity;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = Number(getCellValue(sheetName, row - 1, col - 1));
            if (!isNaN(value) && value < min) {
              min = value;
            }
          }
        }
        return min === Infinity ? 0 : min;
      }
    }
    
    // MIN function (cross-sheet): =MIN(Sheet2!A1:A10)
    if (formula.match(/^=MIN\(.*!.*:.*\)$/)) {
      const match = formula.match(/^=MIN\((.*?)!([A-Z]+)(\d+):([A-Z]+)(\d+)\)$/);
      if (match) {
        const [, sheetName, startCol, startRow, endCol, endRow] = match;
        const startColNum = colToNumber(startCol);
        const endColNum = colToNumber(endCol);
        const startRowNum = parseInt(startRow);
        const endRowNum = parseInt(endRow);
        
        console.log(`Cross-sheet MIN function: ${sheetName}!${startCol}${startRow}:${endCol}${endRow}`);
        
        let min = Infinity;
        for (let row = startRowNum; row <= endRowNum; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const value = Number(getCellValue(sheetName, row - 1, col - 1));
            if (!isNaN(value) && value < min) {
              min = value;
            }
          }
        }
        return min === Infinity ? 0 : min;
      }
    }
    
    // Currency conversion functions
    // =CONVERT(amount, from_currency, to_currency, exchange_rate)
    if (formula.match(/^=CONVERT\(.*,.*,.*,.*\)$/)) {
      const match = formula.match(/^=CONVERT\(\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*\)$/);
      if (match) {
        const [, amount, fromCurrency, toCurrency, exchangeRate] = match;
        
        let numAmount: number | undefined;
        if (amount.match(/^[A-Z]+\d+$/)) {
          const cellMatch = amount.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numAmount = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numAmount = Number(amount);
        }
        
        // Parse exchange rate (could be a cell reference or number)
        let numExchangeRate: number | undefined;
        if (exchangeRate.match(/^[A-Z]+\d+$/)) {
          // It's a cell reference
          const cellMatch = exchangeRate.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numExchangeRate = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numExchangeRate = Number(exchangeRate);
        }
        
        if (numAmount === undefined || numExchangeRate === undefined || isNaN(numAmount) || isNaN(numExchangeRate)) {
          console.log(' Invalid amount or exchange rate for CONVERT function');
          return '#VALUE!';
        }
        
        const result = numAmount * numExchangeRate;
        console.log(`💰 Currency conversion: ${numAmount} ${fromCurrency} to ${toCurrency} = ${result} (rate: ${numExchangeRate})`);
        return result;
      }
    }
    
    // =CONVERT_USD(amount, to_currency, exchange_rate) - Convert from USD
    if (formula.match(/^=CONVERT_USD\(.*,.*,.*\)$/)) {
      const match = formula.match(/^=CONVERT_USD\(\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*\)$/);
      if (match) {
        const [, amount, toCurrency, exchangeRate] = match;
        
        // Parse amount
        let numAmount: number | undefined;
        if (amount.match(/^[A-Z]+\d+$/)) {
          const cellMatch = amount.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numAmount = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numAmount = Number(amount);
        }
        
        // Parse exchange rate
        let numExchangeRate: number | undefined;
        if (exchangeRate.match(/^[A-Z]+\d+$/)) {
          const cellMatch = exchangeRate.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numExchangeRate = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numExchangeRate = Number(exchangeRate);
        }
        
        if (numAmount === undefined || numExchangeRate === undefined || isNaN(numAmount) || isNaN(numExchangeRate)) {
          return '#VALUE!';
        }
        
        const result = numAmount * numExchangeRate;
        console.log(`USD conversion: ${numAmount} USD to ${toCurrency} = ${result} (rate: ${numExchangeRate})`);
        return result;
      }
    }
    
    // =CONVERT_TO_USD(amount, from_currency, exchange_rate) - Convert to USD
    if (formula.match(/^=CONVERT_TO_USD\(.*,.*,.*\)$/)) {
      const match = formula.match(/^=CONVERT_TO_USD\(\s*(.+?)\s*,\s*(.+?)\s*,\s*(.+?)\s*\)$/);
      if (match) {
        const [, amount, fromCurrency, exchangeRate] = match;
        
        let numAmount: number | undefined;
        if (amount.match(/^[A-Z]+\d+$/)) {
          const cellMatch = amount.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numAmount = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numAmount = Number(amount);
        }
        
        // Parse exchange rate
        let numExchangeRate: number | undefined;
        if (exchangeRate.match(/^[A-Z]+\d+$/)) {
          const cellMatch = exchangeRate.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numExchangeRate = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numExchangeRate = Number(exchangeRate);
        }
        
        if (numAmount === undefined || numExchangeRate === undefined || isNaN(numAmount) || isNaN(numExchangeRate)) {
          return '#VALUE!';
        }
        
        const result = numAmount / numExchangeRate;
        console.log(`To USD conversion: ${numAmount} ${fromCurrency} to USD = ${result} (rate: ${numExchangeRate})`);
        return result;
      }
    }
    
    // Data scaling functions
    // =SCALE(number, scale_type) - Scale numbers to K, M, B format
    if (formula.match(/^=SCALE\(.*,.*\)$/)) {
      const match = formula.match(/^=SCALE\(\s*(.+?)\s*,\s*(.+?)\s*\)$/);
      if (match) {
        const [, number, scaleType] = match;
        console.log('SCALE function detected', number, scaleType);
        
        let numValue: number | undefined;
        if (number.match(/^[A-Z]+\d+$/)) {
          const cellMatch = number.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numValue = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numValue = Number(number);
        }
        
        if (numValue === undefined || isNaN(numValue)) {
          console.log(`Invalid number for SCALE function: ${number}`);
          return '#VALUE!';
        }
        
        let result: string;
        const scale = scaleType.trim().replace(/^["']|["']$/g, '').toLowerCase();
        
        switch (scale) {
          case 'k':
          case 'thousands':
            result = (numValue / 1000).toFixed(1) + 'K';
            break;
          case 'm':
          case 'millions':
            result = (numValue / 1000000).toFixed(1) + 'M';
            break;
          case 'b':
          case 'billions':
            result = (numValue / 1000000000).toFixed(1) + 'B';
            break;
          default:
            console.log(' Invalid scale type for SCALE function:', scale);
            return '#VALUE!';
        }
        
        console.log(`Scaled ${numValue} to ${result} (${scale})`);
        return result;
      }
    }
    
    // =FORMAT_NUMBER(number, format_type) - Format numbers with different styles
    if (formula.match(/^=FORMAT_NUMBER\(.*,.*\)$/)) {
      const match = formula.match(/^=FORMAT_NUMBER\(\s*(.+?)\s*,\s*(.+?)\s*\)$/);
      if (match) {
        const [, number, formatType] = match;
        
        // Parse number
        let numValue: number | undefined;
        if (number.match(/^[A-Z]+\d+$/)) {
          const cellMatch = number.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numValue = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numValue = Number(number);
        }
        
        if (numValue === undefined || isNaN(numValue)) {
          console.log(` Invalid number for FORMAT_NUMBER function: ${number}`);
          return '#VALUE!';
        }
        
        // Remove quotes from format type if present
        const format = formatType.trim().replace(/^["']|["']$/g, '').toLowerCase();
        let result: string;
        
        switch (format) {
          case 'currency':
          case 'usd':
            result = '$' + numValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            break;
          case 'inr':
          case 'rupees':
            result = '₹' + numValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            break;
          case 'percent':
          case 'percentage':
            result = (numValue * 100).toFixed(2) + '%';
            break;
          case 'decimal':
          case 'decimals':
            result = numValue.toFixed(2);
            break;
          case 'comma':
          case 'thousands':
            result = numValue.toLocaleString('en-US');
            break;
          case 'indian':
          case 'lakhs':
            if (numValue >= 100000) {
              result = (numValue / 100000).toFixed(2) + ' Lakhs';
            } else {
              result = numValue.toLocaleString('en-IN');
            }
            break;
          case 'crores':
            if (numValue >= 10000000) {
              result = (numValue / 10000000).toFixed(2) + ' Crores';
            } else {
              result = numValue.toLocaleString('en-IN');
            }
            break;
          default:
            console.log('Invalid format type for FORMAT_NUMBER function:', format);
            return '#VALUE!';
        }
        
        console.log(` Formatted ${numValue} to ${result} (${format})`);
        return result;
      }
    }
    
    // =AUTO_SCALE(number) - Automatically choose the best scale
    if (formula.match(/^=AUTO_SCALE\(.*\)$/)) {
      const match = formula.match(/^=AUTO_SCALE\(\s*(.+?)\s*\)$/);
      if (match) {
        const [, number] = match;
        
        // Parse number
        let numValue: number | undefined;
        if (number.match(/^[A-Z]+\d+$/)) {
          const cellMatch = number.match(/^([A-Z]+)(\d+)$/);
          if (cellMatch) {
            const [, col, row] = cellMatch;
            const cellValue = getCellValue(sheetName, parseInt(row) - 1, colToNumber(col) - 1);
            numValue = cellValue !== null ? Number(cellValue) : undefined;
          }
        } else {
          numValue = Number(number);
        }
        
        if (numValue === undefined || isNaN(numValue)) {
          console.log(` Invalid number for AUTO_SCALE function: ${number}`);
          return '#VALUE!';
        }
        
        let result: string;
        const absValue = Math.abs(numValue);
        
        if (absValue >= 1000000000000) {
          result = (numValue / 1000000000000).toFixed(1) + 'T';
        } else if (absValue >= 1000000000) {
          result = (numValue / 1000000000).toFixed(1) + 'B';
        } else if (absValue >= 1000000) {
          result = (numValue / 1000000).toFixed(1) + 'M';
        } else if (absValue >= 1000) {
          result = (numValue / 1000).toFixed(1) + 'K';
        } else {
          result = numValue.toString();
        }
        
        console.log(` Auto-scaled ${numValue} to ${result}`);
        return result;
      }
    }
    
    console.log(`Formula not supported: ${formula}`);
    const result = '#NAME?';
    
    // Cache the result
    if (currentCellKey) {
      formulaCache.set(cacheKey, result);
    }
    
    // Remove current cell from evaluation stack
    if (currentCellKey) {
      evaluationStack.delete(currentCellKey);
    }
    
    return result;
  } catch (error) {
    console.error('Formula evaluation error:', error);
    
    // Remove current cell from evaluation stack on error
    if (currentRow !== undefined && currentCol !== undefined) {
      const currentCellKey = createCellKey(sheetName, currentRow, currentCol);
      evaluationStack.delete(currentCellKey);
    }
    
    return '#ERROR';
  } finally {
    // Always remove current cell from evaluation stack when done
    if (currentRow !== undefined && currentCol !== undefined) {
      const currentCellKey = createCellKey(sheetName, currentRow, currentCol);
      evaluationStack.delete(currentCellKey);
    }
  }
};

export const getCellValue = (sheetName: string, row: number, col: number) => {
  console.log(' Getting cell value:', sheetsData, row, col);
  const sheet = sheetsData[sheetName];
  console.log(' Getting cell value:', sheet, row, col);
  
  // Check if sheet exists
  if (!sheet) {
    console.log(' Sheet not found:', sheet);
    // Only log if it's a valid sheet name (not just random numbers)
    if (sheetName && sheetName.length > 0 ) {
      console.log(' Sheet not found:', sheetName);
    }
    return null;
  }
  
  // Check bounds - return null silently for out-of-bounds cells
  if (row < 0 || col < 0 || row >= sheet.length) {
    console.log(' Row out of bounds:', row);
    return null;
  }
  
  // Check if the row exists and has enough columns
  if (!sheet[row] || col >= sheet[row].length) {
    return null;
  }
  
  const cell = sheet[row][col];
  
  // Handle Cell objects (if any)
  if (cell && typeof cell === 'object' && 'value' in cell) {
    return cell.value;
  }
  
  // Handle primitive values
  return cell;
};

export const setCellValue = (sheetName: string, row: number, col: number, value: any): { success: boolean; updatedCells: Array<{sheetName: string, row: number, col: number, value: any}> } => {
  const sheet = sheetsData[sheetName];
  const formulaSheet = formulaData[sheetName];
  if (!sheet) return { success: false, updatedCells: [] };
  
  try {
    // Ensure the sheet has enough rows and columns
    while (sheet.length <= row) {
      sheet.push([]);
    }
    while (sheet[row].length <= col) {
      sheet[row].push('');
    }
    
    // Ensure formula sheet has enough rows and columns
    while (formulaSheet.length <= row) {
      formulaSheet.push([]);
    }
    while (formulaSheet[row].length <= col) {
      formulaSheet[row].push(null);
    }
    
    // If it's a formula, store the formula and evaluate it
    if (typeof value === 'string' && value.startsWith('=')) {
      console.log(` Setting formula in ${sheetName} at ${row},${col}: ${value}`);
      formulaSheet[row][col] = value;
      const result = evaluateFormula(value, sheetName, row, col);
      sheet[row][col] = result;
      clearFormulaCache();
      
      return { success: true, updatedCells: [] };
    } else {
      sheet[row][col] = value;
      formulaSheet[row][col] = null;
      
      const changedCellKey = createCellKey(sheetName, row, col);
      const updatedCells = updateDependentCells(changedCellKey);
      
      return { success: true, updatedCells };
    }
    
    return { success: true, updatedCells: [] };
  } catch (error) {
    console.error('Error setting cell value:', error);
    return { success: false, updatedCells: [] };
  }
};

export const getCellFormula = (sheetName: string, row: number, col: number) => {
  const formulaSheet = formulaData[sheetName];
  if (!formulaSheet || row < 0 || col < 0 || row >= formulaSheet.length || col >= formulaSheet[row]?.length) {
    return null;
  }
  
  return formulaSheet[row][col];
};

export const getCellError = (sheetName: string, row: number, col: number) => {
  const value = getCellValue(sheetName, row, col);
  if (value === '#ERROR' || value === '#NAME?') {
    return value;
  }
  return null;
};

export const addSheet = (sheetName: string, data: any[][] = []) => {
  sheetsData[sheetName] = data;
  return true;
};

export const removeSheet = (sheetName: string) => {
  delete sheetsData[sheetName];
  return true;
};

export const getInstance = () => null;

export const clearFormulaCache = () => {
  formulaCache.clear();
  evaluationStack.clear();
  console.log('Formula cache cleared');
};

export const recalculateFormulas = (sheetName: string) => {
  const formulaSheet = formulaData[sheetName];
  const sheet = sheetsData[sheetName];
  
  if (!formulaSheet || !sheet) return;
  
  console.log(`Recalculating formulas in ${sheetName}`);
  
  clearFormulaCache();
  
  let formulaCount = 0;
  for (let row = 0; row < formulaSheet.length; row++) {
    for (let col = 0; col < formulaSheet[row]?.length; col++) {
      const formula = formulaSheet[row][col];
      if (formula && typeof formula === 'string' && formula.startsWith('=')) {
        try {
          const result = evaluateFormula(formula, sheetName, row, col);
          sheet[row][col] = result;
          formulaCount++;
        } catch (error) {
          console.error(`Error recalculating formula at ${row},${col}:`, error);
          sheet[row][col] = '#ERROR';
        }
      }
    }
  }
  
  console.log(`${formulaCount} formulas recalculated in ${sheetName}`);
};

export const getSheetNames = () => {
  return Object.keys(sheetsData);
};

// Helper function to check if a formula is valid
export const validateFormula = (formula: string, sheetName: string) => {
  return formula.startsWith('=');
};
