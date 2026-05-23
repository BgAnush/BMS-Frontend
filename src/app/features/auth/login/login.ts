import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  imports: [FormsModule, RouterLink, CommonModule]
})
export class LoginComponent {

  customerId = '';
  password = '';

  customerIdError = '';
  passwordError = '';

  loading = false;
  showPassword = false;
home: any;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

 validate(): boolean {

  this.customerIdError = '';
  this.passwordError = '';

  // =========================
  // CUSTOMER ID VALIDATION
  // =========================

  if (!this.customerId) {
    this.customerIdError = 'Customer ID is required';
  }
  else if (this.customerId.length !== 9) {
    this.customerIdError = 'Customer ID must be exactly 9 characters';
  }
  else if (
    !(
      this.customerId.startsWith('CUS') ||
      this.customerId.startsWith('ADM') ||
      this.customerId.startsWith('MNG')
    )
  ) {
    this.customerIdError =
      'Customer ID must start with CUS / ADM / MNG';
  }
  else if (!/^[A-Z0-9]+$/.test(this.customerId)) {
    this.customerIdError =
      'Customer ID must contain only uppercase letters and numbers';
  }

  // =========================
  // PASSWORD VALIDATION
  // =========================

  if (!this.password) {
    this.passwordError = 'Password is required';
  }
  else if (this.password.length < 8) {
    this.passwordError = 'Password must be at least 8 characters';
  }
  else if (!/[A-Z]/.test(this.password)) {
    this.passwordError = 'Password must contain at least 1 uppercase letter';
  }
  else if (!/[0-9]/.test(this.password)) {
    this.passwordError = 'Password must contain at least 1 number';
  }
  else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(this.password)) {
    this.passwordError = 'Password must contain at least 1 special character';
  }

  return !(this.customerIdError || this.passwordError);
}

  login() {
    if (!this.validate()) return;

    this.loading = true;

    this.authService.login({
      customerId: this.customerId,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.passwordError = 'Invalid customer ID or password';
      }
    });
  }
}