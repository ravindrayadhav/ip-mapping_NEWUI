import { Component, ViewChild } from '@angular/core';
import { DynamicFilterComponent } from '../../../../shared/dynamic-filter/dynamic-filter.component';
import { MATERIAL_IMPORTS } from '../../../../shared/material/material.imports';
import { CommonModule } from '@angular/common';
import { DeviceManagementTableComponent } from "../device-management-table/device-management-table.component";
import { AddDeviceManagementComponent } from '../add-device-management/add-device-management.component';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-device-management',
  standalone: true,
 imports: [DynamicFilterComponent, ...MATERIAL_IMPORTS, CommonModule, DeviceManagementTableComponent],
  templateUrl: './device-management.component.html',
  styleUrl: './device-management.component.scss'
})
export class DeviceManagementComponent {
@ViewChild('table') table!: DeviceManagementTableComponent;
   constructor(
    private formBuilder: FormBuilder,
    private dialog: MatDialog,private snackBar: MatSnackBar) {

  }

 onAdd() {
    const dialogRef = this.dialog.open(AddDeviceManagementComponent, {
       width: '100vw',
  height: '100vh',
  maxWidth: '100vw',
  panelClass: 'fullscreen-dialog',
    });

    // dialogRef.afterClosed().subscribe(result => {
    //   if (result == "true") this.onSearch();
    // });
  }
 onSearch(filters: any) {
    this.table?.onSearch(filters);
  }

  onReset() {
    this.table?.onSearch({});     // reload full table
    this.table.searchTerm = '';   // optional clear search box
    this.table.applySearch();     // optional refresh local filter
  }
}
