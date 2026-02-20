import { Component } from '@angular/core';
import { FormBuilder, FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AddDeviceManagementComponent } from '../add-device-management/add-device-management.component';
import { MATERIAL_IMPORTS } from '../../../../shared/material/material.imports';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EmailComponent } from '../../email/email.component';
import { DeviceManagementAddComponent } from '../device-management-add/device-management-add.component';
import { DeleteDeviceManagementComponent } from '../delete-device-management/delete-device-management.component';
import { DeviceManagementService } from '../../../../core/services/devicemanagement.service';

@Component({
  selector: 'app-device-management-table',
  standalone: true,
  imports: [FormsModule, ...MATERIAL_IMPORTS, CommonModule],
  templateUrl: './device-management-table.component.html',
  styleUrl: './device-management-table.component.scss'
})
export class DeviceManagementTableComponent {
  searchTerm = '';
  selectAll = false;
  Math = Math;

  rowsPerPage = 2;
  fileName: any;

  // ✅ Data
  tableData: any[] = [];
  filteredData: any[] = [];
  paginatedData: any[] = [];

  spinner1 = 'sp1';

  // ✅ Pagination
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalItems: number = 0;

  // ✅ Window pagination like your screenshot: 1..5 then ...
  pageWindowSize = 5;
  currentPageGroup = 0;

  selectedDownloadType: string | null = null;   // excel / pdf / json / xml / Html
  selectedExportOption: string | null = null;   // Export / Export All

  showColumnDropdown = false;

  emailbody: string | undefined;
  userName = sessionStorage.getItem('user_name');
  subjectname: any;

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  columns = [
    { key: 'deviceName', label: 'Device Name', visible: true },
    { key: 'deviceType', label: 'Device Type', visible: true },
    { key: 'deviceLocationIp', label: 'Device Location/IP', visible: true },
    { key: 'feedFormat', label: 'Feed Format', visible: true },
    { key: 'frequencyMin', label: 'Frequency (Min)', visible: true },
    { key: 'streamingIpPort', label: 'Streaming IP Port', visible: true },
    { key: 'deviceStatus', label: 'Device Status', visible: true }
  ];

  sortKey: string = 'Node Name';

  constructor(
    private deviceManagementService: DeviceManagementService,
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const now = new Date();

    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const day = String(now.getUTCDate()).padStart(2, '0');
    const hours = String(now.getUTCHours()).padStart(2, '0');
    const minutes = String(now.getUTCMinutes()).padStart(2, '0');
    const seconds = String(now.getUTCSeconds()).padStart(2, '0');

    const formattedDate = `${year}${month}${day}${hours}${minutes}${seconds}`;
    this.fileName = `Device_Management_Data-${formattedDate}`;

    // ✅ page load fetch
    this.onSearch();
  }

  // -------------------- FETCH --------------------
  onSearch(event?: any) {
    const jsondata = event ?? {};

    this.deviceManagementService.getDeviceManagementDetails(jsondata).subscribe({
      next: (res: any) => {
        this.tableData = Array.isArray(res) ? res : (res?.data ?? []);

        // ✅ IMPORTANT: filteredData must start from full list
        this.filteredData = [...this.tableData];

        // ✅ total based on filteredData
        this.totalItems = this.filteredData.length;

        this.currentPage = 1;
        this.currentPageGroup = 0;

        this.setPaginatedData();
        this.updateSelectAll();
      },
      error: (err) => {
        console.error('API error', err);
        this.tableData = [];
        this.filteredData = [];
        this.paginatedData = [];
        this.totalItems = 0;

        this.currentPage = 1;
        this.currentPageGroup = 0;

        this.setPaginatedData();
        this.updateSelectAll();
      }
    });
  }

  // -------------------- PAGINATION CORE --------------------
  totalPages(): number {
    return Math.max(1, Math.ceil((this.filteredData?.length || 0) / this.itemsPerPage));
  }

  setPaginatedData() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;

    // ✅ Slice from filteredData
    this.paginatedData = (this.filteredData || []).slice(startIndex, endIndex);

