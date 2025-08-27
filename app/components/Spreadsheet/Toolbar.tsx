"use client";

import React, { useState, useEffect } from 'react';
import { getCurrentHot, getSelectedCell } from './hotInstance';
import { getCellFormula, getCellValue } from '../../lib/hyperformula';
import './Toolbar.css';

export default function Toolbar() {
  const [formulaValue, setFormulaValue] = useState('');
  const [selectedCell, setSelectedCell] = useState<{row: number, col: number} | null>(null);
  const [showNumberDropdown, setShowNumberDropdown] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.number-dropdown-container')) {
        setShowNumberDropdown(false);
      }
    };

    if (showNumberDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNumberDropdown]);

  // Simple function to get HotTable instance
  const getHot = () => {
    try {
      return getCurrentHot();
    } catch (error) {
      console.error('Error getting HotTable:', error);
      return null;
    }
  };

  // Simple function to get selected range
  const getSelected = () => {
    const hot = getHot();
    if (!hot) return null;
    
    try {
      const selected = hot.getSelected();
      return selected && selected.length > 0 ? selected[0] : null;
    } catch (error) {
      console.error('Error getting selection:', error);
      return null;
    }
  };

  // Simple formatting function
  const applyFormat = (format: string) => {

    const hot = getHot();
    if (!hot) {
      alert('Spreadsheet not ready. Please wait a moment.');
      return;
    }

    const selected = getSelected();
    if (!selected) {
      alert('Please select a cell or range first.');
      return;
    }

    const [startRow, startCol, endRow, endCol] = selected;
    
    try {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          switch (format) {
            case 'bold':
              const currentClass = hot.getCellMeta(r, c).className || '';
              const classes = new Set(currentClass.split(' ').filter(Boolean));
              if (classes.has('htBold')) {
                classes.delete('htBold');
              } else {
                classes.add('htBold');
              }
              hot.setCellMeta(r, c, 'className', Array.from(classes).join(' '));
              break;
            case 'italic':
              const currentClass2 = hot.getCellMeta(r, c).className || '';
              const classes2 = new Set(currentClass2.split(' ').filter(Boolean));
              if (classes2.has('htItalic')) {
                classes2.delete('htItalic');
              } else {
                classes2.add('htItalic');
              }
              hot.setCellMeta(r, c, 'className', Array.from(classes2).join(' '));
              break;
            case 'underline':
              const currentClass3 = hot.getCellMeta(r, c).className || '';
              const classes3 = new Set(currentClass3.split(' ').filter(Boolean));
              if (classes3.has('htUnderline')) {
                classes3.delete('htUnderline');
              } else {
                classes3.add('htUnderline');
              }
              hot.setCellMeta(r, c, 'className', Array.from(classes3).join(' '));
              break;
            case 'left':
              hot.setCellMeta(r, c, 'className', 'htLeft');
              break;
            case 'center':
              hot.setCellMeta(r, c, 'className', 'htCenter');
              break;
            case 'right':
              hot.setCellMeta(r, c, 'className', 'htRight');
              break;
            case 'text':
              hot.setCellMeta(r, c, 'type', 'text');
              break;
            case 'number':
              hot.setCellMeta(r, c, 'type', 'numeric');
              hot.setCellMeta(r, c, 'numericFormat', { pattern: '0,0.00' });
              break;
            case 'percent':
              hot.setCellMeta(r, c, 'type', 'numeric');
              hot.setCellMeta(r, c, 'numericFormat', { pattern: '0.00%' });
              break;
            case 'currency':
              hot.setCellMeta(r, c, 'type', 'numeric');
              hot.setCellMeta(r, c, 'numericFormat', { pattern: '$0,0.00' });
              break;
            case 'clear':
              hot.setCellMeta(r, c, 'type', undefined);
              hot.setCellMeta(r, c, 'numericFormat', undefined);
              hot.setCellMeta(r, c, 'className', '');
              break;
          }
        }
      }
      hot.render();
    } catch (error) {
      console.error('Error applying format:', error);
      alert('Error applying format. Please try again.');
    }
  };

  // Simple color functions
  const setTextColor = (color: string) => {
    if (!color) return;
    
    const hot = getHot();
    if (!hot) return;
    
    const selected = getSelected();
    if (!selected) return;
    
    const [startRow, startCol, endRow, endCol] = selected;
    
    try {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const currentClass = hot.getCellMeta(r, c).className || '';
          const classes = new Set(currentClass.split(' ').filter(Boolean));
          
          // Remove existing text colors
          Array.from(classes).forEach(cls => {
            if (typeof cls === 'string' && cls.startsWith('htTxt-')) {
              classes.delete(cls);
            }
          });
          
          classes.add(color);
          hot.setCellMeta(r, c, 'className', Array.from(classes).join(' '));
        }
      }
      hot.render();
    } catch (error) {
      console.error('Error setting text color:', error);
    }
  };

  const setBgColor = (color: string) => {
    if (!color) return;
    
    const hot = getHot();
    if (!hot) return;
    
    const selected = getSelected();
    if (!selected) return;
    
    const [startRow, startCol, endRow, endCol] = selected;
    
    try {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const currentClass = hot.getCellMeta(r, c).className || '';
          const classes = new Set(currentClass.split(' ').filter(Boolean));
          
          // Remove existing bg colors
          Array.from(classes).forEach(cls => {
            if (typeof cls === 'string' && cls.startsWith('htBg-')) {
              classes.delete(cls);
            }
          });
          
          classes.add(color);
          hot.setCellMeta(r, c, 'className', Array.from(classes).join(' '));
        }
      }
      hot.render();
    } catch (error) {
      console.error('Error setting background color:', error);
    }
  };

  // Simple merge functions
  const mergeCells = () => {
    const hot = getHot();
    if (!hot) return;
    
    const selected = getSelected();
    if (!selected) return;
    
    const [startRow, startCol, endRow, endCol] = selected;
    if (startRow === endRow && startCol === endCol) return;
    
    try {
      const plugin = hot.getPlugin('mergeCells');
      if (plugin && typeof plugin.merge === 'function') {
        plugin.merge(startRow, startCol, endRow, endCol);
        hot.render();
      }
    } catch (error) {
      console.error('Error merging cells:', error);
    }
  };

  const unmergeCells = () => {
    const hot = getHot();
    if (!hot) return;
    
    const selected = getSelected();
    if (!selected) return;
    
    const [startRow, startCol] = selected;
    
    try {
      const plugin = hot.getPlugin('mergeCells');
      if (plugin && typeof plugin.unmerge === 'function') {
        const mergedRange = plugin.mergedCellsCollection?.get(startRow, startCol);
        if (mergedRange) {
          plugin.unmerge(mergedRange.row, mergedRange.col, 
                        mergedRange.row + mergedRange.rowspan - 1, 
                        mergedRange.col + mergedRange.colspan - 1);
          hot.render();
        }
      }
    } catch (error) {
      console.error('Error unmerging cells:', error);
    }
  };



  // Apply scaling formula to selected cells
  const applyScalingFormula = (scalingType: string) => {
    const hot = getHot();
    if (!hot) {
      alert('Spreadsheet not ready. Please wait a moment.');
      return;
    }

    const selected = getSelected();
    if (!selected) {
      alert('Please select a cell or range first.');
      return;
    }

    const [startRow, startCol, endRow, endCol] = selected;
    
    try {
      let processedCount = 0;
      
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const cellValue = hot.getDataAtCell(r, c);
          
          // Check if cell has a numeric value
          if (cellValue !== null && cellValue !== undefined && cellValue !== '' && !isNaN(Number(cellValue))) {
            const numValue = Number(cellValue);
            
            // Only apply to cells with actual numbers
            if (numValue !== 0 || cellValue === '0') {
              let formula = '';
              const cellRef = `${String.fromCharCode(65 + c)}${r + 1}`;
              
              switch (scalingType) {
                case 'thousands':
                  formula = `=SCALE(${cellRef}, "k")`;
                  break;
                case 'millions':
                  formula = `=SCALE(${cellRef}, "m")`;
                  break;
                case 'billions':
                  formula = `=SCALE(${cellRef}, "b")`;
                  break;
                case 'auto':
                  formula = `=AUTO_SCALE(${cellRef})`;
                  break;
                case 'currency':
                  formula = `=FORMAT_NUMBER(${cellRef}, "currency")`;
                  break;
                case 'inr':
                  formula = `=FORMAT_NUMBER(${cellRef}, "inr")`;
                  break;
                case 'percent':
                  formula = `=FORMAT_NUMBER(${cellRef}, "percent")`;
                  break;
                case 'lakhs':
                  formula = `=FORMAT_NUMBER(${cellRef}, "lakhs")`;
                  break;
                case 'crores':
                  formula = `=FORMAT_NUMBER(${cellRef}, "crores")`;
                  break;
                default:
                  continue;
              }
              
              hot.setDataAtCell(r, c, formula);
              processedCount++;
            }
          }
        }
      }
      
      if (processedCount === 0) {
        alert('No numeric values found in selected cells. Please select cells with numbers.');
      }
      
      hot.render();
      setShowNumberDropdown(false);
    } catch (error) {
      console.error('Error applying scaling formula:', error);
      alert('Error applying scaling formula. Please try again.');
    }
  };

  // Simple formula submission
  const handleFormulaSubmit = () => {
    const hot = getHot();
    if (!hot) return;
    
    const cell = getSelectedCell();
    if (!cell) return;
    
    try {
      hot.setDataAtCell(cell.row, cell.col, formulaValue);
      setFormulaValue('');
    } catch (error) {
      console.error('Error setting formula:', error);
    }
  };

  // Monitor selection
  useEffect(() => {
    const interval = setInterval(() => {
      const cell = getSelectedCell();
      if (cell) {
        setSelectedCell(cell);
        const hot = getHot();
        if (hot) {
          try {
            const cellValue = hot.getDataAtCell(cell.row, cell.col);
            const formula = getCellFormula('Sheet 1', cell.row, cell.col);
            setFormulaValue(formula || cellValue || '');
          } catch (error) {
            console.error('Error getting cell value:', error);
          }
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      const dropdown = target.closest('.number-dropdown');
      const button = target.closest('button[onClick*="setShowNumberDropdown"]');
      
      if (!dropdown && !button) {
        setShowNumberDropdown(false);
      }
    };

    if (showNumberDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNumberDropdown]);

  return (
    <div className="toolbar-container">
      <div className="max-w-7xl mx-auto px-4 py-3">
        {/* Formula Bar */}
        <div className="formula-bar">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-700 min-w-[20px]">fx</span>
            <input
              type="text"
              value={formulaValue}
              onChange={(e) => setFormulaValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFormulaSubmit()}
              className="formula-input"
              placeholder="Enter formula or value..."
            />
            <span className="text-xs text-gray-500 min-w-[120px]">
              {selectedCell ? `${String.fromCharCode(65 + selectedCell.col)}${selectedCell.row + 1}` : 'No selection'}
            </span>
            <button 
              onClick={handleFormulaSubmit}
              className="toolbar-button"
            >
              Enter
            </button>
          </div>
        </div>

        {/* Formatting Tools */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Number Formats */}
          <div className="format-group">
            <button onClick={() => applyFormat('text')} className="toolbar-button">Text</button>
            <div className="relative number-dropdown-container">
              <button 
                onClick={() => setShowNumberDropdown(!showNumberDropdown)} 
                className="toolbar-button number-dropdown-button"
              >
                Number ▼
              </button>
              {showNumberDropdown && (
                <div className="number-dropdown">
                  <div className="dropdown-section">
                    <div className="dropdown-section-title">Basic Formats</div>
                    <button 
                      onClick={() => { applyFormat('number'); setShowNumberDropdown(false); }}
                      className="dropdown-option"
                    >
                      Number <span className="example">(1,234.56)</span>
                    </button>
                    <button 
                      onClick={() => { applyFormat('percent'); setShowNumberDropdown(false); }}
                      className="dropdown-option"
                    >
                      Percentage <span className="example">(12.50%)</span>
                    </button>
                    <button 
                      onClick={() => { applyFormat('currency'); setShowNumberDropdown(false); }}
                      className="dropdown-option"
                    >
                      Currency <span className="example">($1,234.56)</span>
                    </button>
                  </div>
                  
                  <div className="dropdown-section">
                    <div className="dropdown-section-title">Scaling</div>
                    <button 
                      onClick={() => applyScalingFormula('thousands')}
                      className="dropdown-option"
                    >
                      Thousands <span className="example">(1.5K)</span>
                    </button>
                    <button 
                      onClick={() => applyScalingFormula('millions')}
                      className="dropdown-option"
                    >
                      Millions <span className="example">(1.5M)</span>
                    </button>
                    <button 
                      onClick={() => applyScalingFormula('billions')}
                      className="dropdown-option"
                    >
                      Billions <span className="example">(1.5B)</span>
                    </button>
                    <button 
                      onClick={() => applyScalingFormula('auto')}
                      className="dropdown-option"
                    >
                      Auto Scale <span className="example">(Auto)</span>
                    </button>
                  </div>
                  
                  <div className="dropdown-section">
                    <div className="dropdown-section-title">Currency Formats</div>
                    <button 
                      onClick={() => applyScalingFormula('currency')}
                      className="dropdown-option"
                    >
                      USD <span className="example">($1,234.56)</span>
                    </button>
                    <button 
                      onClick={() => applyScalingFormula('inr')}
                      className="dropdown-option"
                    >
                      INR <span className="example">(₹1,23,456.78)</span>
                    </button>
                  </div>
                  
                  <div className="dropdown-section">
                    <div className="dropdown-section-title">Indian System</div>
                    <button 
                      onClick={() => applyScalingFormula('lakhs')}
                      className="dropdown-option"
                    >
                      Lakhs <span className="example">(1.50 Lakhs)</span>
                    </button>
                    <button 
                      onClick={() => applyScalingFormula('crores')}
                      className="dropdown-option"
                    >
                      Crores <span className="example">(1.50 Crores)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button onClick={() => applyFormat('percent')} className="toolbar-button">%</button>
            <button onClick={() => applyFormat('currency')} className="toolbar-button">$</button>
          </div>

          {/* Text Styling */}
          <div className="format-group">
            <button onClick={() => applyFormat('bold')} className="toolbar-button font-bold">B</button>
            <button onClick={() => applyFormat('italic')} className="toolbar-button italic">I</button>
            <button onClick={() => applyFormat('underline')} className="toolbar-button underline">U</button>
          </div>

          {/* Alignment */}
          <div className="format-group">
            <button onClick={() => applyFormat('left')} className="toolbar-button">Left</button>
            <button onClick={() => applyFormat('center')} className="toolbar-button">Center</button>
            <button onClick={() => applyFormat('right')} className="toolbar-button">Right</button>
          </div>

          {/* Colors */}
          <div className="format-group">
            <select 
              onChange={(e) => setTextColor(e.target.value)}
              className="toolbar-select"
            >
              <option value="">Text Color</option>
              <option value="htTxt-black">Black</option>
              <option value="htTxt-red">Red</option>
              <option value="htTxt-green">Green</option>
              <option value="htTxt-blue">Blue</option>
              <option value="htTxt-orange">Orange</option>
            </select>
            
            <select 
              onChange={(e) => setBgColor(e.target.value)}
              className="toolbar-select"
            >
              <option value="">Fill Color</option>
              <option value="htBg-yellow">Yellow</option>
              <option value="htBg-lightgreen">Light Green</option>
              <option value="htBg-lightblue">Light Blue</option>
              <option value="htBg-lightgray">Light Gray</option>
            </select>
          </div>

          {/* Actions */}
          <div className="format-group">
            <button onClick={() => applyFormat('clear')} className="toolbar-button">Clear</button>
            <button onClick={mergeCells} className="toolbar-button">Merge</button>
            <button onClick={unmergeCells} className="toolbar-button">Unmerge</button>
          </div>
        </div>
      </div>
    </div>
  );
}
