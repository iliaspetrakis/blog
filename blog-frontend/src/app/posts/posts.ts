import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { SafeUrlPipe } from '../pipes/safe-url.pipe';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [CommonModule, SafeUrlPipe],
  templateUrl: './posts.html',
  styleUrl: './posts.css'
})
export class Posts implements OnInit {
  posts: any[] = [];
  loading = true;
  error = '';
  expandedPostId: string | null = null;
  
  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPosts();
  }

  loadPosts() {
    const token = localStorage.getItem('token');

    this.http.get<any[]>(`${environment.apiUrl}/posts`, {
      headers: { 
        'Authorization': `Bearer ${token || ''}`,
        'Content-Type': 'application/json'
      }
    }).subscribe({
      next: posts => {
        this.posts = posts.map(post => ({
          ...post,
          image: post.image || '',
          video: post.video || ''
        })).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = 'Failed to load posts.';
        this.loading = false;
        this.cdr.detectChanges();
        if (err.status === 401) this.router.navigate(['/welcome']);
      }
    });
  }
  
  toggleExpand(postId: string) {
    const currentScroll = window.scrollY;
    this.expandedPostId = this.expandedPostId === postId ? null : postId;
    this.cdr.detectChanges();
    if (this.expandedPostId === postId) {
      setTimeout(() => {
        const articleElement = document.getElementById('post-' + postId);
        if (articleElement) articleElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: currentScroll, behavior: 'smooth' });
      }, 100);
    }
  }
  
  isExpanded(postId: string): boolean {
    return this.expandedPostId === postId;
  }
  
  getImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/uploads')) return `${environment.host}${url}`;
    return url;
  }
}