    // keep these synced
    this.totalItems = this.filteredData.length;
  }

  onPageChange(page: number) {
    const total = this.totalPages();
    if (page < 1 || page > total) return;

    this.currentPage = page;

    // ✅ sync the group (important for dots)
    this.currentPageGroup = Math.floor((this.currentPage - 1) / this.pageWindowSize);

    this.setPaginatedData();
    this.updateSelectAll();
  }

  onItemsPerPageChange(event: any) {
    this.itemsPerPage = +event.target.value || 5;

    this.currentPage = 1;
    this.currentPageGroup = 0;

    this.setPaginatedData();
    this.updateSelectAll();
  }

  // ✅ entries text
  get startEntry(): number {
    return this.totalItems ? (this.currentPage - 1) * this.itemsPerPage + 1 : 0;
  }

  get endEntry(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.totalItems);
  }

  // ✅ visible pages 1..5 then ...
  get visiblePages(): number[] {
    const total = this.totalPages();

    const start = this.currentPageGroup * this.pageWindowSize + 1;
    const end = Math.min(start + this.pageWindowSize - 1, total);

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  goToNextGroup() {
    const total = this.totalPages();
    const maxGroup = Math.floor((total - 1) / this.pageWindowSize);

    if (this.currentPageGroup >= maxGroup) return;

    this.currentPageGroup++;
    const firstPageOfGroup = this.currentPageGroup * this.pageWindowSize + 1;
    this.onPageChange(firstPageOfGroup);
  }

  goToPrevGroup() {
    if (this.currentPageGroup === 0) return;

    this.currentPageGroup--;
    const firstPageOfGroup = this.currentPageGroup * this.pageWindowSize + 1;
    this.onPageChange(firstPageOfGroup);
  }

applySearch() {
  const term = (this.searchTerm || '').trim().toLowerCase();

  if (!term) {
    this.filteredData = [...this.tableData];
  } else {
    const visibleKeys = this.columns.filter(c => c.visible).map(c => c.key);

    this.filteredData = this.tableData.filter((row: any) =>
      visibleKeys.some((key: string) =>
        String(row?.[key] ?? '').toLowerCase().includes(term)
      )
    );
  }

  this.totalItems = this.filteredData.length;
  this.currentPage = 1;
  this.currentPageGroup = 0;
  this.setPaginatedData();
  this.updateSelectAll();
}




  // -------------------- CHECKBOXES --------------------
  toggleSelectAll() {
    this.selectAll = !this.selectAll;

    // ✅ apply to filtered data (so search selection behaves correctly)
    this.filteredData.forEach((row: any) => (row.selected = this.selectAll));

    this.setPaginatedData();
    this.updateSelectAll();
  }

  updateSelectAll() {
    const allSelected =
      this.filteredData.length > 0 &&
      this.filteredData.every((row: any) => row.selected);

    this.selectAll = allSelected;
  }

  isIndeterminate(): boolean {
    const selectedCount = this.filteredData.filter((r: any) => r.selected).length;
    return selectedCount > 0 && selectedCount < this.filteredData.length;
  }

  // -------------------- DIALOGS --------------------
  onAdd() {
    const dialogRef = this.dialog.open(AddDeviceManagementComponent, {
      width: '90vw',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result == "true") this.onSearch();
    });
  }

  onAddDevice(Data: any) {
    const dialogRef = this.dialog.open(DeviceManagementAddComponent, {
      width: '100vw',
  height: '100vh',
  maxWidth: '100vw',
  panelClass: 'fullscreen-dialog',
      data: { rowData: Data }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result == "true") this.onSearch();
    });
  }

  onDelDevice(Data: any) {
    const dialogRef = this.dialog.open(DeleteDeviceManagementComponent, {
      width: '30vw',
      data: { rowData: Data }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result == "true") this.onSearch();
    });
  }

  onPrint() {
    window.print();
  }

  // -------------------- DOWNLOAD MENU --------------------
  onDownloadClick(type: string) {
    this.selectedDownloadType = type;
    this.selectedExportOption = null;
  }

  onExportChoice(option: string) {
    this.selectedExportOption = option; // Export / Export All
  }

  onFinalDownload() {
    if (!this.selectedDownloadType || !this.selectedExportOption) return;

    if (this.selectedDownloadType === 'excel' && this.selectedExportOption === 'Export') {
      this.onExportClick();
    } else if (this.selectedDownloadType === 'excel' && this.selectedExportOption === 'Export All') {
      this.onExportAllExcel();
    } else if (this.selectedDownloadType === 'pdf' && this.selectedExportOption === 'Export') {
      this.onExportPdf();
    } else if (this.selectedDownloadType === 'pdf' && this.selectedExportOption === 'Export All') {
      this.onExportAllPdf();
    } else if (this.selectedDownloadType === 'json' && this.selectedExportOption === 'Export') {
      this.onExportJson();
    } else if (this.selectedDownloadType === 'json' && this.selectedExportOption === 'Export All') {
      this.onExportJsonAll();
    } else if (this.selectedDownloadType === 'xml' && this.selectedExportOption === 'Export') {
      this.onExportXml();
    } else if (this.selectedDownloadType === 'xml' && this.selectedExportOption === 'Export All') {
      this.onExportXmlAll();
    } else if (this.selectedDownloadType === 'Html' && this.selectedExportOption === 'Export') {
      this.onExportHtml();
    } else if (this.selectedDownloadType === 'Html' && this.selectedExportOption === 'Export All') {
      this.onExportHtmlAll();
    }
  }

  // -------------------- EXPORT SELECTION EXCEL --------------------
  onExportClick() {
    const selectedRows = this.tableData.filter((row: any) => row.selected);

    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const dataToExport = selectedRows.map((row: any) => ({
      'Device Name': row.deviceName ?? '',
      'Device Type': row.deviceType ?? '',
      'Device IP': row.deviceLocationIp ?? '',
      'Feed Format': row.feedFormat ?? '',
      'Frequency': row.frequencyMin ?? '',
      'Streaming IP/Port': row.streamingIpPort ?? '',
      'Device Status': row.deviceStatus ?? ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
  }

  // -------------------- EXPORT ALL EXCEL --------------------
  onExportAllExcel() {
    const dataToExport = this.tableData.map((row: any) => ({
      'Device Name': row.deviceName ?? '',
      'Device Type': row.deviceType ?? '',
      'Device IP': row.deviceLocationIp ?? '',
      'Feed Format': row.feedFormat ?? '',
      'Frequency': row.frequencyMin ?? '',
      'Streaming IP/Port': row.streamingIpPort ?? '',
      'Device Status': row.deviceStatus ?? ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
  }

  // -------------------- EXPORT SELECTION PDF --------------------
  onExportPdf() {
    const selectedRows = this.tableData.filter((row: any) => row.selected);

    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const doc = new jsPDF();
    const headers = [['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status']];

    const data = selectedRows.map((row: any) => [
      row.deviceName ?? '',
      row.deviceType ?? '',
      row.deviceLocationIp ?? '',
      row.feedFormat ?? '',
      row.frequencyMin ?? '',
      row.streamingIpPort ?? '',
      row.deviceStatus ?? ''
    ]);

    autoTable(doc, { head: headers, body: data, theme: 'grid', headStyles: { fillColor: [30, 0, 163] } });
    doc.save(`${this.fileName}.pdf`);
  }

  // -------------------- EXPORT ALL PDF --------------------
  onExportAllPdf() {
    const doc = new jsPDF();
    const headers = [['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status']];

    const data = this.tableData.map((row: any) => [
      row.deviceName ?? '',
      row.deviceType ?? '',
      row.deviceLocationIp ?? '',
      row.feedFormat ?? '',
      row.frequencyMin ?? '',
      row.streamingIpPort ?? '',
      row.deviceStatus ?? ''
    ]);

    autoTable(doc, { head: headers, body: data, theme: 'grid', headStyles: { fillColor: [30, 0, 163] } });
    doc.save(`${this.fileName}.pdf`);
  }

  // -------------------- EXPORT SELECTION HTML --------------------
  onExportHtml() {
    const selectedRows = this.tableData.filter((row: any) => row.selected);

    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const headers = ['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status'];

    let htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${this.fileName}</title>
  <style>
    body { font-family: Arial, sans-serif; }
    h2 { text-align: center; color: #1E00A3; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { border: 1px solid #000; padding: 6px; text-align: left; font-size: 13px; }
    th { background: #1E00A3; color: white; }
    tr:nth-child(even) { background-color: #f9f9f9; }
  </style>
</head>
<body>
  <h2>${this.fileName}</h2>
  <table>
    <thead>
      <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
    </thead>
    <tbody>
`;

    selectedRows.forEach((row: any) => {
      htmlContent += `
      <tr>
        <td>${row.deviceName ?? ''}</td>
        <td>${row.deviceType ?? ''}</td>
        <td>${row.deviceLocationIp ?? ''}</td>
        <td>${row.feedFormat ?? ''}</td>
        <td>${row.frequencyMin ?? ''}</td>
        <td>${row.streamingIpPort ?? ''}</td>
        <td>${row.deviceStatus ?? ''}</td>
      </tr>`;
    });

    htmlContent += `
    </tbody>
  </table>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.fileName}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // -------------------- EXPORT ALL HTML --------------------
  onExportHtmlAll() {
    const headers = ['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status'];

    let htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${this.fileName}</title>
  <style>
    body { font-family: Arial, sans-serif; }
    h2 { text-align: center; color: #1E00A3; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { border: 1px solid #000; padding: 6px; text-align: left; font-size: 13px; }
    th { background: #1E00A3; color: white; }
    tr:nth-child(even) { background-color: #f9f9f9; }
  </style>
</head>
<body>
  <h2>${this.fileName}</h2>
  <table>
    <thead>
      <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
    </thead>
    <tbody>
`;

    this.tableData.forEach((row: any) => {
      htmlContent += `
      <tr>
        <td>${row.deviceName ?? ''}</td>
        <td>${row.deviceType ?? ''}</td>
        <td>${row.deviceLocationIp ?? ''}</td>
        <td>${row.feedFormat ?? ''}</td>
        <td>${row.frequencyMin ?? ''}</td>
        <td>${row.streamingIpPort ?? ''}</td>
        <td>${row.deviceStatus ?? ''}</td>
      </tr>`;
    });

    htmlContent += `
    </tbody>
  </table>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.fileName}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // -------------------- JSON --------------------
  onExportJson() {
    const selectedRows = this.tableData.filter((row: any) => row.selected);

    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const dataToExport = selectedRows.map((row: any) => ({
      'Device Name': row.deviceName ?? '',
      'Device Type': row.deviceType ?? '',
      'Device IP': row.deviceLocationIp ?? '',
      'Feed Format': row.feedFormat ?? '',
      'Frequency': row.frequencyMin ?? '',
      'Streaming IP/Port': row.streamingIpPort ?? '',
      'Device Status': row.deviceStatus ?? ''
    }));

    const jsonStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.json`;
    link.click();
  }

  onExportJsonAll() {
    const dataToExport = this.tableData.map((row: any) => ({
      'Device Name': row.deviceName ?? '',
      'Device Type': row.deviceType ?? '',
      'Device IP': row.deviceLocationIp ?? '',
      'Feed Format': row.feedFormat ?? '',
      'Frequency': row.frequencyMin ?? '',
      'Streaming IP/Port': row.streamingIpPort ?? '',
      'Device Status': row.deviceStatus ?? ''
    }));

    const jsonStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.json`;
    link.click();
  }

  // -------------------- XML --------------------
  onExportXmlAll() {
    const xmlData = this.tableData.map((row: any) => `
  <Record>
    <DeviceName>${row.deviceName ?? ''}</DeviceName>
    <DeviceType>${row.deviceType ?? ''}</DeviceType>
    <DeviceIP>${row.deviceLocationIp ?? ''}</DeviceIP>
    <FeedFormat>${row.feedFormat ?? ''}</FeedFormat>
    <Frequency>${row.frequencyMin ?? ''}</Frequency>
    <StreamingIpPort>${row.streamingIpPort ?? ''}</StreamingIpPort>
    <DeviceStatus>${row.deviceStatus ?? ''}</DeviceStatus>
  </Record>
`).join('');

    const finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Records>${xmlData}\n</Records>`;

    const blob = new Blob([finalXml], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.xml`;
    link.click();
  }

  onExportXml() {
    const selectedRows = this.tableData.filter((row: any) => row.selected);

    if (selectedRows.length === 0) {
      alert('Please select at least one row to export.');
      return;
    }

    const xmlData = selectedRows.map((row: any) => `
  <Record>
    <DeviceName>${row.deviceName ?? ''}</DeviceName>
    <DeviceType>${row.deviceType ?? ''}</DeviceType>
    <DeviceIP>${row.deviceLocationIp ?? ''}</DeviceIP>
    <FeedFormat>${row.feedFormat ?? ''}</FeedFormat>
    <Frequency>${row.frequencyMin ?? ''}</Frequency>
    <StreamingIpPort>${row.streamingIpPort ?? ''}</StreamingIpPort>
    <DeviceStatus>${row.deviceStatus ?? ''}</DeviceStatus>
  </Record>
`).join('');

    const finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Records>${xmlData}\n</Records>`;

    const blob = new Blob([finalXml], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${this.fileName}.xml`;
    link.click();
  }

  // -------------------- EMAIL --------------------
  generateEmailSubject() {
    this.subjectname = (this.selectedExportOption === 'Export All')
      ? `Export All - Device Management Data`
      : `Export Selection - Device Management Data`;

    return this.subjectname;
  }

  onEmailClick() {
    let rowsToExport: any[] = [];

    if (this.selectedExportOption === 'Export All') {
      rowsToExport = this.tableData;
    } else {
      rowsToExport = this.tableData.filter((row: any) => row.selected);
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

    switch (this.selectedDownloadType) {
      case 'excel': {
        const dataToExport = rowsToExport.map((row: any) => ({
          'Device Name': row.deviceName ?? '',
          'Device Type': row.deviceType ?? '',
          'Device IP': row.deviceLocationIp ?? '',
          'Feed Format': row.feedFormat ?? '',
          'Frequency': row.frequencyMin ?? '',
          'Streaming IP/Port': row.streamingIpPort ?? '',
          'Device Status': row.deviceStatus ?? ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        fileBlob = new Blob([excelBuffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        fileName += ".xlsx";
        break;
      }

      case 'pdf': {
        const doc = new jsPDF();
        const headers = [['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status']];
        const data = rowsToExport.map((row: any) => [
          row.deviceName ?? '',
          row.deviceType ?? '',
          row.deviceLocationIp ?? '',
          row.feedFormat ?? '',
          row.frequencyMin ?? '',
          row.streamingIpPort ?? '',
          row.deviceStatus ?? ''
        ]);

        autoTable(doc, { head: headers, body: data, theme: 'grid', headStyles: { fillColor: [10, 0, 163] } });
        fileBlob = doc.output('blob');
        fileName += ".pdf";
        break;
      }

      case 'Html': {
        const headers = ['Device Name', 'Device Type', 'Device IP', 'Feed Format', 'Frequency', 'Streaming IP/Port', 'Device Status'];

        let htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${this.fileName}</title>
  <style>
    body { font-family: Arial, sans-serif; }
    h2 { text-align: center; color: #1E00A3; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { border: 1px solid #000; padding: 6px; text-align: left; font-size: 13px; }
    th { background: #1E00A3; color: white; }
    tr:nth-child(even) { background-color: #f9f9f9; }
  </style>
</head>
<body>
  <h2>${this.fileName}</h2>
  <table>
    <thead>
      <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
    </thead>
    <tbody>
`;

        rowsToExport.forEach((row: any) => {
          htmlContent += `
      <tr>
        <td>${row.deviceName ?? ''}</td>
        <td>${row.deviceType ?? ''}</td>
        <td>${row.deviceLocationIp ?? ''}</td>
        <td>${row.feedFormat ?? ''}</td>
        <td>${row.frequencyMin ?? ''}</td>
        <td>${row.streamingIpPort ?? ''}</td>
        <td>${row.deviceStatus ?? ''}</td>
      </tr>`;
        });

        htmlContent += `
    </tbody>
  </table>
</body>
</html>`;

        fileBlob = new Blob([htmlContent], { type: 'text/html' });
        fileName += ".html";
        break;
      }

      case 'json': {
        const dataToExport = rowsToExport.map((row: any) => ({
          deviceName: row.deviceName,
          deviceType: row.deviceType,
          deviceIP: row.deviceLocationIp,
          feedFormat: row.feedFormat,
          frequency: row.frequencyMin,
          streamingIpPort: row.streamingIpPort,
          deviceStatus: row.deviceStatus
        }));

        const jsonStr = JSON.stringify(dataToExport, null, 2);
        fileBlob = new Blob([jsonStr], { type: 'application/json' });
        fileName += ".json";
        break;
      }

      case 'xml': {
        const xmlData = rowsToExport.map((row: any) => `
  <Device>
    <DeviceName>${row.deviceName ?? ''}</DeviceName>
    <DeviceType>${row.deviceType ?? ''}</DeviceType>
    <DeviceIP>${row.deviceLocationIp ?? ''}</DeviceIP>
    <FeedFormat>${row.feedFormat ?? ''}</FeedFormat>
    <Frequency>${row.frequencyMin ?? ''}</Frequency>
    <StreamingIPPort>${row.streamingIpPort ?? ''}</StreamingIPPort>
    <DeviceStatus>${row.deviceStatus ?? ''}</DeviceStatus>
  </Device>
`).join('');

        const finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<Devices>${xmlData}\n</Devices>`;
        fileBlob = new Blob([finalXml], { type: 'application/xml' });
        fileName += ".xml";
        break;
      }
    }

    this.emailbody =
      `Dear ${this.userName}, \n\n` +
      `This is an automated mail from IPMS with the exported data as an attachment.\n\n` +
      `Regards \nIPMS`;

    this.dialog.open(EmailComponent, {
      width: '800px',
      data: {
        cameFrom: 'Export',
        file: fileBlob,
        fileName: fileName,
        fileType: this.selectedDownloadType,
        emailBody: this.emailbody,
        subjectBody: this.generateEmailSubject(),
      }
    });
  }

  // -------------------- MULTI DELETE --------------------
  OnMultiDelete() {
    const selectedItems = this.paginatedData.filter((x: any) => x.selected);

    if (selectedItems.length === 0) {
      this.snackBar.open('Please select at least one record to delete.', 'close', { duration: 3000 });
      return;
    }

    const imsiList = selectedItems.map((i: any) => i.imsi).filter((v: any) => v).join(',');
    const msisdnList = selectedItems.map((i: any) => i.msisdn).filter((v: any) => v).join(',');
    const imeiList = selectedItems.map((i: any) => i.imei).filter((v: any) => v).join(',');

    const reqBody = { imsi: imsiList, msisdn: msisdnList, imei: imeiList };

    this.deviceManagementService.deleteTracer(reqBody).subscribe({
      next: (response: any) => {
        this.snackBar.open(response?.message || 'Deleted successfully', 'close', { duration: 3000 });
        this.onSearch();
      },
      error: (error) => {
        this.snackBar.open(
          'Error deleting tracer: ' + (error?.error?.message || error?.message || 'Unknown error'),
          'close',
          { duration: 3000 }
        );
      }
    });
  }

  // -------------------- SORT --------------------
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

    // ✅ keep export + view consistent
    this.tableData.sort(sortFn);
    this.filteredData.sort(sortFn);

    this.currentPage = 1;
    this.currentPageGroup = 0;

    this.setPaginatedData();
  }
}
