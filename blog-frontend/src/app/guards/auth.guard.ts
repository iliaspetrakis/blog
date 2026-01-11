import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const token = localStorage.getItem('token');
  
  if (token) {
    return true; // Access is allowed
  }
  
  // Redirection to register/login
  return inject(Router).createUrlTree(['/welcome']);
};