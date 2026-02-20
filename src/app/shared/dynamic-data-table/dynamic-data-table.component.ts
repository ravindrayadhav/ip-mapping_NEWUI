import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTooltip } from "@angular/material/tooltip";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
}

interface TableAction {
  type: string;
  label?: string;
  icon?: string;
}


@Component({
  selector: 'app-dynamic-data-table',
  standalone: true,
  imports: [CommonModule, MatTooltip],
  templateUrl: './dynamic-data-table.component.html',
  styleUrls: ['./dynamic-data-table.component.scss']
})
export class DynamicDataTableComponent implements OnChanges {
showExportDropdown = false;
  /* ================= INPUTS ================= */
  @Input() columns: { key: string; header: string }[] = [];
  @Input() data: any[] = [];
  @Input() actions: { type: 'edit' | 'delete' | 'View'; label?: string }[] = [];
  showDownloadDropdown = false;
  /* ================= OUTPUT ================= */
  @Output() actionClick = new EventEmitter<{ action: string; row: any }>();
  /* ================= STATE ================= */
  filteredData: any[] = [];
  pagedData: any[] = [];

  pageSize = 5;
  currentPage = 1;
  totalPages = 0;

  sortColumn: string | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  showColumnDropdown = false;
  visibleColumns: Record<string, boolean> = {};
  selectedRows = new Set<any>();
pageWindowSize = 5;        // how many pages to show
currentPageGroup = 0; 
  searchText = '';
  selectedDownloadType: string | null = null;
  selectedExportOption: 'Export' | 'Export All' | null = null;
  /* ================= LIFECYCLE ================= */
  ngOnChanges(changes: SimpleChanges) {
    if (changes['data'] || changes['columns']) {
      this.filteredData = [...this.data];
      this.currentPage = 1;

      this.columns.forEach(col => {
        if (!(col.key in this.visibleColumns)) {
          this.visibleColumns[col.key] = true;
        }
      });

      this.updatePagination();
    }
  }

  /* ================= FILTER ================= */
  applyFilter(value: string) {
    this.searchText = value.toLowerCase();

    this.filteredData = this.data.filter(row =>
      this.columns.some(col =>
        this.visibleColumns[col.key] &&
        String(row[col.key] ?? '')
          .toLowerCase()
          .includes(this.searchText)
      )
    );

    this.currentPage = 1;
    this.updatePagination();
  }

  /* ================= SORT ================= */
  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredData.sort((a, b) => {
      const A = a[column] ?? '';
      const B = b[column] ?? '';

      if (A === B) return 0;

      return this.sortDirection === 'asc'
        ? A > B ? 1 : -1
        : A < B ? 1 : -1;
    });

    this.updatePagination();
  }

  toggleExportDropdown() {
  this.showExportDropdown = !this.showExportDropdown;
  this.showDownloadDropdown = false;

}

  toggleDownloadDropdown() {
  this.showDownloadDropdown = !this.showDownloadDropdown;
}

  /* ================= PAGINATION ================= */
  updatePagination() {
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    const start = (this.currentPage - 1) * this.pageSize;
    this.pagedData = this.filteredData.slice(start, start + this.pageSize);
  }

  changePage(page: number) {
  if (page < 1 || page > this.totalPages) return;

  this.currentPage = page;

  this.currentPageGroup = Math.floor(
    (page - 1) / this.pageWindowSize
  );

  this.updatePagination();
}


  changePageSize(size: number) {
    this.pageSize = +size;
    this.currentPage = 1;
    this.updatePagination();
  }

  /* ================= COLUMN VISIBILITY ================= */
  toggleColumn(key: string) {
    this.visibleColumns[key] = !this.visibleColumns[key];
  }

  /* ================= ROW SELECT ================= */
  toggleRow(row: any) {
    this.selectedRows.has(row)
      ? this.selectedRows.delete(row)
      : this.selectedRows.add(row);
  }

  /* ================= EXPORT HELPERS ================= */
  private getExportData() {
    return this.filteredData.map(row => {
      const obj: any = {};
      this.columns.forEach(col => {
        if (this.visibleColumns[col.key]) {
          obj[col.header] = row[col.key] ?? '';
        }
      });
      return obj;
    });
  }

  // downloadCSV() {
  //   const exportData = this.getExportData();
  //   if (!exportData.length) return;

  //   const headers = Object.keys(exportData[0]).join(',');
  //   const rows = exportData.map(r =>
  //     Object.values(r).map(v => `"${v}"`).join(',')
  //   );

  //   this.downloadBlob(
  //     new Blob([headers + '\n' + rows.join('\n')]),
  //     'table-data.csv'
  //   );
  // }

  downloadJSON() {
    this.downloadBlob(
      new Blob([JSON.stringify(this.getExportData(), null, 2)]),
      'table-data.json'
    );
  }

  downloadXML() {
    let xml = `<items>`;
    this.getExportData().forEach(row => {
      xml += `<item>`;
      Object.keys(row).forEach(key => {
        xml += `<${key}>${row[key]}</${key}>`;
      });
      xml += `</item>`;
    });
    xml += `</items>`;

    this.downloadBlob(new Blob([xml]), 'table-data.xml');
  }

  downloadHTML() {
    const html = document.querySelector('.table-wrapper')?.innerHTML || '';
    this.downloadBlob(new Blob([html]), 'table.html');
  }

  downloadBlob(blob: Blob, fileName: string) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ================= PRINT ================= */
  printTable() {
    const content = document.querySelector('.table-wrapper')?.innerHTML;
    const win = window.open('', '', 'width=900,height=700');
    if (!win) return;

    win.document.write(content || '');
    win.document.close();
    win.print();
  }

  /* ================= ACTION ================= */
  onAction(action: string, row: any) {
    this.actionClick.emit({ action, row });
  }

  exportSelected() {
  const rows = Array.from(this.selectedRows);
  if (!rows.length) return;

  const data = rows.map(row => {
    const obj: any = {};
    this.columns.forEach(col => {
      if (this.visibleColumns[col.key]) {
        obj[col.header] = row[col.key];
      }
    });
    return obj;
  });

  const headers = Object.keys(data[0]).join(',');
  const rowsCsv = data.map(r =>
    Object.values(r).map(v => `"${v}"`).join(',')
  );

  this.downloadBlob(
    new Blob([headers + '\n' + rowsCsv.join('\n')]),
    'selected-data.csv'
  );
}
get startEntry(): number {
  if (!this.filteredData.length) return 0;
  return (this.currentPage - 1) * this.pageSize + 1;
}

