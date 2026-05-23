import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../../core/services/user.service';
import { finalize, map, take } from 'rxjs/operators';

interface User {
  profileId: number;
  fullName: string;
  emailId: string;
  mobileNumber: string;
  status: string;
  joinDate: string;
  avatar?: string;
}

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.html',
  styleUrls: ['./user-list.css']
})
export class UserList implements OnInit {
  users: User[] = [];
  loading = false;
  searchTerm = '';
  filterStatus = 'all';
  selectedUser: User | null = null;
  showUserModal = false;
  toast = { message: '', type: '', visible: false };

  constructor(
    private service: UserService, 
    private router: Router,
    private cdr: ChangeDetectorRef // Added for forced refresh
  ) {}

  ngOnInit(): void {
    // Initial load - called immediately on component mount
    this.loadUsers();
  }

  /**
   * 📥 Optimized Loader
   * Uses finalize to ensure loading is turned off and cdr to force UI update
   */
  loadUsers(forceRefresh: boolean = false) {
  this.loading = true;
  
  this.service.getAllUsers(forceRefresh).pipe(
    take(1),
    map((res: any) => { // Cast 'res' to 'any' here to allow .data, .users, etc.
      // We look for the array in all common locations
      let rawData: any[] = [];

      if (Array.isArray(res)) {
        rawData = res;
      } else if (res) {
        // Use bracket notation or cast to access potential nested arrays
        rawData = res.data || res.users || res.content || res.items || [];
      }

      return rawData.map((user: any) => this.mapUser(user));
    }),
    finalize(() => {
      this.loading = false;
      this.cdr.detectChanges(); 
    })
  ).subscribe({
    next: (mappedData) => {
      this.users = mappedData;
      // If data is still empty after mapping, show a hint
      if (this.users.length === 0) {
        console.warn('API returned success but the user array is empty.');
      }
    },
    error: (err) => {
      console.error('API Error:', err);
      this.showToast('Could not load users', 'error');
    }
  });
}
viewUserDetails(userId: number) {
  // Navigate to user details page with the user ID
  this.router.navigate(['/admin-dashboard/users', userId]);
}
  /**
   * 🗑️ Optimistic Delete
   * Updates UI immediately, syncs with server in background
   */
  deleteUser(id: number) {
    if (!confirm("Delete this user?")) return;

    const previousUsers = [...this.users];
    this.users = this.users.filter(u => u.profileId !== id);
    this.showToast('Deleting...', 'success');

    this.service.deleteUser(id).pipe(take(1)).subscribe({
      next: () => this.showToast('User deleted permanently', 'success'),
      error: () => {
        this.users = previousUsers;
        this.showToast('Delete failed. User restored.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  // 🔍 Performance Optimized Filter Getter
  get filteredUsers(): User[] {
    const term = this.searchTerm.toLowerCase().trim();
    if (!this.users.length) return [];

    return this.users.filter(user => {
      const matchesStatus = this.filterStatus === 'all' || 
                            user.status?.toLowerCase() === this.filterStatus.toLowerCase();
      if (!matchesStatus) return false;
      if (!term) return true;

      return (
        user.fullName?.toLowerCase().includes(term) ||
        user.emailId?.toLowerCase().includes(term) ||
        user.mobileNumber?.toString().includes(term) ||
        user.profileId?.toString().includes(term)
      );
    });
  }

  // 🔄 UI Event Handlers
  refreshUsers() {
    this.showToast('Refreshing list...', 'success');
    this.loadUsers(true);
  }

  setStatusFilter(status: string) { 
    this.filterStatus = status; 
  }

  viewUser(id: number) {
    this.selectedUser = this.users.find(u => u.profileId === id) || null;
    this.showUserModal = true;
  }

  closeModal() { this.showUserModal = false; }

  editUser(id: number | undefined) {
    if (id) this.router.navigate(['/admin-dashboard/update-user', id]);
  }

  // 🛠️ Internal Mappers
  private mapUser(user: any): User {
    const name = user.fullName || user.name || 'Anonymous';
    return {
      profileId: Number(user.profileId || user.id || 0),
      fullName: name,
      emailId: user.emailId || user.email || 'N/A',
      mobileNumber: user.mobileNumber || user.phone || 'N/A',
      status: user.status || 'ACTIVE',
      joinDate: user.joinDate || new Date().toISOString(),
      avatar: this.generateInitials(name)
    };
  }

  private showToast(msg: string, type: 'success' | 'error') {
    this.toast = { message: msg, type, visible: true };
    setTimeout(() => {
      this.toast.visible = false;
      this.cdr.detectChanges(); // Ensure toast hides instantly
    }, 3000);
  }

  getStatusClass(status: string): string {
    return `status-${status?.toLowerCase() || 'default'}`;
  }

  private generateInitials(name: string): string {
    return name.split(' ').filter(n => n).map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'U';
  }

  getAvatarColor(name: string): string {
    const colors = ['#6366f1', '#a855f7', '#f59e0b', '#10b981', '#ef4444', '#3b82f6'];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }
}