import { Routes } from '@angular/router';
import { DashboardStatsComponent } from './features/dashboard/dashboard-stats.component';
import { TransactionTableComponent } from './features/transaction-table/transaction-table.component';
import { SearchComponent } from './features/search/search.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardStatsComponent },
  { path: 'transactions', component: TransactionTableComponent },
  { path: 'search', component: SearchComponent },
  {
    path: 'user-profile',
    loadChildren: () =>
      import('./features/user-profile/user-profile.module').then(m => m.UserProfileModule)
  }
];
