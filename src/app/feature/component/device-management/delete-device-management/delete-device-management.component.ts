
import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA,MatDialog } from '@angular/material/dialog';

import { Router } from '@angular/router';
import { MATERIAL_IMPORTS } from '../../../../shared/material/material.imports';
import { DeviceManagementService } from '../../../../core/services/devicemanagement.service';
@Component({
  selector: 'app-delete-device-management',
  standalone: true,
  imports: [ ...MATERIAL_IMPORTS, CommonModule,],
  templateUrl: './delete-device-management.component.html',
  styleUrl: './delete-device-management.component.scss'
})
export class DeleteDeviceManagementComponent {
yesFlag: boolean=false;
  apiUrl: any;
itemdata:any;

  constructor(private dialogRef: MatDialogRef<DeleteDeviceManagementComponent>,  private dialog: MatDialog,
           private router:Router,
           private deviceManagementService: DeviceManagementService,
            @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    this.yesFlag = true;
    this.itemdata = this.data.rowData;
    console.log("????????",this.itemdata)
  }
  clickNo() {
    this.dialogRef.close();
  }

  clickYes() {
    let json = {
      deviceId:this.itemdata.deviceId
    }
    this.deviceManagementService.deleteDeviceManagementData(json).subscribe({
  next: (response) => {
    if (response?.status === "true" || response?.status === true) {
      this.dialogRef.close(response.status);
    } else {
      alert("Not Deleted, Please contact Administrator");
    }
  },
  error: (err) => {
    console.error(err);
    alert("Delete failed. Please try again.");
  }
});

  }
  onClose(){
    this.dialogRef.close();
  }
}
