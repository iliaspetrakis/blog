import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = () => {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  
  if (user?.isAdmin) {
    return true; 
  }
  
  // Non admin users are redirected to posts
  return inject(Router).createUrlTree(['/posts']);
};