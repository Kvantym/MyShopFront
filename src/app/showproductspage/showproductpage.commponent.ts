import {
  Component,
  Inject,
  OnInit,
  PLATFORM_ID,
  AfterViewInit,
  NgZone,
  ViewChild,
  ElementRef,
  ChangeDetectorRef
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router ,ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-showproductspage',
  templateUrl: './showproductpage.commponent.html',
  styleUrls: ['./showproductpage.commponent.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class ShowProductsComponent implements OnInit, AfterViewInit {

  readonly urlShops = 'https://localhost:7273/api/shop/shops';
readonly urlProductDelete = 'https://localhost:7273/api/product';
readonly urlUpdateShop='https://localhost:7273/api/shop';
readonly urlGetProductsForShop ='https://localhost:7273/api/product/by-shop';

  userRoles: string[] = [];
  ProductsList: any[] = [];
  shopId: string = '';
  ProductId: string ='';

  isLoading = false;
  successMessage = '';
  errorMessage = '';
  isRefreshBtnVisible = true;


  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdRef: ChangeDetectorRef,private router: Router,
    private route: ActivatedRoute
  ) {}

 ngOnInit(): void {
  if (!isPlatformBrowser(this.platformId)) return;

  const token = localStorage.getItem('authToken') ?? '';
  this.userRoles = this.getRolesFromToken(token);

  // Читаємо shopId з параметрів маршруту (path params)
  this.route.paramMap.subscribe(params => {
    this.shopId = params.get('shopId') || '';
    if (this.shopId) {
      this.loadProducts();
    } else {
      this.errorMessage = 'ID магазину не вказано';
    }
  });
}

updateProduct(ProductId: string) {
  this.router.navigate(['/product/update', ProductId, this.shopId]);
}


  ngAfterViewInit(): void {

  }


viewProducts(shopId: string): void {
 this.loadProducts();
}





deleteProduct(ProductId: string): void {
  if (!confirm('Ви впевнені, що хочете видалити цей товар?')) return;

  const token = localStorage.getItem('authToken') ?? '';
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  this.http.delete(`${this.urlProductDelete}/${ProductId}`, { headers }).subscribe({
    next: () => {
      this.successMessage = 'Товар успішно видалено';
      this.cdRef.detectChanges();
this.loadProducts();
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: (error) => {
      console.error('Помилка при видаленні товару', error);
      this.errorMessage = 'Помилка при видаленні товару';
      this.cdRef.detectChanges();
    }
  });
}


  loadProducts(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });

    this.http.get<any[]>(`${this.urlGetProductsForShop}/${this.shopId}`, { headers })
.subscribe({
      next: (products) => {
        this.ngZone.run(() => {
          console.log('Отримані продукти:', products);
          this.ProductsList = products;
          this.isLoading = false;
          this.successMessage = 'Продукти успішно завантажено';
          this.errorMessage = '';

          setTimeout(() => {
            this.successMessage = '';
            this.cdRef.detectChanges();
          }, 3000);

          this.cdRef.detectChanges();
        });
      },
      error: (error) => {
        this.ngZone.run(() => {
          console.error('Помилка при завантаженні продуктів', error);
          this.isLoading = false;
          this.errorMessage = 'Помилка при завантаженні продуктів';
          this.successMessage = '';
          this.cdRef.detectChanges();
        });
      },
    });
  }



  private getRolesFromToken(token: string): string[] {
    if (!token) return [];

    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return [];

      const payloadJson = atob(payloadBase64);
      const payload = JSON.parse(payloadJson);

      if (payload.role) {
        return Array.isArray(payload.role) ? payload.role : [payload.role];
      }
      if (payload.roles) {
        return Array.isArray(payload.roles) ? payload.roles : [payload.roles];
      }
    } catch {
      // Ігноруємо помилки парсингу токена
    }
    return [];
  }
}
