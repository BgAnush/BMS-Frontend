import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoanService {

  private BASE_URL = 'http://localhost:8080/loan/loan';

  constructor(private http: HttpClient) {}

// ================= USER APIs =================

applyLoan(data: any): Observable<any> {
  return this.http.post(`${this.BASE_URL}/user/apply`, data);
}

getMyLoans(): Observable<any> {
  return this.http.get(`${this.BASE_URL}/user/my-loans`);
}

closeLoan(loanNumber: string): Observable<any> {
  return this.http.put(`${this.BASE_URL}/user/close/${loanNumber}`, {},
    {
      responseType:'text'
    }
  );
}

payEmi(loanNumber: string, emiNumber: number): Observable<any> {
  return this.http.post(
    `${this.BASE_URL}/emi/user/pay/${loanNumber}/${emiNumber}`,
    {}
  );
}

// ✅ FIXED NAME (important)
getUserEmis(loanNumber: string): Observable<any> {
  return this.http.get(`${this.BASE_URL}/emi/user/${loanNumber}`);
}

getCurrentEmis(): Observable<any> {
  return this.http.get(`${this.BASE_URL}/emi/user/current`);
}

  // ================= MANAGER APIs =================

  getPendingLoans(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/manager/pending`);
  }

  approveLoan(loanNumber: string): Observable<any> {
    return this.http.put(`${this.BASE_URL}/manager/approve/${loanNumber}`, {});
  }

  rejectLoan(loanNumber: string): Observable<any> {
    return this.http.put(`${this.BASE_URL}/manager/reject/${loanNumber}`, {});
  }

  // ================= ADMIN APIs =================

  getAllLoans(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/admin/all`);
  }

  deleteLoan(loanNumber: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/admin/delete/${loanNumber}`);
  }

  getAllEmis(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/emi/admin/all`);
  }
}