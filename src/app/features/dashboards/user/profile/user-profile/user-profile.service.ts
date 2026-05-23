import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserProfile {
  profileId: number;
  customerId: string;
  fullName: string;
  emailId: string;
  mobileNumber: string;
  gender: string;
  address: string;
  about: string;
  dateOfBirth: string;
  accountNumber: number;
  image: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {

  private baseUrl = 'http://localhost:8080/users/users';

  constructor(private http: HttpClient) {}

  // =========================
  // GET MY PROFILE
  // =========================
  getMyProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/me`);
  }

  // =========================
  // UPDATE MY PROFILE
  // =========================
  updateMyProfile(data: Partial<UserProfile>): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.baseUrl}/me`, data);
  }
}