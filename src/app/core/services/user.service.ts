import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
private accountBaseUrl = 'http://localhost:8080/accounts/accounts';
  private baseUrl = 'http://localhost:8080/users/users';

  private usersCache: any[] | null = null;

  constructor(private http: HttpClient) {}

  getAllUsers(forceRefresh: boolean = false): Observable<any[]> {

    if (this.usersCache && !forceRefresh) {
      return of(this.usersCache);
    }

    return this.http.get<any[]>(`${this.baseUrl}/admin/all`).pipe(
      tap(data => this.usersCache = data)
    );
  }

  refreshUsers() {
    this.usersCache = null;
  }

  getUserById(id: number) {
    return this.http.get(`${this.baseUrl}/admin/${id}`);
  }

  updateUser(id: number, data: any) {
    return this.http.patch(`${this.baseUrl}/admin/${id}`, data).pipe(
      tap(() => this.refreshUsers()) // 🔥 important
    );
  }

  deleteUser(id: number) {
  return this.http.delete(`${this.baseUrl}/admin/${id}`).pipe(
    tap(() => {
      this.usersCache = null; // clear cache
    })
  );
}
 getMyAccount(): Observable<any> {
    return this.http.get(`${this.accountBaseUrl}/user/me`);
  }
}