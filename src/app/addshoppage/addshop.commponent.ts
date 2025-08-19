import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';


@Component({
  selector: 'app-addshoppage',
  templateUrl: './addshop.commponent.html',
  styleUrls: ['./addshop.commponent.scss'],
  standalone: true,
  imports: [FormsModule,CommonModule, RouterModule]
})
export class AddShopComponent implements OnInit {

  urlShopCreate= 'https://localhost:7273/api/shop/create';
  userRoles: string[] = [];
  successMessage: string = '';
errorMessage: string = '';
isLoading = false;
  shop = {
    name: '',
    description: ''
  };

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object, private ngZone: NgZone, private router: Router
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('authToken') || '';
      this.userRoles = this.getRolesFromToken(token);
      console.log('Ролі користувача:', this.userRoles);
    }
  }
  goToDashboard(){
  this.router.navigate(['/dashboard']);
}

  addShop(shopForm: NgForm) {
     if (this.isLoading) return;
    if (!isPlatformBrowser(this.platformId)) return;
this.isLoading = true;
 this.successMessage = '';
  this.errorMessage = '';

    const token = localStorage.getItem('authToken') || '';
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    console.log('Дані магазину:', this.shop);
    this.http.post(this.urlShopCreate, this.shop, { headers }).subscribe({
  next: (response: any) => {
    this.ngZone.run(() => {
      console.log('Магазин успішно додано', response);
  this.successMessage = response.message || 'Магазин успішно додано!';
  this.errorMessage = '';
  this.shop = { name: '', description: '' };
  this.isLoading = false;
  // Очищаємо модель
      this.shop = { name: '', description: '' };

      // Очищаємо стан форми
      shopForm.resetForm();

    });
  },
  error: (error) => {
    this.ngZone.run(() => {
      console.error('Помилка при додаванні магазину', error);
      this.errorMessage = 'Сталася помилка при додаванні магазину.';
      this.isLoading = false;
        // Очищаємо модель
      this.shop = { name: '', description: '' };

      // Очищаємо стан форми
      shopForm.resetForm();

    });
  }
});



}



  getRolesFromToken(token: string): string[] {
    if (!token) return [];

    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return [];

    const payloadJson = atob(payloadBase64);

    try {
      const payload = JSON.parse(payloadJson);
      if (payload.role) {
        return Array.isArray(payload.role) ? payload.role : [payload.role];
      } else if (payload.roles) {
        return Array.isArray(payload.roles) ? payload.roles : [payload.roles];
      }
      return [];
    } catch {
      return [];
    }
  }
}
