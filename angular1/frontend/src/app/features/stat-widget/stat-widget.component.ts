import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// =============================================================================
// TODO: PRACTICE TASK 5 - Signal Inputs & Signal Forms
// =============================================================================
// This component uses legacy @Input(), @Output() EventEmitter, and traditional
// Reactive Forms for the quick-edit modal.
//
// Your task:
//   1. Replace @Input() with the new signal-based input() / input.required().
//   2. Replace @Output() EventEmitter with the new output() function.
//   3. Migrate the Reactive Form (FormGroup / FormBuilder) to the new
//      Signal Forms API (if available), or at minimum use signals for the
//      form state management.
//   4. Update the template to read signal inputs directly (e.g., title()
//      instead of title).
//
// Hints:
//   - import { input, output } from '@angular/core';
//   - input<string>() creates an optional signal input
//   - input.required<string>() creates a required signal input
//   - output<T>() replaces @Output() + EventEmitter
//   - In the template: {{ title() }} instead of {{ title }}
// =============================================================================

@Component({
  selector: 'app-stat-widget',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div
      class="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
      (click)="openEditModal()"
    >
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium" [class]="getTitleColor()">{{ title }}</span>
        <button
          (click)="onEditClick($event)"
          class="text-gray-400 hover:text-gray-600 text-sm"
        >
          Edit
        </button>
      </div>
      <p class="text-2xl font-bold text-gray-900">{{ value }}</p>
      <p class="text-xs text-gray-500 mt-1">{{ subtitle }}</p>
    </div>

    <!-- Quick Edit Modal (using legacy Reactive Forms) -->
    <div *ngIf="showModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" (click)="closeModal()">
      <div class="bg-white rounded-xl p-6 w-96 shadow-xl" (click)="$event.stopPropagation()">
        <h3 class="text-lg font-semibold mb-4">Edit Widget: {{ title }}</h3>
        <form [formGroup]="editForm" (ngSubmit)="saveEdit()">
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input formControlName="title" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <div *ngIf="editForm.get('title')?.invalid && editForm.get('title')?.touched" class="text-red-500 text-xs mt-1">
                Title is required
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Value</label>
              <input formControlName="value" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
              <input formControlName="subtitle" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
          </div>
          <div class="flex gap-2 mt-4">
            <button type="submit" [disabled]="editForm.invalid" class="flex-1 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50">
              Save
            </button>
            <button type="button" (click)="closeModal()" class="flex-1 px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class StatWidgetComponent {
  // Legacy @Input / @Output pattern
  @Input() title: string = '';
  @Input() value: string = '';
  @Input() subtitle: string = '';
  @Input() color: string = 'indigo';
  @Output() editClicked = new EventEmitter<string>();

  showModal = false;
  editForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.editForm = this.fb.group({
      title: ['', Validators.required],
      value: [''],
      subtitle: ['']
    });
  }

  getTitleColor(): string {
    const colors: Record<string, string> = {
      indigo: 'text-indigo-600',
      green: 'text-green-600',
      blue: 'text-blue-600',
      red: 'text-red-600'
    };
    return colors[this.color] || 'text-gray-600';
  }

  onEditClick(event: Event): void {
    event.stopPropagation();
    this.editClicked.emit(this.title);
  }

  openEditModal(): void {
    this.editForm.patchValue({
      title: this.title,
      value: this.value,
      subtitle: this.subtitle
    });
    this.showModal = true;
  }

  saveEdit(): void {
    if (this.editForm.valid) {
      console.log('Saved:', this.editForm.value);
      this.closeModal();
    }
  }

  closeModal(): void {
    this.showModal = false;
  }
}