get endEntry(): number {
  return Math.min(
    this.currentPage * this.pageSize,
    this.filteredData.length
  );
}

toggleColumnDropdown() {
  this.showColumnDropdown = !this.showColumnDropdown;
}

 onDownloadClick(type: string) {
  this.selectedDownloadType = type;
}

onExportChoice(option: 'Export' | 'Export All') {
  this.selectedExportOption = option;
}

onFinalDownload() {
  if (!this.selectedDownloadType || !this.selectedExportOption) return;

  // Decide what to download
  const isAll = this.selectedExportOption === 'Export All';
  const rows = isAll ? this.filteredData : Array.from(this.selectedRows);

  if (!rows.length) {
    alert('No data to download');
    return;
  }

  const exportData = rows.map(row => {
    const obj: any = {};
    this.columns.forEach(col => {
      if (this.visibleColumns[col.key]) obj[col.header] = row[col.key] ?? '';
    });
    return obj;
  });

  const type = this.selectedDownloadType.toLowerCase();
  switch (type) {
    case 'excel':
      this.downloadCSV(exportData, 'table-data.csv');
      break;
    case 'pdf':
      this.downloadPDF(exportData);
      break;
    case 'json':
      this.downloadBlob(new Blob([JSON.stringify(exportData, null, 2)]), 'table-data.json');
      break;
    case 'xml':
      let xml = `<items>`;
      exportData.forEach(r => {
        xml += `<item>`;
        Object.keys(r).forEach(k => xml += `<${k}>${r[k]}</${k}>`);
        xml += `</item>`;
      });
      xml += `</items>`;
      this.downloadBlob(new Blob([xml]), 'table-data.xml');
      break;
    case 'html':
      const html = document.querySelector('.table-wrapper')?.innerHTML || '';
      this.downloadBlob(new Blob([html]), 'table.html');
      break;
  }
}

onEmailClick() {
  alert('Email functionality triggered');
}

downloadCSV(data: any[], fileName: string) {
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(r => Object.values(r).map(v => `"${v}"`).join(','));
  this.downloadBlob(new Blob([headers + '\n' + rows.join('\n')]), fileName);
}

downloadPDF(data: any[]) {
  if (!data || !data.length) return;

  const doc = new jsPDF();

  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => row[h]));

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 20,
    headStyles: { fillColor: [0, 0, 102], textColor: 255 },
    styles: { fontSize: 8 }
  });

  doc.text('Table Export', 14, 15);
  doc.save('table-data.pdf');
}




get visiblePages(): number[] {
  const start =
    this.currentPageGroup * this.pageWindowSize + 1;

  const end = Math.min(
    start + this.pageWindowSize - 1,
    this.totalPages
  );

  return Array.from(
    { length: end - start + 1 },
    (_, i) => start + i
  );
}

goToNextGroup() {
  if ((this.currentPageGroup + 1) * this.pageWindowSize < this.totalPages) {
    this.currentPageGroup++;
    this.changePage(this.currentPageGroup * this.pageWindowSize + 1);
  }
}

goToPrevGroup() {
  if (this.currentPageGroup > 0) {
    this.currentPageGroup--;
    this.changePage(this.currentPageGroup * this.pageWindowSize + 1);
  }
}

get hasActions(): boolean {
  return Array.isArray(this.actions) && this.actions.length > 0;
}

}
