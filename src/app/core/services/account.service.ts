import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  

  private baseUrl = 'http://localhost:8080/accounts/accounts';

  constructor(private http: HttpClient) {}
getMyAccount(): Observable<any> {
  return this.http.get(`${this.baseUrl}/user/me`);
}
  // 📌 Get all accounts (ADMIN)
  getAllAccounts(): Observable<any> {
    return this.http.get(`${this.baseUrl}/admin`);
  }

  // 📌 Get account by number
  getAccount(accountNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/admin/user/${accountNumber}`);
  }

  // 📌 Create account
  createAccount(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/admin`, data);
  }

  // 📌 Update account
  updateAccount(accountNumber: string, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/admin/${accountNumber}`, data);
  }

  // 📌 Delete account
  deleteAccount(accountNumber: string): Observable<String> {
    return this.http.delete(`${this.baseUrl}/admin/${accountNumber}`,{
      responseType:'text'
    });
  }
 getAccountsByUser(userId: number) {
  return this.http.get<any[]>(
    `${this.baseUrl}/manager/user/${userId}`
  );
}
}