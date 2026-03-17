import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transaction {
  id: number;
  date: string;
  amount: number;
  status: string;
  user_id: number;
}

export interface TransactionResponse {
  data: Transaction[];
  total: number;
  page?: number;
  limit?: number;
}

export interface DashboardStats {
  totalTransactions: number;
  totalRevenue: number;
  byStatus: { status: string; count: number; sum: number }[];
  topUsers: { user_id: number; txn_count: number; total_spent: number }[];
  monthlyTrend: { month: string; count: number; sum: number }[];
}

export interface SlowStats {
  avgProcessingTime: string;
  uptime: string;
  activeUsers: number;
  errorRate: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
  constructor(private http: HttpClient) {}

  /** Fetches ALL transactions — intentionally unoptimized */
  getAllTransactions(): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>('/api/transactions');
  }

  /** Paginated fetch */
  getTransactions(page: number, limit: number): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`/api/transactions?page=${page}&limit=${limit}`);
  }

  /** Search transactions */
  searchTransactions(query: string): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`/api/transactions/search?q=${encodeURIComponent(query)}`);
  }

  /** Dashboard aggregate stats */
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>('/api/stats');
  }

  /** Slow endpoint for loading state testing */
  getSlowStats(): Observable<SlowStats> {
    return this.http.get<SlowStats>('/api/slow-stats');
  }
}
