import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CreditCardService {
  getDueAmount() {
    throw new Error('Method not implemented.');
  }

  private baseUrl = 'http://localhost:8080/credit-card/credit-card';

  constructor(private http: HttpClient) {}

  // 💳 PAY BILL (JSON RESPONSE ✅)
  payBill(amount: number) {
    return this.http.put<any>(
      `${this.baseUrl}/user/pay?amount=${amount}`,
      {} // empty body
    );
  }

  // 💳 MAKE TRANSACTION (TEXT RESPONSE ✅)
  makeTransaction(data: any) {
    return this.http.post(
      `${this.baseUrl}/user/transaction`,
      data,
      {
        responseType: 'text' as 'json'   // 🔥 VERY IMPORTANT FIX
      }
    );
  }

  // 📜 GET USER TRANSACTIONS
  getTransactions() {
    return this.http.get<any[]>(
      `${this.baseUrl}/user/transactions`
    );
  }

  // 📄 GET BILL
  getBill() {
    return this.http.get<any>(
      `${this.baseUrl}/user/bill`
    );
  }

  // 💳 GET CARDS
  getCards() {
    return this.http.get<any[]>(
      `${this.baseUrl}/user/cards`
    );
  }

  // 🧑‍💼 ADMIN TRANSACTIONS
  getAllTransactionsAdmin() {
    return this.http.get<any[]>(
      `${this.baseUrl}/admin/transactions`
    );
  }
  blockCard(id: number) {
  return this.http.post<any>(
    `${this.baseUrl}/admin/block/${id}`,
    {}
  );
}
unblockCard(id: number) {
  return this.http.post<any>(
    `${this.baseUrl}/admin/unblock/${id}`,
    {}
  );
}
// 🧑‍💼 MANAGER - GET PENDING CREDIT CARDS
getPendingCards() {
  return this.http.get<any[]>(
    `${this.baseUrl}/manager/pending`
  );
}
approveCard(id: number) {
  return this.http.post<any>(
    `${this.baseUrl}/manager/approve/${id}`,
    {}
  );
}
rejectCard(id: number) {
  return this.http.post<any>(
    `${this.baseUrl}/manager/reject/${id}`,
    {}
  );
}
// 🔐 SET CARD PIN
setPin(cardNumber: string, data: { pin: string; confirmPin: string }) {
  return this.http.post(
    `${this.baseUrl}/user/set-pin/${cardNumber}`,
    data,
    {
      responseType: 'text' as 'json' // returns "PIN created successfully"
    }
  );
}


 // 🆕 REQUEST CREDIT CARD
requestCard(type: string) {
  return this.http.post<any>(
    `${this.baseUrl}/user/request`,
    { type }
  );
}

}