import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { UserCardComponent } from './user-card/user-card.component';
import { UserService } from './user.service';

// =============================================================================
// TODO: PRACTICE TASK 2 - Migration (NgModule → Standalone)
// =============================================================================
// This feature uses the legacy @NgModule approach from Angular 14/15 era.
//
// Your task:
//   1. Convert UserCardComponent to a standalone component.
//   2. Remove this NgModule file entirely.
//   3. Move the UserService to a standalone providedIn: 'root' service
//      (or provide it directly in the component).
//   4. Update the app routing (app.routes.ts) to lazy-load the standalone
//      UserCardComponent directly using:
//        loadComponent: () => import('./features/user-profile/user-card/user-card.component')
//                              .then(m => m.UserCardComponent)
//   5. Ensure the route still works after the migration.
//
// Hints:
//   - Standalone components use `imports: [...]` directly in @Component
//   - You can delete this entire module file when done
//   - The routing currently uses loadChildren with this module
// =============================================================================

const routes: Routes = [
  { path: '', component: UserCardComponent }
];

@NgModule({
  declarations: [UserCardComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ],
  providers: [UserService]
})
export class UserProfileModule {}
