"use client"
import Spreadsheet from '@/app/components/Spreadsheet/Spreadsheet';
import Toolbar from '@/app/components/Spreadsheet/Toolbar';

export default function Home() {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-xl font-semibold text-gray-800">Financial Spreadsheet</h1>
      </div>
      
      {/* Toolbar - Fixed position */}
      <div 
        className="bg-white border-b border-gray-200"
        style={{ 
          position: 'relative', 
          zIndex: 10000,
          pointerEvents: 'auto'
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <Toolbar />
      </div>

      {/* Main Content - Spreadsheet */}
      <div className="flex-1 overflow-hidden">
        <Spreadsheet />
      </div>
    </div>
  );
}