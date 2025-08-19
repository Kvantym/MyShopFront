import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-updateshoppage',
  templateUrl: './updateshoppage.html',
  styleUrls: ['./updateshoppage.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
})
export class UpdateShopComponent implements OnInit {
  shopForm!: FormGroup;
  shopId!: string;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

 ngOnInit(): void {
  const idParam = this.route.snapshot.paramMap.get('id');
  if (!idParam) {
    console.error('Не передано параметр id у маршруті');
    // Можеш перенаправити користувача або показати помилку
    return;
  }

  this.shopId = idParam;
  if (!idParam) {
    console.error('Параметр id некоректний:', idParam);
    return;
  }

  this.shopForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
  });

  if (isPlatformBrowser(this.platformId)) {
    this.loadShopData();
  }
}


  loadShopData(): void {
  if (!isPlatformBrowser(this.platformId)) return;

  const token = localStorage.getItem('authToken') ?? '';
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  // shopId передається як параметр query
  this.http.get<any>(`https://localhost:7273/api/shop/shop`, {
    headers,
    params: { shopId: this.shopId }
  }).subscribe({
    next: (shop) => this.shopForm.patchValue(shop),
    error: (error) => console.error('Помилка завантаження магазину:', error)
  });
}

  updateShop(): void {
  if (!isPlatformBrowser(this.platformId)) return;

  const token = localStorage.getItem('authToken') ?? '';
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  // Додаємо поле shopId у тіло, бо API цього хоче
  const updatedShop = {
    shopId: this.shopId,
    ...this.shopForm.value
  };

  this.http.put(`https://localhost:7273/api/shop`, updatedShop, { headers }).subscribe({
    next: () => this.router.navigate(['/shop/shops']),
    error: (error) => {
      console.error('Помилка оновлення магазину:', error);
      alert(`Помилка оновлення магазину: ${error.status} ${error.statusText}`);
    }
  });
  }
}
