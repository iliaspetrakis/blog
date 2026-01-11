import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent implements OnInit {
  isAdmin = false;
  username = '';

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadUserData();
    
    // Listen for storage changes (when login updates localStorage)
    window.addEventListener('storage', (event) => {
      if (event.key === 'user') {
        this.loadUserData();
      }
    });
    
    // Also listen for custom event (for same-tab updates)
    window.addEventListener('userUpdated', () => {
      this.loadUserData();
    });
  }

  loadUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      this.isAdmin = user.isAdmin || false;
      this.username = user.username || '';
      console.log(' Navbar reloaded user data:', { username: this.username, isAdmin: this.isAdmin });
    } else {
      this.isAdmin = false;
      this.username = '';
    }
  }

  onLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isAdmin = false;
    this.username = '';
    this.router.navigate(['/welcome']);
  }
}