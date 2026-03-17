import { Injectable } from '@angular/core';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  totalSpent: number;
  transactionCount: number;
}

@Injectable() // Note: NOT providedIn: 'root' — legacy module-scoped provider
export class UserService {

  getMockUser(): UserProfile {
    return {
      id: 42,
      name: 'Jane Anderson',
      email: 'jane.anderson@example.com',
      role: 'Premium Member',
      totalSpent: 12450.75,
      transactionCount: 87
    };
  }
}
