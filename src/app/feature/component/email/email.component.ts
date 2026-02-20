import {
  Component, EventEmitter, Inject, OnInit, Output, Input,
  ViewChild, ElementRef
} from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { MatChipInput, MatChipInputEvent } from "@angular/material/chips";
import { MatAutocomplete, MatAutocompleteSelectedEvent } from "@angular/material/autocomplete";
import { map, Observable, startWith } from 'rxjs';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import * as XLSX from 'xlsx';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MATERIAL_IMPORTS } from '../../../shared/material/material.imports';
import { CommonModule } from '@angular/common';
import { TracerService } from '../../../core/services/tracer.service';

@Component({
  selector: 'app-email',
  standalone: true,
  imports: [...MATERIAL_IMPORTS, CommonModule],
  templateUrl: './email.component.html',
  styleUrl: './email.component.scss'
})
export class EmailComponent implements OnInit {

  @Input() itemData: any;
  @Input() emailBody: any;
  @Input() maildata: any;
  @Input() emailHedaer: string = '';
  @Input() subjectBody: string = '';
  @Input() intervalInDays: string = '';

  @ViewChild('to', { static: false }) to!: ElementRef;
  @ViewChild('cc', { static: false }) cc!: ElementRef;
  @ViewChild('subject', { static: false }) subject!: ElementRef;
  @ViewChild('body', { static: false }) body!: ElementRef;

  @Output() dialogClose = new EventEmitter();
  @Input() apiUrlToHit: string = '';
  @Input() status: string = '';
  @Input() cameFrom: any;
  @Output() actionCallBack = new EventEmitter();
  @Input() mailIndicator: boolean = false;

  arrayOfFilesToUpload: File[] = [];
  @ViewChild('chipInputRef') chipInputRef!: MatChipInput;

  @Input() formData: any;

  selectedToEmails: string[] = [];
  selectedCcEmails: string[] = [];

  @ViewChild('toEmailInput', { static: false }) toEmailInput!: ElementRef<HTMLInputElement>;
  @ViewChild('toAuto', { static: false }) toAuto!: MatAutocomplete;
  @ViewChild('ccEmailInput', { static: false }) ccEmailInput!: ElementRef<HTMLInputElement>;
  @ViewChild('ccAuto', { static: false }) ccAuto!: MatAutocomplete;

  visible = true;
  selectable = true;
  removable = true;
  separatorKeysCodes: number[] = [ENTER, COMMA];

  filteredToEmails!: Observable<string[]>;
  filteredCcEmails!: Observable<string[]>;

  toEmailCtrl = new FormControl();
  ccEmailCtrl = new FormControl();

  emails: string[] = [];

  showFileName: any;
  subjectValue: any;
  bodyValue: any;

  constructor(
    private dialogRef: MatDialogRef<EmailComponent>,
    private formBuilder: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private snackBar: MatSnackBar,
    private tracerService: TracerService,
    private router: Router
  ) { }

  ngOnInit() {
 
    console.log('Email dialog data:', this.data);


    const cameFrom = this.data?.cameFrom || '';
    this.showFileName = this.data?.fileName || cameFrom;

    this.subjectValue = this.data?.subjectBody || '';
    this.bodyValue = this.data?.emailBody || '';

    const sessionEmail = sessionStorage.getItem('emailId');

    if (this.data?.defaultEmail) {
      this.selectedToEmails = [this.data.defaultEmail];
    } else {
      this.selectedToEmails = sessionEmail ? [sessionEmail] : [];
    }

    this.getEmailList();

    this.filteredToEmails = this.toEmailCtrl.valueChanges.pipe(
      startWith(null),
      map((email: string | null) => email ? this._filter(email) : this.emails.slice())
    );

    this.filteredCcEmails = this.ccEmailCtrl.valueChanges.pipe(
      startWith(null),
      map((email: string | null) => email ? this._filter(email) : this.emails.slice())
    );


    if (this.data?.file && this.data?.fileName) {
      this.attachGeneratedFile(this.data.file, this.data.fileName);
    }
  }

  getEmailList() {
    this.tracerService.getAllEmails().subscribe({
      next: (data: any) => {

        this.emails = Array.isArray(data) ? data.map((m: any) => m.emailId) : [];
      },
      error: (err) => {
        console.error("Error fetching emails:", err);
      }
    });
  }

  remove(email: string, type: any): void {
    if (type === 'to') {
      const index = this.selectedToEmails.indexOf(email);
      if (index >= 0) this.selectedToEmails.splice(index, 1);
    } else if (type === 'cc') {
      const index = this.selectedCcEmails.indexOf(email);
      if (index >= 0) this.selectedCcEmails.splice(index, 1);
    }
  }

