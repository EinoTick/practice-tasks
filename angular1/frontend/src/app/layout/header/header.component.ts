import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  template: `
    <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <h2 class="text-lg font-semibold text-gray-800">Analytics Dashboard</h2>
      <div class="flex items-center gap-4">
        <span class="text-sm text-gray-500">Practice Tasks App</span>
        <div class="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-bold">
          A
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent {}
