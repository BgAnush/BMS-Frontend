import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';

// Static Imports for landing pages
import { Splash } from './layout/splash/splash';
import { Home } from './layout/home/home';
import { LoginComponent } from './features/auth/login/login';
import { Register } from './features/auth/register/register';

export const routes: Routes = [
  // ==========================================================
  // PUBLIC ROUTES
  // ==========================================================
  { path: '', component: Splash },
  { path: 'home', component: Home },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: Register },

  // ==========================================================
  // USER ROUTES
  // ==========================================================
  {
    path: 'user-dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/dashboards/user/user-dashboard/user-dashboard').then(m => m.UserDashboard)
  },
  {
    path: 'user',
    canActivate: [AuthGuard],
    children: [
      // Profile & Account
      { path: 'profile', loadComponent: () => import('./features/dashboards/user/profile/user-profile/user-profile').then(m => m.UserProfileComponent) },
      { path: 'update-profile', loadComponent: () => import('./features/dashboards/user/profile/update-profile/update-profile').then(m => m.UpdateProfileComponent) },
      { path: 'account', loadComponent: () => import('./features/dashboards/user/profile/account/account').then(m => m.AccountComponent) },
      
      // Banking & Transactions
      { path: 'transactions', loadComponent: () => import('./features/dashboards/user/bank-transactions/bank-transactions').then(m => m.BankTransactions) },
      { path: 'bank-operations', loadComponent: () => import('./features/dashboards/user/bank-operations/bank-operations').then(m => m.BankOperationsComponent) },
      
      // Credit Card (Fixed paths based on folder structure)
      { path: 'credit-card', loadComponent: () => import('./features/dashboards/user/credit-card/credit-card-dashboard/credit-card-dashboard').then(m => m.CreditCardDashboardComponent) },
      { path: 'credit-card/transaction', loadComponent: () => import('./features/dashboards/user/credit-card/credit-card-transaction/credit-card-transaction').then(m => m.CreditCardTransactionComponent) },

      // Loans (Standardized paths)
      { path: 'my-loans', loadComponent: () => import('./features/dashboards/user/Loans/My Loans/my-loans').then(m => m.MyLoansComponent) },
      { path: 'loan/apply', loadComponent: () => import('./features/dashboards/user/Loans/Apply Loans/apply-loan').then(m => m.ApplyLoanComponent) },
      { path: 'loan-details/:loanNumber', loadComponent: () => import('./features/dashboards/user/Loans/Loan Details/loan-details').then(m => m.LoanDetailsComponent) }
    ]
  },

  // ==========================================================
  // ADMIN ROUTES
  // ==========================================================
  {
    path: 'admin-dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/dashboards/admin/admin-dashboard/admin-dashboard').then(m => m.AdminDashboardComponent),
    children: [
      // User Management
      { path:'admin/register',loadComponent: () => import('./features/dashboards/admin/register/register').then(m => m.AdminRegister)},
      { path: 'users', loadComponent: () => import('./features/dashboards/admin/users/user-list/user-list').then(m => m.UserList) },
      { path: 'users/:id', loadComponent: () => import('./features/dashboards/admin/users/user-details/user-details').then(m => m.UserDetails) },
      { path: 'update-user/:id', loadComponent: () => import('./features/dashboards/admin/users/update-user/update-user').then(m => m.UpdateUser) },

      // Account Management
      { path: 'accounts', loadComponent: () => import('./features/dashboards/admin/accounts/account-list/account-list').then(m => m.AccountListComponent) },
      { path: 'accounts/create', loadComponent: () => import('./features/dashboards/admin/accounts/account-create/account-create').then(m => m.AccountCreate) },
      { path: 'accounts/edit/:id', loadComponent: () => import('./features/dashboards/admin/accounts/account-edit/account-edit').then(m => m.AccountEdit) },
      { path: 'accounts/:id', loadComponent: () => import('./features/dashboards/admin/accounts/account-details/account-details').then(m => m.AccountDetails) },

      // Transactions & Finance
      { path: 'transactions/all', loadComponent: () => import('./features/dashboards/admin/transactions/all-transactions/all-transactions').then(m => m.AllTransactionsComponent) },
      { path: 'transactions/account', loadComponent: () => import('./features/dashboards/admin/transactions/account-transactions/acount-transactions').then(m => m.AccountTransactionsComponent) },
      { path: 'credit-card', loadComponent: () => import('./features/dashboards/admin/credit-card/credit-card-admin').then(m => m.CreditCardAdminComponent) },
      { path: 'loans/all', loadComponent: () => import('./features/dashboards/admin/loans/all-loans/all-loans').then(m => m.AllLoansComponent) },
      { path: 'emis/all', loadComponent: () => import('./features/dashboards/admin/emi/all-emis/all-emis').then(m => m.AllEmisComponent) }
    ]
  },

  // ==========================================================
  // MANAGER ROUTES
  // ==========================================================
  {
    path: 'manager-dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/dashboards/manager/manager-dashboard/manager-dashboard').then(m => m.ManagerDashboardComponent),
    children: [
      { path: 'accounts/:userId', loadComponent: () => import('./features/dashboards/manager/account/account/account').then(m => m.AccountComponent) },
      { path: 'credit-card', loadComponent: () => import('./features/dashboards/manager/credit-card/manager').then(m => m.ManagerCreditCardComponent) },
      { path: 'loans/pending', loadComponent: () => import('./features/dashboards/manager/loans/Pending Loans/PendingLoans').then(m => m.PendingLoansComponent) }
    ]
  },

  // ==========================================================
  // FALLBACK
  // ==========================================================
  { path: '**', redirectTo: '' }
];