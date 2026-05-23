import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from '../../../../../core/services/account.service';
import { Observable, of } from 'rxjs';
import { map, switchMap, tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './account.html',
  styleUrl: './account.css'
})
export class AccountComponent implements OnInit {
  
  accounts$!: Observable<any[]>;
  loading = false;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private service: AccountService
  ) {}

  ngOnInit(): void {
    this.accounts$ = this.route.paramMap.pipe(
      map(params => params.get('userId')),
      switchMap(userId => {
        // Validation check
        if (!userId || userId === ':userId') {
          return of([]);
        }

        this.loading = true;
        this.errorMsg = '';
        
        return this.service.getAccountsByUser(Number(userId)).pipe(
          tap(() => this.loading = false),
          catchError(err => {
            this.loading = false;
            this.errorMsg = 'Failed to load accounts. Please try again.';
            console.error(err);
            return of([]);
          })
        );
      })
    );
  }
}