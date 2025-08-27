import { useSpreadsheetStore } from '@/app/hooks/useSpreadsheetStore';
import { useState } from 'react';

export default function SheetTabs() {
  const { sheets, activeSheetId, setActiveSheet, addSheet, deleteSheet } = useSpreadsheetStore();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [newSheetName, setNewSheetName] = useState('');

  const handleAddSheet = () => {
    if (newSheetName.trim()) {
      addSheet(newSheetName.trim());
      setNewSheetName('');
      setShowAddSheet(false);
    }
  };

  const handleDeleteSheet = (sheetId: string) => {
    if (sheets.length > 1) {
      deleteSheet(sheetId);
    } else {
      alert('Cannot delete the last sheet');
    }
  };

  return (
    <div className="flex border-b bg-white">
      <div className="flex flex-1">
        {sheets.map((sheet) => (
          <div key={sheet.id} className="flex items-center">
            <button
              className={`px-4 py-2 border-r border-gray-200 hover:bg-gray-50 transition-colors ${
                activeSheetId === sheet.id 
                  ? 'bg-blue-50 border-b-2 border-blue-500 text-blue-700' 
                  : 'text-gray-700'
              }`}
              onClick={() => setActiveSheet(sheet.id)}
            >
              {sheet.name}
            </button>
            {sheets.length > 1 && (
              <button
                className="px-2 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                onClick={() => handleDeleteSheet(sheet.id)}
                title="Delete sheet"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      
      {/* Add Sheet Button */}
      <div className="flex items-center border-l border-gray-200">
        {showAddSheet ? (
          <div className="flex items-center px-2">
            <input
              type="text"
              value={newSheetName}
              onChange={(e) => setNewSheetName(e.target.value)}
              placeholder="Sheet name"
              className="px-2 py-1 border rounded text-sm w-32"
              onKeyPress={(e) => e.key === 'Enter' && handleAddSheet()}
              autoFocus
            />
            <button
              onClick={handleAddSheet}
              className="px-2 py-1 ml-1 text-green-600 hover:bg-green-50 rounded"
              title="Add sheet"
            >
              ✓
            </button>
            <button
              onClick={() => {
                setShowAddSheet(false);
                setNewSheetName('');
              }}
              className="px-2 py-1 ml-1 text-gray-400 hover:bg-gray-50 rounded"
              title="Cancel"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddSheet(true)}
            className="px-3 py-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="Add new sheet"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}
