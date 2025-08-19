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
import { Router } from '@angular/router';

@Component({
  selector: 'app-showshopspageforuser',
  templateUrl: './showshopspageforuser.html',
  styleUrls: ['./showshopspageforuser.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class ShowShopsComponent implements OnInit, AfterViewInit {

  readonly urlShops = 'https://localhost:7273/api/shop/shops';
readonly urlShopDelete = 'https://localhost:7273/api/shop';
readonly urlUpdateShop='https://localhost:7273/api/shop';

  userRoles: string[] = [];
  shopsList: any[] = [];

  isLoading = false;
  successMessage = '';
  errorMessage = '';
  isRefreshBtnVisible = true;

  @ViewChild('shopGrid') shopGrid?: ElementRef<HTMLUListElement>;
  @ViewChild('refreshBtn') refreshBtn?: ElementRef<HTMLButtonElement>;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdRef: ChangeDetectorRef,private router: Router
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = localStorage.getItem('authToken') ?? '';
    this.userRoles = this.getRolesFromToken(token);
    console.log('Ролі користувача:', this.userRoles);

    this.loadShops();
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    setTimeout(() => {
      if (this.refreshBtn?.nativeElement) {
        console.log('Примусовий клік кнопки оновлення');
        this.refreshBtn.nativeElement.click();
        this.isRefreshBtnVisible = false;
        this.cdRef.detectChanges();
      } else {
        console.warn('refreshBtn ще не існує');
      }
    }, 50);
  }

updateShop(id: number): void {
  this.router.navigate(['/update-shop', id]);
}

addProduct(shopId: string): void{
    console.log("Додати продукт до магазину з ID:", shopId);
  this.router.navigate(['/product/add'], { queryParams: { shopId } });
}
viewProducts(shopId: string): void {
  // Перехід на сторінку перегляду продуктів конкретного магазину
  console.log("Перегляд продуктів магазину з ID:", shopId);
  this.router.navigate(['/shop/products', shopId]);
}


deleteShop(shopId: string): void{
if (!confirm('Ви впевнені, що хочете видалити цей магазин?')) return;

  const token = localStorage.getItem('authToken') ?? '';
  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

   this.http.delete(`${this.urlShopDelete}/${shopId}`, { headers }).subscribe({
    next: () => {
      this.successMessage = 'Магазин успішно видалено';
      this.shopsList = this.shopsList.filter(shop => shop.id !== shopId);
      this.cdRef.detectChanges();

      setTimeout(() => this.successMessage = '', 3000);
    },
    error: (error) => {
      console.error('Помилка при видаленні магазину', error);
      this.errorMessage = 'Помилка при видаленні магазину';
      this.cdRef.detectChanges();
    }
  });
}

  loadShops(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });

    this.http.get<any[]>(this.urlShops, { headers }).subscribe({
      next: (shops) => {
        this.ngZone.run(() => {
          console.log('Отримані магазини:', shops);
          this.shopsList = shops;
          this.isLoading = false;
          this.successMessage = 'Магазини успішно завантажено';
          this.errorMessage = '';

          this.triggerGridAnimation();

          setTimeout(() => {
            this.successMessage = '';
            this.cdRef.detectChanges();
          }, 3000);

          this.cdRef.detectChanges();
        });
      },
      error: (error) => {
        this.ngZone.run(() => {
          console.error('Помилка при завантаженні магазинів', error);
          this.isLoading = false;
          this.errorMessage = 'Помилка при завантаженні магазинів';
          this.successMessage = '';
          this.cdRef.detectChanges();
        });
      },
    });
  }

  private triggerGridAnimation(): void {
    if (!this.shopGrid) return;

    const grid = this.shopGrid.nativeElement;
    grid.classList.remove('updated-grid');
    void grid.offsetWidth; // Тригер перезапуску анімації
    grid.classList.add('updated-grid');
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
  goToOrders(shopId : string){
    this.router.navigate(['/orders', shopId]);
  }
}
