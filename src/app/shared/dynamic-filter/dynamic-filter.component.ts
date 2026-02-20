import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MATERIAL_IMPORTS } from '../material/material.imports';
import { DynamicFilterServiceService } from '../../core/services/dynamic-filter-service.service';

@Component({
  selector: 'app-dynamic-filter',
  standalone: true,
  imports: [...MATERIAL_IMPORTS, CommonModule],
  templateUrl: './dynamic-filter.component.html',
  styleUrl: './dynamic-filter.component.scss'
})
export class DynamicFilterComponent {
  dynamicFilterFormGroup!: FormGroup;
  originatingIpList: string[] = [];

  @Output() searchEvent = new EventEmitter<any>();
  @Output() resetFilters = new EventEmitter<void>();

  @Input() isIMEIMSISDNRequired: boolean = true;
  @Input() isOriginatingType: boolean = true;
  @Input() isPrivateIPAddressPort: boolean = true;
  @Input() isDestinationIPPortandURL: boolean = true;
  @Input() isRATType: boolean = true;
  @Input() isTranslatedIPAddressPort: boolean = true;
  @Input() isStartDateTimetracer: boolean = true;
  @Input() isEndDateTimetracer: boolean = true;
  @Input() isDeviceName: boolean = true;
  @Input() isDeviceType: boolean = true;
  @Input() isDeviceLocationIp: boolean = true;
  @Input() isStartDatebusiness: boolean = true;
  @Input() isEndDatebusiness: boolean = true;
  @Input() isFileBasestreaming: boolean = true;
  @Input() isDevicestatus: boolean = true;
  @Input() isFeedformat:boolean=true;
  private defaultOrigin = 'CGNAT';

  constructor(
    private fb: FormBuilder,
    private dynamicFilterService: DynamicFilterServiceService
  ) {}

  ngOnInit(): void {
    this.createForm();
  }

  private getDefaultFormValue() {
    const now = new Date();

    const start = new Date(now);
    start.setMinutes(start.getMinutes() - 15);

    const end = new Date(now);
    end.setMinutes(end.getMinutes() + 15);

    const formatDate = (d: Date) => d.toISOString().split('T')[0];
    const formatTime = (d: Date) => d.toTimeString().substring(0, 5); // HH:mm

    return {
      destinationType: 'ip',
      subidentity: 'MSISDN',
      identityValue: '',

      origin: this.defaultOrigin,
      originatingIp: '',

      ratType: '',
      privateIp: '',
      privatePort: '',

      destinationIp: '',
      destinationPort: '',
      destinationUrl: '',

      translatedIp: '',
      translatedPort: '',

      deviceName: '',
      feedFormat: '',
      deviceType: '',

      feedType: 'file',
      frequencyinMin: '',
      streamingIpPort: '',

      deviceLocation: '',
      deviceStatus: '',

      startDate: formatDate(now),
      startTime: formatTime(start),
      endDate: formatDate(now),
      endTime: formatTime(end),
    };
  }

  createForm() {
    this.dynamicFilterFormGroup = this.fb.group(this.getDefaultFormValue());


    this.dynamicFilterFormGroup.get('destinationType')?.valueChanges.subscribe((type) => {
      if (type === 'ip') {
        this.dynamicFilterFormGroup.patchValue({ destinationUrl: '' });
      } else if (type === 'url') {
        this.dynamicFilterFormGroup.patchValue({ destinationIp: '', destinationPort: '' });
      }
    });


    this.defaultonOrigin(this.defaultOrigin);
  }

  get feedType() {
    return this.dynamicFilterFormGroup.get('feedType')?.value;
  }

  onOriginChange(event: any) {
    const selectedOrigin = event.target.value;
    if (selectedOrigin) this.fetchOriginIps(selectedOrigin);
    else this.originatingIpList = [];
  }

  defaultonOrigin(item: any) {
    if (item) this.fetchOriginIps(item);
    else this.originatingIpList = [];
  }

  fetchOriginIps(originType: string): void {
    if (!originType) {
      this.originatingIpList = [];
      return;
    }

    this.dynamicFilterService.getOriginatingIps(originType).subscribe({
      next: (res: any[]) => {
        this.originatingIpList = Array.isArray(res)
          ? res.map(item => item['Originating IP']).filter(Boolean)
          : [];
      },
      error: (err) => {
        console.error('Error fetching IPs:', err);
        this.originatingIpList = [];
      }
    });
  }

  setIp(value: string) {
    this.dynamicFilterFormGroup.patchValue({ originatingIp: value });
  }

  // ✅ SEARCH
  onFilters() {

    this.dynamicFilterFormGroup.markAllAsTouched();



    const payload = this.buildPayloadForSearch();
    this.searchEvent.emit(payload);
  }

  // ✅ RESET
  onResetClick() {

    const defaults = this.getDefaultFormValue();
    this.dynamicFilterFormGroup.reset(defaults);


    this.originatingIpList = [];
    this.fetchOriginIps(defaults.origin);


    this.resetFilters.emit();
  }


  private buildPayloadForSearch() {
    const v = this.dynamicFilterFormGroup.getRawValue();


    const startDateTime = v.startDate && v.startTime ? `${v.startDate} ${v.startTime}` : '';
    const endDateTime = v.endDate && v.endTime ? `${v.endDate} ${v.endTime}` : '';

    return {
      ...v,
      startDateTime,
      endDateTime,

      destination:
        v.destinationType === 'ip'
          ? { type: 'ip', ip: v.destinationIp, port: v.destinationPort }
          : { type: 'url', url: v.destinationUrl },
    };
  }
}
