import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, Subject, combineLatest, interval, map, switchMap, takeUntil, startWith, tap } from 'rxjs';
import { TransactionService, DashboardStats, SlowStats } from '../../services/transaction.service';
import { StatWidgetComponent } from '../stat-widget/stat-widget.component';

// =============================================================================
// TODO: PRACTICE TASK 3 - Change Detection & Stable Zoneless
// =============================================================================
// This component manages state using BehaviorSubject and complex RxJS pipes.
// It relies on Zone.js for change detection and directly mutates state objects
// in at least one place (see the refreshCounter mutation below).
//
// Your task:
//   1. Refactor all BehaviorSubjects to Angular Signals.
//   2. Replace the RxJS combineLatest / pipe chains with computed() signals.
//   3. Use effect() where side effects are needed (e.g., logging).
//   4. Fix the direct state mutation to use immutable updates.
//   5. Remove Zone.js dependency — make this component work with
//      provideExperimentalZonelessChangeDetection() (or the stable API if
//      available in your Angular version).
//
// Hints:
//   - import { signal, computed, effect } from '@angular/core';
//   - The async pipe can be replaced with direct signal reads in the template
//   - Direct object mutation breaks OnPush / Zoneless change detection
// =============================================================================

@Component({
  selector: 'app-dashboard-stats',
  imports: [CommonModule, StatWidgetComponent],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-800">Dashboard</h2>
        <button
          (click)="refresh()"
          class="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Refresh ({{ (refreshCount$ | async) }})
        </button>
      </div>

      <!-- Loading State -->
      <div *ngIf="(loading$ | async)" class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div *ngFor="let i of [1,2,3,4]" class="bg-white rounded-xl p-6 shadow-sm border border-gray-200 animate-pulse">
          <div class="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
          <div class="h-8 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>

      <!-- Stats Widgets -->
      <div *ngIf="!(loading$ | async)" class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <app-stat-widget
          *ngFor="let widget of (widgets$ | async)"
          [title]="widget.title"
          [value]="widget.value"
          [subtitle]="widget.subtitle"
          [color]="widget.color"
          (editClicked)="onWidgetEdit($event)"
        ></app-stat-widget>
      </div>

      <!-- Slow Stats Section -->
      <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 class="font-semibold text-gray-700 mb-4">System Metrics (Slow API)</h3>
        <div *ngIf="(slowLoading$ | async)" class="text-gray-400 text-sm">
          Fetching from slow endpoint...
        </div>
        <div *ngIf="(slowStats$ | async) as slowStats" class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span class="text-gray-500">Avg Processing</span>
            <p class="font-semibold text-gray-800">{{ slowStats.avgProcessingTime }}</p>
          </div>
          <div>
            <span class="text-gray-500">Uptime</span>
            <p class="font-semibold text-gray-800">{{ slowStats.uptime }}</p>
          </div>
          <div>
            <span class="text-gray-500">Active Users</span>
            <p class="font-semibold text-gray-800">{{ slowStats.activeUsers }}</p>
          </div>
          <div>
            <span class="text-gray-500">Error Rate</span>
            <p class="font-semibold text-gray-800">{{ slowStats.errorRate }}</p>
          </div>
        </div>
      </div>

      <!-- Status Breakdown -->
      <div *ngIf="(stats$ | async) as stats" class="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 class="font-semibold text-gray-700 mb-4">Transaction Status Breakdown</h3>
        <div class="space-y-3">
          <div *ngFor="let s of stats.byStatus" class="flex items-center gap-3">
            <span class="w-24 text-sm text-gray-600 capitalize">{{ s.status }}</span>
            <div class="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
              <div
                class="h-full rounded-full"
                [style.width.%]="(s.count / stats.totalTransactions) * 100"
                [class]="getBarColor(s.status)"
              ></div>
            </div>
            <span class="text-sm text-gray-500 w-16 text-right">{{ s.count }}</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardStatsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // --- Legacy BehaviorSubject-based state ---
  private refreshTrigger$ = new BehaviorSubject<void>(undefined);
  refreshCount$ = new BehaviorSubject<number>(0);
  loading$ = new BehaviorSubject<boolean>(true);
  slowLoading$ = new BehaviorSubject<boolean>(true);
  stats$ = new BehaviorSubject<DashboardStats | null>(null);
  slowStats$ = new BehaviorSubject<SlowStats | null>(null);

  // BUG: Direct mutation — this object is mutated instead of replaced
  private _counters = { refreshes: 0, errors: 0 };

  widgets$ = this.stats$.pipe(
    map(stats => {
      if (!stats) return [];
      return [
        {
          title: 'Total Transactions',
          value: stats.totalTransactions.toLocaleString(),
          subtitle: 'All time',
          color: 'indigo'
        },
        {
          title: 'Total Revenue',
          value: '$' + stats.totalRevenue.toLocaleString(),
          subtitle: 'Across all users',
          color: 'green'
        },
        {
          title: 'Completed',
          value: (stats.byStatus.find(s => s.status === 'completed')?.count || 0).toLocaleString(),
          subtitle: 'Successful transactions',
          color: 'blue'
        },
        {
          title: 'Failed',
          value: (stats.byStatus.find(s => s.status === 'failed')?.count || 0).toLocaleString(),
          subtitle: 'Needs attention',
          color: 'red'
        }
      ];
    })
  );

  constructor(private txnService: TransactionService) {}

  ngOnInit(): void {
    // Fetch main stats on each refresh
    this.refreshTrigger$.pipe(
      tap(() => this.loading$.next(true)),
      switchMap(() => this.txnService.getStats()),
      takeUntil(this.destroy$)
    ).subscribe(stats => {
      this.stats$.next(stats);
      this.loading$.next(false);
    });

    // Fetch slow stats once
    this.txnService.getSlowStats().pipe(
      takeUntil(this.destroy$)
    ).subscribe(slow => {
      this.slowStats$.next(slow);
      this.slowLoading$.next(false);
    });
  }

  refresh(): void {
    // BUG: Direct mutation of state object instead of immutable update
    this._counters.refreshes++;
    this.refreshCount$.next(this._counters.refreshes);
    this.refreshTrigger$.next();
  }

  onWidgetEdit(title: string): void {
    console.log('Edit clicked for widget:', title);
  }

  getBarColor(status: string): string {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'pending':   return 'bg-yellow-500';
      case 'failed':    return 'bg-red-500';
      case 'refunded':  return 'bg-gray-400';
      default:          return 'bg-gray-300';
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
