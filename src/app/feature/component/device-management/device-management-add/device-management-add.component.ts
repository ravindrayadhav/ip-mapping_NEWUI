import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MATERIAL_IMPORTS } from '../../../../shared/material/material.imports';
import { CommonModule } from '@angular/common';
import { DeviceManagementService } from '../../../../core/services/devicemanagement.service';
@Component({
  selector: 'app-device-management-add',
  standalone: true,
  imports: [...MATERIAL_IMPORTS, CommonModule,],
  templateUrl: './device-management-add.component.html',
  styleUrl: './device-management-add.component.scss'
})
export class DeviceManagementAddComponent {
updatedevicemanagementFormGroup!:FormGroup;
  updateData:any;
 spinner1 = 'sp1';
  constructor(
      private formBuilder:FormBuilder,
 private deviceManagementService: DeviceManagementService,
      @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DeviceManagementAddComponent>){

    }
      ngOnInit(): void {

        this.updateData = this.data.rowData;
        console.log(">>>>>>>>>", this.updateData)
      this.createLoginForm();
      this.updatedevicemanagementFormGroup.get('feedType')?.valueChanges.subscribe(type => {
  if (type === 'file') {
    this.updatedevicemanagementFormGroup.get('streamingIpPort')?.reset('');
  } else if (type === 'streaming') {
    this.updatedevicemanagementFormGroup.get('frequencyinMin')?.reset('');
  }
})


  }
      createLoginForm() {
    this.updatedevicemanagementFormGroup = this.formBuilder.group({
      deviceName: [this.updateData.deviceName],
      feedFormat: [this.updateData.feedFormat],
      deviceType:[this.updateData.deviceType],
      feedType:[this.updateData.feedType],
      frequencyinMin:[this.updateData.frequencyMin],
      streamingIpPort:[this.updateData.streamingIpPort],
      deviceLocation:[this.updateData.deviceLocationIp],
      deviceStatus:[this.updateData.deviceStatus],


    });
  }
   get feedType() {
    return this.updatedevicemanagementFormGroup.get('feedType')?.value;
  }
  onUpdate() {

  let jsondata = {
    deviceName: this.updatedevicemanagementFormGroup.get('deviceName')?.value,
    deviceType: this.updatedevicemanagementFormGroup.get('deviceType')?.value,
    deviceLocationIp: this.updatedevicemanagementFormGroup.get('deviceLocation')?.value,
    feedFormat: this.updatedevicemanagementFormGroup.get('feedFormat')?.value,
    feedType: this.updatedevicemanagementFormGroup.get('feedType')?.value,
    frequencyMin: (this.updatedevicemanagementFormGroup.get('frequencyinMin')?.value || '').trim(),
    streaminIpPort: (this.updatedevicemanagementFormGroup.get('streamingIpPort')?.value || '').trim(),
    deviceStatus: this.updatedevicemanagementFormGroup.get('deviceStatus')?.value,
    deviceId:this.updateData.deviceId
  };

this.deviceManagementService
  .updateDeviceManagementData(jsondata)
  .subscribe({
    next: (res: any) => {
      console.log('response', res);

      if (res?.status === "true") {
        alert(res.message);
        this.dialogRef.close(res.status);
      }
    },
    error: (err) => {
      console.error('Update failed', err);
      alert('Update failed. Please try again.');
    }
  });


}

   goBack(){
    this.dialogRef.close();
  }
}
