import { SummaryService } from './../../../../core/services/summary.service';
import { Component, AfterViewInit, OnInit } from '@angular/core';
import { Chart } from 'chart.js/auto';
@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [],
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.scss'
})
export class SummaryComponent implements OnInit, AfterViewInit{
reportNames: string[] = [];

  constructor(private summaryService: SummaryService) {}

  ngOnInit(): void {
    this.loadReportList();
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  loadReportList() {
  this.summaryService.getVpmnCountries().subscribe({
    next: (countries: string[]) => {
      this.reportNames = countries;
      console.log('VPMN Countries:', this.reportNames);
    },
    error: (err) => {
      console.error('Failed to load countries', err);
    }
  });
}


  renderChart() {
    new Chart("analyticsChart", {
      type: 'line',
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [{
          label: 'Visits',
          data: [300, 450, 320, 550, 600, 700],
          fill: true,
          borderWidth: 3,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}
