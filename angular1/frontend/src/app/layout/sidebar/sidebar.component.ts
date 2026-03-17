import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="w-64 bg-gray-900 text-gray-100 flex flex-col">
      <div class="p-6 border-b border-gray-700">
        <h1 class="text-xl font-bold tracking-tight">Analytics</h1>
        <p class="text-xs text-gray-400 mt-1">Senior Angular Practice</p>
      </div>
      <nav class="flex-1 p-4 space-y-1">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-gray-700 text-white"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <span class="text-lg">{{ item.icon }}</span>
            {{ item.label }}
          </a>
        }
      </nav>
      <div class="p-4 border-t border-gray-700 text-xs text-gray-500">
        6 Practice Tasks Inside
      </div>
    </aside>
  `
})
export class SidebarComponent {
  navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/transactions', label: 'Transactions', icon: '💳' },
    { path: '/search', label: 'Search', icon: '🔍' },
    { path: '/user-profile', label: 'User Profile', icon: '👤' },
  ];
}
