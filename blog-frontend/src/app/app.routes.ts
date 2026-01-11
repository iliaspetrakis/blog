import { Routes } from '@angular/router';
import { WelcomeComponent } from './welcome/welcome';
import { Posts } from './posts/posts';
import { AdminPanel } from './admin-panel/admin-panel';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: 'welcome', component: WelcomeComponent },
  { path: 'posts', component: Posts, canActivate: [authGuard] }, // Logged-in users only
  { path: 'admin', component: AdminPanel, canActivate: [adminGuard] }, // Admins only
  { path: '', redirectTo: '/posts', pathMatch: 'full' },
  { path: '**', redirectTo: '/posts' }
];