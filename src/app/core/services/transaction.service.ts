import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  
  // Adjusted to match your @RequestMapping("/transactions")
  private baseUrl = 'http://localhost:8080/transactions/transactions';

  constructor(private http: HttpClient) {}

  // Helper to create headers (If you don't have an Interceptor doing this)
  private getHeaders(): HttpHeaders {
    const userId = sessionStorage.getItem('userId') || '-1'; // Or wherever you store the ID
    return new HttpHeaders({
      'X-User-Id': userId,
      'Content-Type': 'application/json'
    });
  }

  // --- USER ENDPOINTS ---

  getMyTransactions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/me`, { headers: this.getHeaders() });
  }

  deposit(amount: number): Observable<string> {
    // Matches your DepositeDTO (amount)
    return this.http.post(`${this.baseUrl}/user/deposit`, 
      { amount }, 
      { headers: this.getHeaders(), responseType: 'text' }
    );
  }

  withdraw(amount: number): Observable<string> {
    // Matches your DepositeDTO (amount)
    return this.http.post(`${this.baseUrl}/user/withdraw`, 
      { amount }, 
      { headers: this.getHeaders(), responseType: 'text' }
    );
  }

  transfer(targetAccountNumber: string, amount: number): Observable<string> {
    // Matches your TransactionRequestDTO (targetAccountNumber, amount)
    return this.http.post(`${this.baseUrl}/user/transfer`, 
      { targetAccountNumber, amount }, 
      { headers: this.getHeaders(), responseType: 'text' }
    );
  }

  // --- ADMIN ENDPOINTS ---

  // GET /transactions/admin
  getAllTransactions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin`, { headers: this.getHeaders() });
  }

  // GET /transactions/admin/{accountNumber}
  getTransactionsByAccount(accountNumber: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin/${accountNumber}`, { headers: this.getHeaders() });
  }
}