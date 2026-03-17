import { Component, OnInit } from '@angular/core';
import { UserService, UserProfile } from '../user.service';

// This component is declared in UserProfileModule (legacy NgModule pattern).
// See PRACTICE TASK 2 in user-profile.module.ts

@Component({
  standalone: false,
  selector: 'app-user-card',
  template: `
    <div class="max-w-md mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div class="bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl text-white font-bold">
          {{ user?.name?.charAt(0) }}
        </div>
        <h2 class="text-xl font-bold text-white mt-3">{{ user?.name }}</h2>
        <p class="text-indigo-200 text-sm">{{ user?.role }}</p>
      </div>
      <div class="p-6 space-y-3">
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">Email</span>
          <span class="text-gray-800">{{ user?.email }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">Total Spent</span>
          <span class="text-gray-800 font-semibold">\${{ user?.totalSpent?.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">Transactions</span>
          <span class="text-gray-800">{{ user?.transactionCount }}</span>
        </div>
      </div>
    </div>
  `
})
export class UserCardComponent implements OnInit {
  user: UserProfile | null = null;

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.user = this.userService.getMockUser();
  }
}
