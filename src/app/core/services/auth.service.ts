import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';

interface JwtPayload {
  sub: string;
  profileId: number;
  role: string;
  iat: number;
  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8080/auth/auth';
  private logoutTimer: any;

  constructor(private http: HttpClient, private router: Router) {}

  // =========================
  // LOGIN
  // =========================
  login(data: { customerId: string, password: string }) {
    return this.http.post(`${this.baseUrl}/login`, data, {
      responseType: 'text'
    }).pipe(
      tap(token => {
        sessionStorage.setItem('token', token);
        const decoded = jwtDecode<JwtPayload>(token);
        sessionStorage.setItem('role', decoded.role);
        sessionStorage.setItem('profileId', decoded.profileId.toString());

        const expiryTime = decoded.exp * 1000;
        sessionStorage.setItem('expiry', expiryTime.toString());

        this.startAutoLogout(expiryTime);
        this.navigateByRole(decoded.role);
      })
    );
  }

  private navigateByRole(role: string) {
    switch (role) {
      case 'ADMIN': this.router.navigate(['/admin-dashboard']); break;
      case 'MANAGER': this.router.navigate(['/manager-dashboard']); break;
      case 'USER': this.router.navigate(['/user-dashboard']); break;
      default: this.router.navigate(['/login']);
    }
  }

  // =========================
  // REGISTRATION METHODS
  // =========================
  // Standard User Registration
  register(formData: FormData) {
    return this.http.post(`${this.baseUrl}/user/register`, formData, { 
      responseType: 'text' 
    });
  }

  // Admin/Manager Registration
  AdminRegister(formData: FormData) {
    return this.http.post(`${this.baseUrl}/admin/register`, formData, { 
      responseType: 'text' 
    });
  }

  // =========================
  // AUTH UTILS
  // =========================
  logout() {
    sessionStorage.clear();
    if (this.logoutTimer) clearTimeout(this.logoutTimer);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    const token = sessionStorage.getItem('token');
    const expiry = sessionStorage.getItem('expiry');
    return (token && expiry) ? Date.now() < Number(expiry) : false;
  }

  startAutoLogout(expiryTime: number) {
    const timeout = expiryTime - Date.now();
    if (this.logoutTimer) clearTimeout(this.logoutTimer);
    this.logoutTimer = setTimeout(() => {
      alert('Session expired! Please login again.');
      this.logout();
    }, timeout);
  }

  getRole(): string | null { return sessionStorage.getItem('role'); }
  getToken(): string | null { return sessionStorage.getItem('token'); }
}