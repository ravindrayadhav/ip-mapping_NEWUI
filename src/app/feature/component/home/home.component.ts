import { Component, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

type HomeCard = {
  title: string;
  description: string;
  url: string;
  image?: string;
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']   // ✅ FIXED
})
export class HomeComponent  {

  @ViewChild('homeContainer') homeContainer!: ElementRef;

  roles: any[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    const storedRoles = sessionStorage.getItem('ecowas_user_roles');
    this.roles = storedRoles ? JSON.parse(storedRoles) : [];
    console.log('✅ roles from session:', this.roles);
  }



  getCards(role: any): HomeCard[] {
    const cards: HomeCard[] = [];

    (role?.children || []).forEach((collapse: any) => {
      (collapse?.children || []).forEach((item: any) => {
        cards.push({
          title: item?.title ?? '',
          url: item?.url ?? '',
          description: role?.description ?? '',
          image: role?.icon ?? ''
        });
      });
    });

    return cards;
  }

  navigate(card: HomeCard): void {
    if (!card?.url) {
      console.warn('❌ No URL found for card:', card);
      return;
    }

    console.log('✅ Navigating to:', card.url);

    localStorage.setItem('selectedMenuLabel', card.title);

    this.router.navigateByUrl(card.url).catch(err => {
      console.error('❌ Navigation failed:', err);
    });
  }
}
