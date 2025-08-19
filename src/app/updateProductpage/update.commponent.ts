import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { isPlatformBrowser } from '@angular/common';
import { NgIf } from '@angular/common';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-updateProductpage',
  templateUrl: './update.commponent.html',
  styleUrls: ['./update.commponent.scss'],
  standalone: true,
  imports: [ReactiveFormsModule,CommonModule, ReactiveFormsModule],
})
export class UpdateProductComponent implements OnInit {
  ProductForm!: FormGroup;
  ProductId!: string;
  shopId!: string;
  private readonly apiUrl = 'https://localhost:7273/api/product';

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  ngOnInit(): void {
    // Отримуємо параметри з URL
    this.ProductId = this.route.snapshot.paramMap.get('id') || '';
    this.shopId = this.route.snapshot.paramMap.get('shopId') || '';

    if (!this.ProductId) {
      console.error('Не передано параметр id у маршруті');
      // Можеш зробити редірект або показати помилку
      return;
    }

    if (!this.shopId) {
      console.warn('shopId не передано у маршруті, навігація після оновлення може не працювати');
      // Якщо хочеш — можна задати дефолт або зробити редірект
    }

    this.initForm();

    if (isPlatformBrowser(this.platformId)) {
      this.loadProductData();
    }
  }

  private initForm(): void {
    this.ProductForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(0)]],
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('authToken') ?? '';
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });
  }

  loadProductData(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.http
      .get<any>(`${this.apiUrl}/${this.ProductId}`, { headers: this.getAuthHeaders() })
      .subscribe({
        next: (product) => this.ProductForm.patchValue(product),
        error: (error) => console.error('Помилка завантаження продукту:', error),
      });
  }

  updateProduct(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.ProductForm.invalid) {
      alert('Будь ласка, заповніть форму правильно.');
      return;
    }

    const updatedProduct = this.ProductForm.value;

    this.http
      .put(`${this.apiUrl}/${this.ProductId}`, updatedProduct, { headers: this.getAuthHeaders() })
      .subscribe({
        next: () => {
          if (this.shopId) {
            // Навігація назад на сторінку продуктів магазину
            this.router.navigate(['/shop/products', this.shopId]);
          } else {
            // Якщо shopId відсутній, навігація на дашборд
            this.router.navigate(['/dashboard']);
          }
        },
        error: (error) => {
          console.error('Помилка оновлення продукту:', error);
          alert(`Помилка оновлення продукту: ${error.status} ${error.statusText}`);
        },
      });
  }
}
