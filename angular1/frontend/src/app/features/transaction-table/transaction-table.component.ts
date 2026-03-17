import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionService, Transaction } from '../../services/transaction.service';

// =============================================================================
// TODO: PRACTICE TASK 1 - Performance & Rendering (Large Datasets)
// =============================================================================
// This table fetches ALL 10,000 records at once and renders them with a basic
// @for loop. This will cause significant DOM thrashing and poor performance.
//
// Your task:
//   1. Implement Angular CDK Virtual Scrolling (cdk-virtual-scroll-viewport)
//      to only render visible rows, OR
//   2. Implement server-side pagination using the ?page=&limit= query params
//      that the backend already supports.
//   3. Bonus: Add both options and let the user toggle between them.
//
// Hints:
//   - @angular/cdk is already installed
//   - The backend supports: GET /api/transactions?page=1&limit=50
//   - Consider adding a loading skeleton while data is fetched
// =============================================================================

@Component({
  selector: 'app-transaction-table',
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm border border-gray-200">
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">Transactions</h2>
        <p class="text-sm text-gray-500 mt-1">
          Showing {{ transactions.length }} records
          <span class="text-red-500 font-medium" *ngIf="transactions.length > 1000">
            ⚠ WARNING: Rendering {{ transactions.length }} DOM nodes — this is unoptimized!
          </span>
        </p>
      </div>

      <div *ngIf="loading" class="p-12 text-center text-gray-400">
        Loading all transactions...
      </div>

      <!-- This is intentionally unoptimized: renders ALL rows at once -->
      <div class="overflow-auto max-h-[600px]" *ngIf="!loading">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 sticky top-0">
            <tr>
              <th class="text-left p-3 font-medium text-gray-600">ID</th>
              <th class="text-left p-3 font-medium text-gray-600">Date</th>
              <th class="text-left p-3 font-medium text-gray-600">Amount</th>
              <th class="text-left p-3 font-medium text-gray-600">Status</th>
              <th class="text-left p-3 font-medium text-gray-600">User ID</th>
            </tr>
          </thead>
          <tbody>
            @for (txn of transactions; track txn.id) {
              <tr class="border-t border-gray-100 hover:bg-gray-50">
                <td class="p-3 text-gray-700">{{ txn.id }}</td>
                <td class="p-3 text-gray-700">{{ txn.date }}</td>
                <td class="p-3 text-gray-700">\${{ txn.amount.toFixed(2) }}</td>
                <td class="p-3">
                  <span [class]="getStatusClass(txn.status)">
                    {{ txn.status }}
                  </span>
                </td>
                <td class="p-3 text-gray-700">{{ txn.user_id }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TransactionTableComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = true;

  constructor(private txnService: TransactionService) {}

  ngOnInit(): void {
    // Fetches ALL 10,000 records — intentionally unoptimized
    this.txnService.getAllTransactions().subscribe((res) => {
      this.transactions = res.data;
      this.loading = false;
    });
  }

  getStatusClass(status: string): string {
    const base = 'px-2 py-1 rounded-full text-xs font-medium';
    switch (status) {
      case 'completed': return `${base} bg-green-100 text-green-700`;
      case 'pending':   return `${base} bg-yellow-100 text-yellow-700`;
      case 'failed':    return `${base} bg-red-100 text-red-700`;
      case 'refunded':  return `${base} bg-gray-100 text-gray-700`;
      default:          return `${base} bg-gray-100 text-gray-500`;
    }
  }
}
