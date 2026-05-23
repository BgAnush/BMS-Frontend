import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'warning'|'info'; // Added warning type
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  private toastSubject = new Subject<Toast | null>();
  toastState$ = this.toastSubject.asObservable();

  private timeoutId: any;

  /**
   * @param message The text to display
   * @param type success, error, or warning
   * @param duration time in ms (default is 3000)
   */
  show(message: string, type: 'success' | 'error' | 'warning'|'info' = 'success', duration: number = 3000): void {
    
    // 1. Clear any existing timer to prevent premature hiding
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    // 2. Clear current toast to trigger animation reset
    this.toastSubject.next(null); 

    // 3. Emit the new toast
    setTimeout(() => {
      this.toastSubject.next({ message, type });
    }, 10); // Small delay to ensure the DOM registers the change

    // 4. Set the auto-hide timer based on the duration parameter
    this.timeoutId = setTimeout(() => {
      this.toastSubject.next(null);
      this.timeoutId = null;
    }, duration);
  }
}