import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EmailComponent } from '../../email/email.component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TracerService } from '../../../../core/services/tracer.service';

@Component({
  selector: 'app-tracer-table',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    EmailComponent,
    MatDialogModule,
    MatSnackBarModule,
  ],
  templateUrl: './tracer-table.component.html',
  styleUrl: './tracer-table.component.scss',
})
export class TracerTableComponent implements OnChanges {
  selectedDownloadType: string | null = null;
  selectedExportOption: string | null = null;

  // @Input() requestBody: any = {};
@Input() requestBody: any = null;

  @ViewChild('dropdownContainer') dropdownContainer!: ElementRef;

  // zoom refs (kept)
  @ViewChild('viewport', { static: false }) viewportRef!: ElementRef<HTMLElement>;
  @ViewChild('zoomContent', { static: false }) zoomContentRef!: ElementRef<HTMLElement>;

  zoomLevel = 1;
  minZoom = 0.5;
  maxZoom = 1.5;
  zoomStep = 0.1;

  Math = Math;

  selectAll = false;

  tableData: any[] = [];

  // SEARCH
  searchText: string = '';
  filteredData: any[] = [];

  showColumnDropdown = false;

  emailbody: string | undefined;
  userName = sessionStorage.getItem('user_name');
  subjectname: any;

  columns = [
    { key: 'startDate', label: 'Start Date', visible: true },
    { key: 'start_Time', label: 'Start Time', visible: true },
    { key: 'endDate', label: 'End Date', visible: true },
    { key: 'end_Time', label: 'End Time', visible: true },
    { key: 'imsi', label: 'IMSI', visible: true },
    { key: 'msisdn', label: 'MSISDN', visible: true },
    { key: 'imei', label: 'IMEI', visible: true },
    { key: 'lacCellId', label: 'LAC/Cell-ID', visible: true },
    { key: 'ratType', label: 'RAT Type', visible: true },
    { key: 'destinationIp', label: 'Destination IP', visible: true },
    { key: 'destinationPort', label: 'Destination Port', visible: true },
    { key: 'destinationUrl', label: 'Destination URL', visible: true },
    { key: 'privateIp', label: 'Private IP', visible: true },
    { key: 'privatePort', label: 'Private Port', visible: true },
    { key: 'translatedIp', label: 'Translated IP', visible: true },
    { key: 'translatedPort', label: 'Translated Port', visible: true },
    { key: 'originatingType', label: 'Originating Type', visible: true },
    { key: 'originatingIp', label: 'Originating IP', visible: true },
    { key: 'confidenceLevel', label: 'Confidence Level', visible: true },
  ];

  // Pagination state
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalItems: number = 0;
  paginatedData: any[] = [];

  // Pagination window like example (... groups)
  pageWindowSize = 5;
  currentPageGroup = 0;
  visiblePages: number[] = [];
  startEntry = 0;
  endEntry = 0;

  // Sorting state
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  fileName: any;

  constructor(
    private fb: FormBuilder,
    private tracerService: TracerService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.generateFileName();
    // this.callTracer(this.requestBody);
    if (this.requestBody && !this.isEmptyObject(this.requestBody)) {
    this.callTracer(this.requestBody);
  } else {
    this.resetTableState();
  }
  }

  // ngOnChanges(changes: SimpleChanges): void {
  //   if (changes['requestBody']) {
  //     this.callTracer(this.requestBody || {});
  //   }
  // }
ngOnChanges(changes: SimpleChanges): void {
  if (!changes['requestBody']) return;

  const body = this.requestBody;

  // ✅ Reset -> clear table
  if (!body || this.isEmptyObject(body)) {
    this.resetTableState();
    return;
  }

  // ✅ Search -> call API
  this.callTracer(body);
}
private isEmptyObject(obj: any): boolean {
  return obj && typeof obj === 'object' && Object.keys(obj).length === 0;
}

private resetTableState() {
  this.tableData = [];
  this.filteredData = [];
  this.paginatedData = [];
  this.totalItems = 0;

  this.searchText = '';
  this.currentPage = 1;
  this.currentPageGroup = 0;
  this.visiblePages = [];
  this.startEntry = 0;
  this.endEntry = 0;

  this.selectAll = false;
  this.selectedDownloadType = null;
  this.selectedExportOption = null;
}

  private generateFileName(): void {
    const now = new Date();
    const formattedDate = now.toISOString().replace(/[-T:.Z]/g, '').slice(0, 14);
    this.fileName = `Tracer_Data-${formattedDate}`;
  }