  addOnBlur(event: FocusEvent) {
    const target: HTMLElement = event.relatedTarget as HTMLElement;
    if (!target || target.tagName !== 'MAT-OPTION') {
      const matChipEvent: MatChipInputEvent = {
        input: this.toEmailInput.nativeElement,
        value: this.toEmailInput.nativeElement.value,
        chipInput: this.chipInputRef
      };
      this.addTo(matChipEvent, 'to');
    }
  }

  AddOnblur(event: FocusEvent) {
    const target: HTMLElement = event.relatedTarget as HTMLElement;
    if (!target || target.tagName !== 'MAT-OPTION') {
      const matChipEvent: MatChipInputEvent = {
        input: this.ccEmailInput.nativeElement,
        value: this.ccEmailInput.nativeElement.value,
        chipInput: this.chipInputRef
      };
      this.addTo(matChipEvent, 'cc');
    }
  }

  selected(event: MatAutocompleteSelectedEvent, type: any): void {
    if (type === 'to') {
      event.option.deselect();
      this.selectedToEmails.push(event.option.viewValue);
      this.toEmailInput.nativeElement.value = '';
      this.toEmailCtrl.setValue(null);
    } else if (type === 'cc') {
      event.option.deselect();
      this.selectedCcEmails.push(event.option.viewValue);
      this.ccEmailInput.nativeElement.value = '';
      this.ccEmailCtrl.setValue(null);
    }
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.emails.filter(email => email.toLowerCase().indexOf(filterValue) === 0);
  }

  addTo(event: MatChipInputEvent, type: any): void {
    const input = event.input;
    const value = event.value;

    if (type === 'to') {
      if ((value || '').trim()) {
        const isOptionSelected = this.toAuto?.options?.some(option => option.selected);
        if (!isOptionSelected) this.selectedToEmails.push(value.trim());
      }
      if (input) input.value = '';
      this.toEmailCtrl.setValue(null);
    } else if (type === 'cc') {
      if ((value || '').trim()) {
        const isOptionSelected = this.ccAuto?.options?.some(option => option.selected);
        if (!isOptionSelected) this.selectedCcEmails.push(value.trim());
      }
      if (input) input.value = '';
      this.ccEmailCtrl.setValue(null);
    }
  }

  handleFileInput(event: any) {
    const files = event.target.files;
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      const f = files.item(i);
      if (f) this.arrayOfFilesToUpload.push(f);
    }

    if (this.arrayOfFilesToUpload.length) {
      this.showFileName = this.arrayOfFilesToUpload[this.arrayOfFilesToUpload.length - 1].name;
    }
  }


  sendEmail() {

    if (this.selectedToEmails.length === 0) {
      this.snackBar.open('Please enter To email', 'close', { duration: 3000 });
      return;
    }

    const subjectValue = this.subject?.nativeElement?.value || this.data?.subjectBody || '';
    const bodyValue = this.body?.nativeElement?.value || this.data?.emailBody || '';

    if (!subjectValue.trim()) {
      this.snackBar.open('Please enter mail subject', 'close', { duration: 3000 });
      return;
    }
    if (!bodyValue.trim()) {
      this.snackBar.open('Please enter mail body', 'close', { duration: 3000 });
      return;
    }

    const emailTo = this.selectedToEmails.join(',');
    const emailCc = this.selectedCcEmails.join(',');

    const formData = new FormData();
    formData.append('to', emailTo);


    if (emailCc) formData.append('cc', emailCc);

    formData.append('subject', subjectValue);
    formData.append('body', bodyValue);

    this.arrayOfFilesToUpload.forEach((file) => {
      formData.append('file', file, file.name);

    });

    // Debug
    console.log('FormData being sent:');
    formData.forEach((v, k) => console.log(k, v));

  this.tracerService.sendEmailApiData(formData).subscribe({
  next: (resp: any) => {
    const code = resp?.status;

    if (code === 202) {
      this.snackBar.open('Mail queued successfully', 'close', { duration: 3000 });
    } else if (code === 200 || code === 201) {
      this.snackBar.open('Mail sent successfully', 'close', { duration: 3000 });
    } else {
      this.snackBar.open(`Mail not sent (HTTP ${code})`, 'close', { duration: 3000 });
    }

    this.dialogRef.close(resp?.body);
  },
  error: (error) => {
    console.error('Email sending error:', error);
    this.snackBar.open('Error sending email', 'close', { duration: 3000 });
    this.dialogRef.close();
  }
});


  }

  onClose() {
    this.dialogRef.close();
  }

  attachGeneratedFile(fileBlob: Blob, fileName: string) {
    const file = new File([fileBlob], fileName, { type: fileBlob.type || 'application/octet-stream' });
    this.arrayOfFilesToUpload.push(file);
    this.showFileName = fileName;
  }
}
