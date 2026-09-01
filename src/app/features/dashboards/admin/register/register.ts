import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/toast/toast.service';

@Component({
  selector: 'app-admin-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class AdminRegister {

  // FORM
  email = '';
  password = '';
  fullName = '';
  mobileNumber = '';
  gender = '';
  address = '';
  about = '';
  dateOfBirth = '';
  role: 'ADMIN' | 'MANAGER' |'USER'= 'USER';

  // FILE
  selectedFile: File | null = null;
  imageName = '';

  // UI
  loading = false;
  showPassword = false;

  customerId: string | null = null;

  // ERRORS
  emailError = '';
  passwordError = '';
  fullNameError = '';
  mobileError = '';
  addressError = '';
  genderError = '';
  dobError = '';
  imageError = '';
 roleError='';
  // PASSWORD STRENGTH
  strengthText = '';
  strengthClass = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  // FILE
  onFileSelect(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.imageError = 'Image must be under 5MB';
      this.selectedFile = null;
      return;
    }

    this.selectedFile = file;
    this.imageError = '';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // PASSWORD STRENGTH
  checkStrength() {
    const pwd = this.password;

    let strength = 0;

    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[!@#$%^&*]/.test(pwd)) strength++;

    if (strength <= 2) {
      this.strengthText = 'Weak';
      this.strengthClass = 'weak';
    } else if (strength === 3 || strength === 4) {
      this.strengthText = 'Medium';
      this.strengthClass = 'medium';
    } else {
      this.strengthText = 'Strong';
      this.strengthClass = 'strong';
    }
  }

  // VALIDATION
  validateForm(): boolean {
    let valid = true;

    this.emailError = this.passwordError = this.fullNameError =
    this.mobileError = this.addressError = this.genderError =
    this.dobError = this.imageError = '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.emailError = 'Invalid email';
      valid = false;
    }

    if (!this.password || this.password.length < 8) {
      this.passwordError = 'Password min 8 characters';
      valid = false;
    }

    if (!this.fullName.trim()) {
      this.fullNameError = 'Full name required';
      valid = false;
    }

    if (!/^[6-9]\d{9}$/.test(this.mobileNumber)) {
      this.mobileError = 'Invalid mobile number';
      valid = false;
    }

    if (!this.gender) {
      this.genderError = 'Gender required';
      valid = false;
    }

    if (!this.address.trim()) {
      this.addressError = 'Address required';
      valid = false;
    }

    if (!this.dateOfBirth) {
      this.dobError = 'DOB required';
      valid = false;
    }

    if (!this.selectedFile) {
      this.imageError = 'Image required';
      valid = false;
    }

    return valid;
  }

  // REGISTER
  register() {
    if (!this.validateForm()) {
      this.toast.show('Fix form errors before submitting', 'warning');
      return;
    }

    this.loading = true;

    const formData = new FormData();
    formData.append('email', this.email);
    formData.append('password', this.password);
    formData.append('fullName', this.fullName);
    formData.append('mobileNumber', this.mobileNumber);
    formData.append('gender', this.gender);
    formData.append('address', this.address);
    formData.append('about', this.about || '');
    formData.append('dateOfBirth', this.dateOfBirth);
    formData.append('role', this.role);

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

   this.authService.AdminRegister(formData).subscribe({
  next: (res: any) => {
    this.loading = false;

    const text = typeof res === 'string' ? res : JSON.stringify(res);
    const match = text.match(/(ADM|MNG|CUS)[A-Z0-9]+/);

    if (match) {
      this.customerId = match[0];
      localStorage.setItem('customerId', this.customerId);

      // MAIN SUCCESS TOAST
      this.toast.show(
        `${this.role} account created successfully`,
        'success',
        3000
      );

      // ID TOAST (LONG DURATION)
      this.toast.show(
        `Customer ID: ${this.customerId} (Please note it down)`,
        'info',
        8000 
      );

      setTimeout(() => {
        this.resetForm();
        this.router.navigate(['/admin-dashboard/users']);
      }, 3000);

    } else {
      this.toast.show(
        'Account created but ID not returned',
        'warning',
        5000
      );

      setTimeout(() => {
        this.router.navigate(['/admin-dashboard/users']);
      }, 2000);
    }
  },

  error: (err) => {
    this.loading = false;

    this.toast.show(
      'Registration failed (email or mobile may already exist)',
      'error',
      5000
    );
  }
});
  }

  // RESET
  resetForm() {
    this.email = '';
    this.password = '';
    this.fullName = '';
    this.mobileNumber = '';
    this.gender = '';
    this.address = '';
    this.about = '';
    this.dateOfBirth = '';
    this.role = 'ADMIN';
    this.selectedFile = null;
    this.imageName = '';
    this.customerId = null;
    this.strengthText = '';
    this.strengthClass = '';
  }
}