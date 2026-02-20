import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class NavigationService {

   private textSubject: BehaviorSubject<string> = new BehaviorSubject<string>(sessionStorage.getItem('activeItem') || 'Summary');
  public text$: Observable<string> = this.textSubject.asObservable();

  constructor() { }

  updateText(newText: string): void {
    this.textSubject.next(newText);
    sessionStorage.setItem('activeItem', newText);
  }
}
