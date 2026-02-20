import { Component } from '@angular/core';
import { DynamicFilterComponent } from '../../../../shared/dynamic-filter/dynamic-filter.component';

@Component({
  selector: 'app-business-dashboard',
  standalone: true,
  imports: [DynamicFilterComponent],
  templateUrl: './business-dashboard.component.html',
  styleUrl: './business-dashboard.component.scss'
})
export class BusinessDashboardComponent {





onSearch(filters: any) {}

 onReset() {}



}
