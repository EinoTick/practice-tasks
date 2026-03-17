import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil, of, tap } from 'rxjs';
import { TransactionService, Transaction } from '../../services/transaction.service';

// =============================================================================
// TODO: PRACTICE TASK 4 - Signal/RxJS Interop
// =============================================================================
// This component implements a basic RxJS debounced search. It works, but it
// uses a purely RxJS approach with manual subscriptions.
//
// Your task:
//   1. Keep the RxJS debounceTime / distinctUntilChanged / switchMap pipeline
//      (RxJS is still the right tool for async streams).
//   2. Bridge the result into a Signal using toSignal() so the template can
//      read `results()` directly instead of using the async pipe.
//   3. Convert the searchTerm to use a Signal + toObservable() to feed
//      the RxJS pipeline, replacing the manual Subject.
//   4. Remove the manual subscription and destroy$ cleanup.
//   5. Update the template to use signal reads instead of async pipe.
//
// Hints:
//   - import { toSignal, toObservable } from '@angular/core/rxjs-interop';
//   - toSignal() auto-subscribes and auto-unsubscribes
//   - signal() + toObservable() replaces the Subject pattern
// =============================================================================

@Component({
  selector: 'app-search',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 class="text-xl font-semibold text-gray-800 mb-4">Search Transactions</h2>
        <input
          type="text"
          [ngModel]="searchTerm"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Search by ID, user ID, or status..."
          class="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        />
        <p class="text-xs text-gray-400 mt-2">
          Type to search. Results update after 300ms debounce.
        </p>
      </div>

      <div *ngIf="searching" class="text-sm text-gray-400 px-2">
        Searching...
      </div>

      <div *ngIf="results.length > 0" class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="text-left p-3 font-medium text-gray-600">ID</th>
              <th class="text-left p-3 font-medium text-gray-600">Date</th>
              <th class="text-left p-3 font-medium text-gray-600">Amount</th>
              <th class="text-left p-3 font-medium text-gray-600">Status</th>
              <th class="text-left p-3 font-medium text-gray-600">User ID</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let txn of results" class="border-t border-gray-100 hover:bg-gray-50">
              <td class="p-3 text-gray-700">{{ txn.id }}</td>
              <td class="p-3 text-gray-700">{{ txn.date }}</td>
              <td class="p-3 text-gray-700">\${{ txn.amount.toFixed(2) }}</td>
              <td class="p-3">
                <span class="px-2 py-1 rounded-full text-xs font-medium"
                  [class.bg-green-100]="txn.status === 'completed'"
                  [class.text-green-700]="txn.status === 'completed'"
                  [class.bg-yellow-100]="txn.status === 'pending'"
                  [class.text-yellow-700]="txn.status === 'pending'"
                  [class.bg-red-100]="txn.status === 'failed'"
                  [class.text-red-700]="txn.status === 'failed'"
                  [class.bg-gray-100]="txn.status === 'refunded'"
                  [class.text-gray-700]="txn.status === 'refunded'"
                >
                  {{ txn.status }}
                </span>
              </td>
              <td class="p-3 text-gray-700">{{ txn.user_id }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="searchTerm && !searching && results.length === 0" class="text-sm text-gray-400 px-2">
        No results found for "{{ searchTerm }}".
      </div>
    </div>
  `
})
export class SearchComponent implements OnInit, OnDestroy {
  searchTerm = '';
  results: Transaction[] = [];
  searching = false;

  private searchSubject$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(private txnService: TransactionService) {}

  ngOnInit(): void {
    this.searchSubject$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.searching = true),
      switchMap(term => {
        if (!term.trim()) {
          return of({ data: [], total: 0 });
        }
        return this.txnService.searchTransactions(term);
      }),
      takeUntil(this.destroy$)
    ).subscribe(response => {
      this.results = response.data;
      this.searching = false;
    });
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.searchSubject$.next(term);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
