import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { LoanService } from '../../../../core/services/loan.service';
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent {

  constructor(private router: Router,
    private loanService : LoanService
  ) {}

  logout() {
    // 🧹 Clear session storage
    sessionStorage.clear();

    // (optional) also clear localStorage if you use it
    localStorage.clear();

    // 🚪 redirect to login page
    this.router.navigate(['/login']);
  }
  loadAllLoans() {
  this.loanService.getAllLoans().subscribe(res => {
    console.log(res);
  });
}

deleteLoan(loanNumber: string) {
  this.loanService.deleteLoan(loanNumber).subscribe();
}

loadAllEmis() {
  this.loanService.getAllEmis().subscribe(res => {
    console.log(res);
  });
}
}