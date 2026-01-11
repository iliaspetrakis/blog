import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-panel.html',
  styleUrls: ['./admin-panel.css']
})
export class AdminPanel implements OnInit {
  activeTab: 'posts' | 'users' = 'posts';

  posts: any[] = [];
  newPost = { title: '', content: '', image: '', video: '' };
  editingPost: any = null;

  users: any[] = [];
  loadingUsers = false;

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user?.isAdmin) this.router.navigate(['/posts']);
  }

  ngOnInit() {
    this.loadPosts();
    this.route.queryParams.subscribe(params => {
      if (params['tab'] === 'users') this.switchToTab('users');
      else this.switchToTab('posts');
    });
  }

  private getHeaders() {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token || ''}`, 'Content-Type': 'application/json' } };
  }

  private normalizePosts(posts: any[]): any[] {
    return posts.map(p => ({
      _id: p._id,
      title: p.title || '',
      content: p.content || '',
      image: p.image || '',
      video: p.video || '',
      author: p.author || { username: 'Unknown' },
      createdAt: p.createdAt || new Date()
    }));
  }

  loadPosts() {
    this.http.get<any[]>(`${environment.apiUrl}/posts`, this.getHeaders()).subscribe({
      next: posts => {
        this.posts = this.normalizePosts(posts);
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Failed to load posts:', err);
        alert('Failed to load posts. Please check your connection.');
      }
    });
  }

  createPost() {
    const postData = {
      title: this.newPost.title,
      content: this.newPost.content,
      image: this.newPost.image,
      video: this.convertYoutubeUrl(this.newPost.video)
    };

    this.http.post<any>(`${environment.apiUrl}/posts`, postData, this.getHeaders()).subscribe({
      next: post => {
        // Normalize new post
        const normalizedPost = this.normalizePosts([post])[0];
        this.posts.unshift(normalizedPost);

        // Reset form
        this.newPost = { title: '', content: '', image: '', video: '' };
        this.cdr.detectChanges();

        // Show alert
        setTimeout(() => alert('Post created successfully!'), 50); 
      },
      error: err => {
        console.error('Error in post creation:', err);
        alert('Failed to create post. Please try again.');
      }
    });
  }

  startEdit(post: any) {
    this.editingPost = { ...post };
    this.cdr.detectChanges();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updatePost() {
    if (!this.editingPost) return;

    const postData = {
      title: this.editingPost.title,
      content: this.editingPost.content,
      image: this.editingPost.image,
      video: this.convertYoutubeUrl(this.editingPost.video)
    };

    this.http.put<any>(`${environment.apiUrl}/posts/${this.editingPost._id}`, postData, this.getHeaders()).subscribe({
      next: updatedPost => {
        const normalizedPost = this.normalizePosts([updatedPost])[0];
        const index = this.posts.findIndex(p => p._id === normalizedPost._id);
        if (index !== -1) this.posts[index] = normalizedPost;

        this.editingPost = null;
        this.cdr.detectChanges();
        alert('Post updated successfully!');
      },
      error: err => {
        console.error('Error updating post:', err);
        alert('Failed to update post. Please try again.');
      }
    });
  }

  deletePost(postId: string) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    this.http.delete(`${environment.apiUrl}/posts/${postId}`, this.getHeaders()).subscribe({
      next: () => {
        this.posts = this.posts.filter(p => p._id !== postId);
        this.cdr.detectChanges();
        alert('Post deleted successfully!');
      },
      error: err => {
        console.error('Deletion post error:', err);
        alert('Failed to delete post. You can only delete your own posts.');
      }
    });
  }

  switchToTab(tab: 'posts' | 'users') {
    this.activeTab = tab;
    this.router.navigate(['/admin'], { queryParams: { tab } });
    if (tab === 'users') this.loadUsers();
    else this.loadPosts();
  }

  convertYoutubeUrl(url: string): string {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) videoId = url.split('v=')[1]?.split('&')[0] || '';
    else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    return videoId.length === 11 ? `https://www.youtube.com/embed/${videoId}` : url;
  }

  loadUsers() {
    this.loadingUsers = true;
    this.cdr.detectChanges();
    this.http.get<any[]>(`${environment.apiUrl}/users`, this.getHeaders()).subscribe({
      next: users => { this.users = users; this.loadingUsers = false; this.cdr.detectChanges(); },
      error: err => { this.loadingUsers = false; this.cdr.detectChanges(); alert('Failed to load users.'); }
    });
  }

  promoteToAdmin(userId: string, username: string) {
    if (!confirm(`Promote "${username}" to admin?`)) return;
    this.http.post(`${environment.apiUrl}/users/${userId}/promote`, {}, this.getHeaders()).subscribe({
      next: () => { alert(`${username} promoted to admin.`); this.loadUsers(); },
      error: err => { console.error(err); alert(`Failed to promote ${username}.`); }
    });
  }

  deleteUser(userId: string, username: string) {
    if (!confirm(`Delete user "${username}"?`)) return;
    this.http.delete(`${environment.apiUrl}/users/${userId}`, this.getHeaders()).subscribe({
      next: () => { alert(`User ${username} deleted.`); this.loadUsers(); },
      error: err => { console.error(err); alert('Failed to delete user.'); }
    });
  }

  getImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (url.startsWith('/uploads')) return `${environment.host}${url}`;
    return url;
  }
}
