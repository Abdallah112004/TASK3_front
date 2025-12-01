import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface User {
  _id?: string;
  name: string;
  email: string;
  bio: string;
  avatar: string;
  createdAt?: Date;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'تطبيق إدارة المستخدمين - MEAN Stack';
  users: User[] = [];
  isLoading = false;
  error = '';

  newUser: User = {
    name: '',
    email: '',
    bio: '',
    avatar: '👤'
  };

  editingUser: User | null = null;

  private apiUrl = 'http://localhost:3002/api/users';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.error = '';

    this.http.get<{success: boolean, data: User[]}>(this.apiUrl).subscribe({
      next: (response) => {
        if (response.success) {
          this.users = response.data;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.error = 'حدث خطأ في تحميل بيانات المستخدمين';
        this.isLoading = false;
      }
    });
  }

  addUser() {
    if (!this.newUser.name || !this.newUser.email || !this.newUser.bio) {
      this.error = 'الاسم، البريد الإلكتروني، والسيرة الذاتية مطلوبة';
      return;
    }

    this.isLoading = true;
    this.http.post<{success: boolean, data: User}>(this.apiUrl, this.newUser).subscribe({
      next: (response) => {
        if (response.success) {
          this.users.unshift(response.data);
          this.resetForm();
        }
        this.isLoading = false;
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error adding user:', error);
        this.error = error.error?.message || 'حدث خطأ في إضافة المستخدم';
        this.isLoading = false;
      }
    });
  }

  startEdit(user: User) {
    this.editingUser = { ...user };
  }

  updateUser() {
    if (!this.editingUser) return;

    this.isLoading = true;
    this.http.put<{success: boolean, data: User}>(`${this.apiUrl}/${this.editingUser._id}`, this.editingUser).subscribe({
      next: (response) => {
        if (response.success) {
          const index = this.users.findIndex(u => u._id === this.editingUser!._id);
          if (index !== -1) {
            this.users[index] = response.data;
          }
          this.cancelEdit();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.error = error.error?.message || 'حدث خطأ في تحديث المستخدم';
        this.isLoading = false;
      }
    });
  }

  cancelEdit() {
    this.editingUser = null;
  }

  deleteUser(userId: string) {
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      this.isLoading = true;
      this.http.delete<{success: boolean}>(`${this.apiUrl}/${userId}`).subscribe({
        next: (response) => {
          if (response.success) {
            this.users = this.users.filter(u => u._id !== userId);
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.error = error.error?.message || 'حدث خطأ في حذف المستخدم';
          this.isLoading = false;
        }
      });
    }
  }

  resetForm() {
    this.newUser = {
      name: '',
      email: '',
      bio: '',
      avatar: '👤'
    };
    this.error = '';
  }

  avatars = ['👤', '👨‍💻', '👩‍🎨', '👨‍🔬', '👩‍💼', '👨‍🏫', '👩‍🔧', '👨‍🎓', '👩‍🍳', '👨‍🚀'];
}
