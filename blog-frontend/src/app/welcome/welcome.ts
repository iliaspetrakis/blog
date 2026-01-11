import { Component, ViewChild } from '@angular/core';
import { Auth } from '../auth';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-welcome',
  imports: [FormsModule],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css',
})
export class WelcomeComponent {
  @ViewChild('authForm') authForm!: NgForm;
  
  isLoginMode: boolean = false; // Starting with user registration 
  credentials = { username: '', password: '' };
  
  constructor(private auth: Auth, private router: Router) {}

  // Toggle between login and register
  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.credentials = { username: '', password: '' };
    
    // Reset form validation state
    if (this.authForm) {
      this.authForm.resetForm();
    }
  }

  // Handle form submission
  onSubmit() {
    // Client-side validation for register mode
    if (!this.isLoginMode) {
      if (this.credentials.username.length < 3) {
        alert('Registration failed: Username must be at least 3 characters');
        return;
      }
      if (this.credentials.password.length < 6) {
        alert('Registration failed: Password must be at least 6 characters');
        return;
      }
    }
    
    // Prevent submitting login form with empty username
    if (this.isLoginMode) {
      if (this.credentials.username.length < 1) {
        alert('Login failed: Please enter username');
        return;
      }
      if (this.credentials.password.length < 1) {
        alert('Login failed: Please enter password');
        return;
      }
    }
    
    if (this.isLoginMode) {
      this.performLogin();
    } else {
      this.performRegister();
    }
  }

  // Perform login
  private performLogin() {
    this.auth.login(this.credentials).subscribe({
      next: (response: any) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        // Update navbar
        window.dispatchEvent(new CustomEvent('userUpdated', {
          detail: { user: response.user }
        }));
        
        this.router.navigate(['/posts']);
      },
      error: (err: any) => {
        // Check if it's a validation error from server
        if (err.error?.message?.includes('username') || err.error?.message?.includes('password')) {
          alert(`Login failed: ${err.error.message}`);
        } else if (err.status === 401) {
          alert('Login failed: Invalid username or password');
        } else {
          alert('Login failed: Please check your credentials');
        }
        this.credentials.password = '';
      }
    });
  }

  // Perform registration
  private performRegister() {
    this.auth.register(this.credentials).subscribe({
      next: (response: any) => {
        alert('Registration successful! Please login with your new credentials.');
     
        this.isLoginMode = true;
        this.credentials.password = ''; 
        // Reset form validation state
        if (this.authForm) {
          this.authForm.resetForm();
        }
      },
      error: (err: any) => {
        // Check if it's a validation error from server
        if (err.error?.message?.includes('username') || err.error?.message?.includes('password')) {
          alert(`Registration failed: ${err.error.message}`);
        } else if (err.status === 400) {
          alert('Registration failed: Username may already exist or credentials are invalid');
        } else {
          alert('Registration failed: Please try again');
        }
        this.credentials = { username: '', password: '' };
      }
    });
  }
}