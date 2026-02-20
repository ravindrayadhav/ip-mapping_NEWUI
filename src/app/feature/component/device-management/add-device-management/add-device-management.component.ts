import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MATERIAL_IMPORTS } from '../../../../shared/material/material.imports';
import { CommonModule } from '@angular/common';
import { DeviceManagementTableComponent } from '../device-management-table/device-management-table.component';
import { DynamicFilterComponent } from '../../../../shared/dynamic-filter/dynamic-filter.component';
import { DeviceManagementService } from '../../../../core/services/devicemanagement.service';

@Component({
  selector: 'app-add-device-management',
  standalone: true,
   imports: [DynamicFilterComponent, ...MATERIAL_IMPORTS, CommonModule, DeviceManagementTableComponent],
  templateUrl: './add-device-management.component.html',
  styleUrl: './add-device-management.component.scss'
})
export class AddDeviceManagementComponent {
devicemanagementFormGroup !: FormGroup;
  constructor(
      private formBuilder:FormBuilder,
       private deviceService: DeviceManagementService,
    private dialogRef: MatDialogRef<AddDeviceManagementComponent>){

    }
      ngOnInit(): void {
        this.createLoginForm();
        let previousFeedType = this.devicemanagementFormGroup.get('feedType')?.value;

    this.devicemanagementFormGroup.get('feedType')?.valueChanges.subscribe(value => {
      if (value !== previousFeedType) {
        if (value === 'file') {
          this.devicemanagementFormGroup.get('streamingIpPort')?.reset('');
        }
        else if (value === 'streaming') {
          this.devicemanagementFormGroup.get('frequencyinMin')?.reset('');
        }
        previousFeedType = value;
      }
      })
    }
 createLoginForm() {
    this.devicemanagementFormGroup = this.formBuilder.group({
      deviceName: [''],
      feedFormat: [''],
      deviceType: [''],
      feedType: ['file'],
      frequencyinMin: [''],
      streamingIpPort: [''],
      deviceLocation: [''],
      deviceStatus: [''],


    });
  }
   goBack(){
    this.dialogRef.close();
  }
   get feedType() {
    return this.devicemanagementFormGroup.get('feedType')?.value;
  }
  OnAdd(){

    let jsondata = {
      deviceName: this.devicemanagementFormGroup.get('deviceName')?.value,
      deviceType: this.devicemanagementFormGroup.get('deviceType')?.value,
      deviceLocationIp: this.devicemanagementFormGroup.get('deviceLocation')?.value,
      feedFormat: this.devicemanagementFormGroup.get('feedFormat')?.value,
      feedType: this.devicemanagementFormGroup.get('feedType')?.value,
      frequencyMin: (this.devicemanagementFormGroup.get('frequencyinMin')?.value || '').trim(),
      streaminIpPort: (this.devicemanagementFormGroup.get('streamingIpPort')?.value || '').trim(),
      deviceStatus: this.devicemanagementFormGroup.get('deviceStatus')?.value
    };

   this.deviceService.addDeviceManagementData(jsondata)
  .subscribe({
    next: (res: any) => {
      console.log("response", res);

      if (res.status == "true") {
        alert("Added Successfully");
        this.dialogRef.close(res.status);
      }
    },
    error: (err) => {
      console.error("API Error", err);
      alert("Something went wrong!");
    }
  });



  }
    OnReset() {

    this.devicemanagementFormGroup.reset({
      deviceName: '',
      feedFormat: '',
      deviceType: '',
      feedType: 'file',
      frequencyinMin: '',
      streamingIpPort: '',
      deviceLocation: '',
      deviceStatus: '',
    });


  }
}
