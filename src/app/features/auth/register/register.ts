import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/toast/toast.service'; 

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {

  // FORM FIELDS
  email = '';
  password = '';
  fullName = '';
  mobileNumber = '';
  gender = '';
  address = '';
  about = '';
  dateOfBirth = '';

  // FILE
  selectedFile: File | null = null;
  imageName = '';

  // UI STATE
  showPassword = false;
  loading = false;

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

  constructor(
    private authService: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  // FILE HANDLER
  onFileSelect(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.selectedFile = file;
      this.imageName = file.name;
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // VALIDATIONS
  private isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidPhone(phone: string) {
    return /^[6-9]\d{9}$/.test(phone);
  }

  private isStrongPassword(password: string) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/.test(password);
  }

  checkStrength(): string {
    const password = this.password;

    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*]/.test(password)) strength++;

    if (strength <= 2) return 'Weak';
    if (strength === 3 || strength === 4) return 'Medium';
    return 'Strong';
  }

  // FORM VALIDATION
  validateForm(): boolean {
    let valid = true;

    this.emailError = '';
    this.passwordError = '';
    this.fullNameError = '';
    this.mobileError = '';
    this.addressError = '';
    this.genderError = '';
    this.dobError = '';
    this.imageError = '';

    if (!this.email || !this.isValidEmail(this.email)) {
      this.emailError = 'Valid email required';
      valid = false;
    }

    if (!this.password || !this.isStrongPassword(this.password)) {
      this.passwordError = 'Strong password required';
      valid = false;
    }

    if (!this.fullName) {
      this.fullNameError = 'Full name required';
      valid = false;
    }

    if (!this.mobileNumber || !this.isValidPhone(this.mobileNumber)) {
      this.mobileError = 'Invalid mobile number';
      valid = false;
    }

    if (!this.address) {
      this.addressError = 'Address required';
      valid = false;
    }

    if (!this.gender) {
      this.genderError = 'Gender required';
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

  // REGISTER API
  register() {
    if (!this.validateForm()) return;

    this.loading = true;

    const formData = new FormData();
    formData.append('email', this.email);
    formData.append('password', this.password);
    formData.append('fullName', this.fullName);
    formData.append('mobileNumber', this.mobileNumber);
    formData.append('address', this.address);
    formData.append('gender', this.gender);
    formData.append('about', this.about || '');
    formData.append('dateOfBirth', this.dateOfBirth);

    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    }

    this.authService.register(formData).subscribe({
      next: (res: string) => {
        this.loading = false;

        console.log('RAW RESPONSE:', res);

        const match = res.match(/CUS[A-Z0-9]+/);
        this.customerId = match ? match[0] : null;

        if (this.customerId) {
          localStorage.setItem('customerId', this.customerId);

          this.toast.show(
            `Account Created! ID: ${this.customerId}`,
            'success'
          );

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 1500);
        } else {
          this.toast.show('Account created but ID not found', 'warning');
        }
      },

      error: (err) => {
        this.loading = false;
        console.error(err);

        this.toast.show('Registration failed!', 'error');
      }
    });
  }
}