  callTracer(requestBody: any): void {
    this.tracerService.getTracerDetails(requestBody).subscribe({
      next: (response) => {
        this.tableData = Array.isArray(response) ? response : [];

        // init filtered list
        this.filteredData = [...this.tableData];

        // clear search
        this.searchText = '';

        // reset paging
        this.currentPage = 1;
        this.currentPageGroup = 0;
        this.updatePagination();

        setTimeout(() => this.fitToScreen(), 0);
      },
      error: (err) => {
        console.error('Tracer API Error:', err);
        this.tableData = [];
        this.filteredData = [];
        this.paginatedData = [];
        this.totalItems = 0;
        this.startEntry = 0;
        this.endEntry = 0;
        this.visiblePages = [];
        this.currentPage = 1;
        this.currentPageGroup = 0;
      },
    });
  }

  // ---------------------- Column dropdown ----------------------
  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.showColumnDropdown = !this.showColumnDropdown;
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (
      this.showColumnDropdown &&
      this.dropdownContainer &&
      !this.dropdownContainer.nativeElement.contains(event.target)
    ) {
      this.showColumnDropdown = false;
    }
  }

  onColumnVisibilityChange() {
    // If search is active, re-apply search against new visible columns
    if (this.searchText?.trim()) {
      this.applyFilter(this.searchText);
      return;
    }

    // If no search, just refresh pagination because visible keys affect nothing else
    this.currentPage = 1;
    this.currentPageGroup = 0;
    this.updatePagination();
  }

  // ---------------------- SEARCH ----------------------
  applyFilter(value: string) {
    this.searchText = (value || '').toString().trim().toLowerCase();

    if (!this.searchText) {
      this.filteredData = [...this.tableData];
    } else {
      const visibleKeys = this.columns.filter((c) => c.visible).map((c) => c.key);

      this.filteredData = this.tableData.filter((row: any) =>
        visibleKeys.some((key) =>
          ((row?.[key] ?? '') + '').toLowerCase().includes(this.searchText)
        )
      );
    }

    this.currentPage = 1;
    this.currentPageGroup = 0;
    this.updatePagination();
  }

  clearSearch() {
    this.searchText = '';
    this.filteredData = [...this.tableData];
    this.currentPage = 1;
    this.currentPageGroup = 0;
    this.updatePagination();
  }

  // ---------------------- Zoom Controls ----------------------
  zoomIn() {
    this.zoomLevel = Math.min(this.maxZoom, +(this.zoomLevel + this.zoomStep).toFixed(2));
  }

  zoomOut() {
    this.zoomLevel = Math.max(this.minZoom, +(this.zoomLevel - this.zoomStep).toFixed(2));
  }

  resetZoom() {
    this.zoomLevel = 1;
  }

  fitToScreen() {
    if (!this.viewportRef || !this.zoomContentRef) return;

    const viewport = this.viewportRef.nativeElement;
    const content = this.zoomContentRef.nativeElement;

    const viewportWidth = viewport.clientWidth;
    const contentWidth = content.scrollWidth;
    if (!contentWidth) return;

    const fitScale = viewportWidth / contentWidth;

    this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, +fitScale.toFixed(2)));
  }

  // ---------------------- Sorting ----------------------
  onDownloadClick(type: string) {
    this.selectedDownloadType = type;
    this.selectedExportOption = null;
  }

  sortData(columnKey: string) {
    if (this.sortColumn === columnKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnKey;
      this.sortDirection = 'asc';
    }

    const sortFn = (a: any, b: any) => {
      let valueA = a[columnKey];
      let valueB = b[columnKey];

      if (valueA == null) valueA = '';
      if (valueB == null) valueB = '';

      const isNumeric = !isNaN(valueA) && !isNaN(valueB);

      const dateA = new Date(valueA);
      const dateB = new Date(valueB);
      const isDate = !isNaN(dateA.getTime()) && !isNaN(dateB.getTime());

      if (isNumeric) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      } else if (isDate) {
        valueA = dateA.getTime();
        valueB = dateB.getTime();
      } else {
        valueA = valueA.toString().toLowerCase();
        valueB = valueB.toString().toLowerCase();
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    };

    // IMPORTANT: sort tableData for export consistency + sort filteredData for current view
    this.tableData.sort(sortFn);
    this.filteredData.sort(sortFn);

    this.currentPage = 1;
    this.currentPageGroup = 0;
    this.updatePagination();
  }

  // ---------------------- Pagination (LIKE EXAMPLE) ----------------------
  get totalPages(): number {
    return Math.max(1, Math.ceil((this.filteredData?.length || 0) / this.itemsPerPage));
  }

  updatePagination() {
    const source = this.filteredData || [];
    this.totalItems = source.length;

    const tp = this.totalPages;

    // clamp page
    if (this.currentPage > tp) this.currentPage = tp;
    if (this.currentPage < 1) this.currentPage = 1;

    if (this.totalItems === 0) {
      this.startEntry = 0;
      this.endEntry = 0;
      this.paginatedData = [];
      this.visiblePages = [];
      this.currentPageGroup = 0;
      this.updateSelectAll();
      return;
    }

    this.startEntry = (this.currentPage - 1) * this.itemsPerPage + 1;
    this.endEntry = Math.min(this.currentPage * this.itemsPerPage, this.totalItems);

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedData = source.slice(startIndex, endIndex);

    // group / window
    this.currentPageGroup = Math.floor((this.currentPage - 1) / this.pageWindowSize);

    const groupStart = this.currentPageGroup * this.pageWindowSize + 1;
    const groupEnd = Math.min(groupStart + this.pageWindowSize - 1, tp);

    this.visiblePages = [];
    for (let p = groupStart; p <= groupEnd; p++) this.visiblePages.push(p);

    this.updateSelectAll();
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  goToPrevGroup() {
    if (this.currentPageGroup === 0) return;
    this.currentPageGroup--;
    const newPage = this.currentPageGroup * this.pageWindowSize + 1;
    this.changePage(newPage);
  }

  goToNextGroup() {
    const maxGroup = Math.floor((this.totalPages - 1) / this.pageWindowSize);
    if (this.currentPageGroup >= maxGroup) return;
    this.currentPageGroup++;
    const newPage = this.currentPageGroup * this.pageWindowSize + 1;
    this.changePage(newPage);
  }

  onItemsPerPageChangeNew(value: number) {
    this.itemsPerPage = Number(value) || 5;
    this.currentPage = 1;
    this.currentPageGroup = 0;
    this.updatePagination();
  }

  // ---------------------- Selection ----------------------
  toggleSelectAll() {
    this.selectAll = !this.selectAll;
    this.paginatedData.forEach((row) => (row.selected = this.selectAll));

    // keep filteredData/tableData in sync (same object refs usually)
    this.updateSelectAll();
  }

  updateSelectAll() {
    const allSelected =
      this.paginatedData.length > 0 && this.paginatedData.every((row) => row.selected);
    this.selectAll = allSelected;
  }

  isIndeterminate(): boolean {
    const selectedCount = this.paginatedData.filter((row) => row.selected).length;
    return selectedCount > 0 && selectedCount < this.paginatedData.length;
  }

  // ---------------------- Export / Download ----------------------
  onExportChoice(option: string) {
    this.selectedExportOption = option;
  }

  onExportClick() {
    const selectedRows = this.tableData.filter((row) => row.selected);
    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const dataToExport = selectedRows.map((row) => ({
      'Start Date': row.startDate,
      'Start Time': row.start_Time,
      'End Date': row.endDate,
      'End Time': row.end_Time,
      IMSI: row.imsi,
      MSISDN: row.msisdn,
      IMEI: row.imei,
      'LAC/Cell ID': row.lacCellId,
      'RAT Type': row.ratType,
      'Destination IP': row.destinationIp,
      'Destination Port': row.destinationPort,
      'Destination URL': row.destinationUrl,
      'Private IP': row.privateIp,
      'Private Port': row.privatePort,
      'Translated IP': row.translatedIp,
      'Translated Port': row.translatedPort,
      originatingType: row.originatingType,
      originatingIp: row.originatingIp,
      'Confidence Level': row.confidenceLevel,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
  }

  onExporALLtPdfClick() {
    const selectedRows = this.tableData;
    const doc = new jsPDF();

    const headers = [[
      'Start Date','Start Time','End Date','End Time','IMSI','MSISDN','IMEI',
      'LAC/Cell ID','RAT Type','Destination IP','Destination Port','Destination URL',
      'Private IP','Private Port','Translated IP','Translated Port',
      'originatingType','originatingIp','Confidence Level'
    ]];

    const data = selectedRows.map((row) => [
      row.startDate, row.start_Time, row.endDate, row.end_Time, row.imsi, row.msisdn, row.imei,
      row.lacCellId, row.ratType, row.destinationIp, row.destinationPort, row.destinationUrl,
      row.privateIp, row.privatePort, row.translatedIp, row.translatedPort,
      row.originatingType, row.originatingIp, row.confidenceLevel
    ]);

    autoTable(doc, { head: headers, body: data, theme: 'grid', headStyles: { fillColor: [10, 0, 163] } as any });
    doc.save(`${this.fileName}.pdf`);
  }

  onExporALLtExelcelClick() {
    const selectedRows = this.tableData;

    const dataToExport = selectedRows.map((row) => ({
      'Start Date': row.startDate,
      'Start Time': row.start_Time,
      'End Date': row.endDate,
      'End Time': row.end_Time,
      IMSI: row.imsi,
      MSISDN: row.msisdn,
      IMEI: row.imei,
      'LAC/Cell ID': row.lacCellId,
      'RAT Type': row.ratType,
      'Destination IP': row.destinationIp,
      'Destination Port': row.destinationPort,
      'Destination URL': row.destinationUrl,
      'Private IP': row.privateIp,
      'Private Port': row.privatePort,
      'Translated IP': row.translatedIp,
      'Translated Port': row.translatedPort,
      originatingType: row.originatingType,
      originatingIp: row.originatingIp,
      'Confidence Level': row.confidenceLevel,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
  }

  onExportPdf() {
    const selectedRows = this.tableData.filter((row) => row.selected);
    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const doc = new jsPDF();
    const headers = [[
      'Start Date','Start Time','End Date','End Time','IMSI','MSISDN','IMEI',
      'LAC/Cell ID','RAT Type','Destination IP','Destination Port','Destination URL',
      'Private IP','Private Port','Translated IP','Translated Port',
      'originatingType','originatingIp','Confidence Level'
    ]];

    const data = selectedRows.map((row) => [
      row.startDate, row.start_Time, row.endDate, row.end_Time, row.imsi, row.msisdn, row.imei,
      row.lacCellId, row.ratType, row.destinationIp, row.destinationPort, row.destinationUrl,
      row.privateIp, row.privatePort, row.translatedIp, row.translatedPort,
      row.originatingType, row.originatingIp, row.confidenceLevel
    ]);

    autoTable(doc, { head: headers, body: data, theme: 'grid', headStyles: { fillColor: [10, 0, 163] } as any });
    doc.save(`${this.fileName}.pdf`);
  }

  onExportJson() {
    const selectedRows = this.tableData.filter((row) => row.selected);
    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }
    const jsonStr = JSON.stringify(selectedRows, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.json`;
    link.click();
  }

  onExportJsonAll() {
    const jsonStr = JSON.stringify(this.tableData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.json`;
    link.click();
  }

  onExportXml() {
    const selectedRows = this.tableData.filter((row) => row.selected);
    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const xmlData = selectedRows
      .map(
        (row) => `
      <Record>
        <StartDate>${row.startDate}</StartDate>
        <StartTime>${row.start_Time}</StartTime>
        <EndDate>${row.endDate}</EndDate>
        <EndTime>${row.end_Time}</EndTime>
        <IMSI>${row.imsi}</IMSI>
        <MSISDN>${row.msisdn}</MSISDN>
        <IMEI>${row.imei}</IMEI>
        <LACCellID>${row.lacCellId}</LACCellID>
        <RATType>${row.ratType}</RATType>
        <DestinationIP>${row.destinationIp}</DestinationIP>
        <DestinationPort>${row.destinationPort}</DestinationPort>
        <DestinationURL>${row.destinationUrl}</DestinationURL>
        <PrivateIP>${row.privateIp}</PrivateIP>
        <PrivatePort>${row.privatePort}</PrivatePort>
        <TranslatedIP>${row.translatedIp}</TranslatedIP>
        <TranslatedPort>${row.translatedPort}</TranslatedPort>
        <OriginatingType>${row.originatingType}</OriginatingType>
        <OriginatingIp>${row.originatingIp}</OriginatingIp>
        <ConfidenceLevel>${row.confidenceLevel}</ConfidenceLevel>
      </Record>
    `
      )
      .join('');

    const finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Records>${xmlData}\n</Records>`;
    const blob = new Blob([finalXml], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.xml`;
    link.click();
  }

  onExportXmlAll() {
    const selectedRows = this.tableData;
    const xmlData = selectedRows
      .map(
        (row) => `
      <Record>
        <StartDate>${row.startDate}</StartDate>
        <StartTime>${row.start_Time}</StartTime>
        <EndDate>${row.endDate}</EndDate>
        <EndTime>${row.end_Time}</EndTime>
        <IMSI>${row.imsi}</IMSI>
        <MSISDN>${row.msisdn}</MSISDN>
        <IMEI>${row.imei}</IMEI>
        <LACCellID>${row.lacCellId}</LACCellID>
        <RATType>${row.ratType}</RATType>
        <DestinationIP>${row.destinationIp}</DestinationIP>
        <DestinationPort>${row.destinationPort}</DestinationPort>
        <DestinationURL>${row.destinationUrl}</DestinationURL>
        <PrivateIP>${row.privateIp}</PrivateIP>
        <PrivatePort>${row.privatePort}</PrivatePort>
        <TranslatedIP>${row.translatedIp}</TranslatedIP>
        <TranslatedPort>${row.translatedPort}</TranslatedPort>
        <OriginatingType>${row.originatingType}</OriginatingType>
        <OriginatingIp>${row.originatingIp}</OriginatingIp>
        <ConfidenceLevel>${row.confidenceLevel}</ConfidenceLevel>
      </Record>
    `
      )
      .join('');

    const finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Records>${xmlData}\n</Records>`;
    const blob = new Blob([finalXml], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.xml`;
    link.click();
  }

  onFinalDownload() {
    if (!this.selectedDownloadType || !this.selectedExportOption) return;

    if (this.selectedDownloadType === 'excel' && this.selectedExportOption === 'Export') {
      this.onExportClick();
    } else if (this.selectedDownloadType === 'excel' && this.selectedExportOption === 'Export All') {
      this.onExporALLtExelcelClick();
    } else if (this.selectedDownloadType === 'pdf' && this.selectedExportOption === 'Export') {
      this.onExportPdf();
    } else if (this.selectedDownloadType === 'pdf' && this.selectedExportOption === 'Export All') {
      this.onExporALLtPdfClick();
    } else if (this.selectedDownloadType === 'json' && this.selectedExportOption === 'Export') {
      this.onExportJson();
    } else if (this.selectedDownloadType === 'json' && this.selectedExportOption === 'Export All') {
      this.onExportJsonAll();
    } else if (this.selectedDownloadType === 'xml' && this.selectedExportOption === 'Export') {
      this.onExportXml();
    } else if (this.selectedDownloadType === 'xml' && this.selectedExportOption === 'Export All') {
      this.onExportXmlAll();
    }
  }

  onEmailClick() {
    let rowsToExport: any[] = [];

    if (this.selectedExportOption === 'Export All') {
      rowsToExport = this.tableData;
    } else {
      rowsToExport = this.tableData.filter((row) => row.selected);
      if (rowsToExport.length === 0) {
        alert('Please select at least one row to email.');
        return;
      }
    }

    if (!this.selectedDownloadType) {
      alert('Please select a format (Excel / PDF / JSON / XML / HTML) before sending email.');
      return;
    }

    let fileBlob: Blob | null = null;
    let fileName = `${this.fileName}`;
    let fileType = this.selectedDownloadType;

    switch (this.selectedDownloadType) {
      case 'excel': {
        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        fileBlob = new Blob([excelBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        fileName += '.xlsx';
        fileType = 'excel';
        break;
      }
      case 'pdf': {
        const doc = new jsPDF();
        const headers = [Object.keys(rowsToExport?.[0] || {})];
        const data = rowsToExport.map((r) => Object.values(r));
        autoTable(doc, { head: headers as any, body: data as any, theme: 'grid' });
        fileBlob = doc.output('blob');
        fileName += '.pdf';
        fileType = 'pdf';
        break;
      }
      default:
        alert('Email currently wired for excel/pdf only in this simplified block.');
        return;
    }

    if (!fileBlob) {
      alert('Error creating file for email. Please try again.');
      return;
    }

    this.emailbody =
      `Dear ${this.userName}, \n\n` +
      `This is an automated mail from IPMS with the exported data as an attachment.\n\n` +
      `Regards \nIPMS`;

    const dialogRef = this.dialog.open(EmailComponent, {
      width: '800px',
      data: {
        cameFrom: 'Export',
        file: fileBlob,
        fileName: fileName,
        fileType: fileType,
        emailBody: this.emailbody,
        subjectBody: this.generateEmailSubject(),
      },
    });

    dialogRef.afterClosed().subscribe(() => console.log('The dialog was closed'));
  }

  generateEmailSubject() {
    this.subjectname =
      this.selectedExportOption === 'Export All'
        ? `Export All - Tracer Data`
        : `Export Selection - Tracer Data`;
    return this.subjectname;
  }

  onPrint() {
    window.print();
  }
}
