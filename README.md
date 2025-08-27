# Financial Spreadsheet Application

A web-based spreadsheet application designed for financial data analysis and visualization. Built with Next.js, TypeScript, and Handsontable, this application provides a powerful interface for analyzing financial statements and managing financial data with advanced formula capabilities. **Features a completely custom-built formula parser with specialized financial functions built from scratch**.

## 🎯 Features

### Core Functionality
- **Multi-Sheet Support**: Navigate between different financial statements with tabbed interface
- **Custom Formula Engine**: Completely custom-built formula parser for complex calculations
- **Advanced Cell Formatting**: Support for currency, percentage, number, and text formats
- **Cross-Sheet References**: Formulas can reference cells across different sheets
- **Keyboard Navigation**: Full keyboard support for efficient data entry
- **Google Sheets-style Column Headers**: A, B, C... Z, AA, AB, AC... column numbering
- **Full Row/Column Selection**: Click on row/column headers to select entire rows/columns

### Custom Formula Parser & Financial Functions
Our application includes a **completely custom-built formula parser** written from scratch that provides specialized financial functions for advanced data analysis and formatting. This parser handles all formula evaluation, dependency tracking, and custom function implementation without relying on external formula engines.

#### **Available Custom Functions:**

**1. SCALE Function** - Automatically scale numbers to thousands (K), millions (M), billions (B)
- `=SCALE(A1, "k")` - Scale to thousands (1,500 → 1.5K)
- `=SCALE(A1, "m")` - Scale to millions (1,500,000 → 1.5M)
- `=SCALE(A1, "b")` - Scale to billions (1,500,000,000 → 1.5B)

**2. FORMAT_NUMBER Function** - Advanced number formatting with multiple currency and regional formats
- `=FORMAT_NUMBER(A1, "currency")` - USD formatting ($1,234.56)
- `=FORMAT_NUMBER(A1, "inr")` - Indian Rupee formatting (₹1,23,456.78)
- `=FORMAT_NUMBER(A1, "percent")` - Percentage formatting (12.34%)
- `=FORMAT_NUMBER(A1, "lakhs")` - Indian Lakhs (1.50 Lakhs)
- `=FORMAT_NUMBER(A1, "crores")` - Indian Crores (1.50 Crores)

**3. AUTO_SCALE Function** - Intelligent automatic scaling based on value magnitude
- Automatically detects the best scale (K, M, B) for any number
- `=AUTO_SCALE(A1)` - Automatically scales 1500000 to 1.5M

#### **Custom Formula Parser Features:**
- **Complete Custom Implementation**: Built from scratch without external dependencies
- **Dependency Tracking**: Intelligent tracking of cell dependencies for automatic recalculation
- **Cross-Sheet References**: Full support for referencing cells across different sheets
- **Real-time Evaluation**: Instant formula calculation and updates
- **Error Handling**: Comprehensive error detection and user-friendly error messages
- **Formula Caching**: Performance optimization with intelligent caching
- **Type Safety**: Built-in validation for function parameters
- **Circular Reference Detection**: Prevents infinite loops in formula calculations



### Advanced Features
- **Rich Text Formatting**: Bold, italic, underline, and text alignment
- **Cell Styling**: Text colors (Black, Red, Green, Blue, Orange)
- **Background Colors**: Fill colors (Yellow, Light Green, Light Blue, Light Gray)
- **Cell Merging**: Merge and unmerge cells for better data presentation
- **Dynamic Sheet Management**: Add and delete sheets as needed
- **Formula Bar**: Real-time formula editing and display
- **Clean Interface**: Professional spreadsheet interface similar to Google Sheets

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finrep_spreadsheet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)



```

### Building for Production

```bash
npm run build
npm start
```

## 🛠️ Tech Stack

- **Frontend Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **State Management**: Zustand
- **Spreadsheet Engine**: Handsontable
- **Custom Formula Parser**: Completely custom-built from scratch with specialized financial functions
- **Styling**: Tailwind CSS
- **Package Manager**: npm

## Data Structure

### Cell Interface
```typescript
interface Cell {
  value?: string | number | null;
  computed?: string | number | null;
  formula?: string;
  style?: CellStyle;
  format?: NumberFormat;
  comment?: string;
  metadata?: Record<string, any>;
  merge?: MergeInfo;
}
```

### Sheet Interface
```typescript
interface Sheet {
  id: string;
  name: string;
  data: Cell[][];
}
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.



## 🚀 Future Enhancements

- [x] Custom financial functions (SCALE, FORMAT_NUMBER)
- [x] Google Sheets-style column headers
- [x] Full row/column selection
- [x] Advanced cell formatting and styling
- [x] Cell merging functionality
- [ ] Data import/export functionality
- [ ] Advanced conditional formatting
- [ ] Additional custom financial functions
- [ ] Data validation rules
- [ ] Undo/redo functionality
- [ ] Mobile responsiveness improvements
- [ ] Performance optimizations for large datasets
- [ ] Side panel for cell details
- [ ] Enhanced tabbed navigation
