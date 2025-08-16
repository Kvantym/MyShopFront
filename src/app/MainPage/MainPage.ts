import { Component, Inject, OnInit, PLATFORM_ID, ChangeDetectorRef, NgZone } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-MainPage',
  templateUrl: './MainPage.html',
  styleUrls: ['./MainPage.scss'],
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule]
})
export class MainPageComponent implements OnInit {
  username: string | null = null;
  userRole: string | null = null;
  ProductsList: any[] = [];
  searchProductList: any[] = [];
  searchText: string = '';
  cart: { items: any[] } = { items: [] };
  addingToCart = false;
  dropdownOpen = false;

  private urlAllProducts = 'https://localhost:7273/api/product/products';
  private urlCart = 'https://localhost:7273/api/cart';

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private cd: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    const token = this.getToken();
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.username = this.getUsernameFromToken(token);
    this.userRole = this.getRoleFromToken(token);

    this.showAllProducts();
    this.loadCart();
  }

  /** ===== Кошик ===== */
  AddToCart(productId: string) {
    if (!productId || this.addingToCart) return;

    if (this.cart.items.some(item => item.productId === productId)) {
      console.log('Товар вже є в кошику');
      return;
    }

    const token = this.getToken();
    if (!token) return;

    this.addingToCart = true;
    const headers = this.getAuthHeaders(token);

    const cartItem = { productId, quantity: 1 };

    this.http.post(this.urlCart, cartItem, { headers }).subscribe({
      next: () => {
        console.log('Товар додано в кошик');
        this.loadCart();
        this.addingToCart = false;
      },
      error: err => {
        console.error('Помилка додавання в кошик:', err);
        this.addingToCart = false;
      }
    });
  }

  loadCart() {
    const token = this.getToken();
    if (!token) return;

    this.http.get(this.urlCart, { headers: this.getAuthHeaders(token) }).subscribe({
      next: (cartData: any) => {
        this.cart = cartData || { items: [] };
      },
      error: err => console.error('Помилка завантаження кошика:', err)
    });
  }

  /** ===== Продукти ===== */
  showAllProducts() {
    this.http.get<any[]>(this.urlAllProducts).subscribe({
      next: products => {
        this.ngZone.run(() => {
          this.ProductsList = products;
          this.searchProductList = products;
          this.cd.detectChanges();
          this.cd.markForCheck();
        });
      },
      error: err => console.error('Помилка завантаження продуктів:', err)
    });
  }

  searchProductByName(name: string) {
    if (!name.trim()) {
      this.searchProductList = [...this.ProductsList];
      return;
    }

    this.http.get<any[]>(`https://localhost:7273/api/product/by-name/${name}`).subscribe({
      next: products => {
        this.searchProductList = products;
        this.cd.detectChanges();
      },
      error: err => console.error('Помилка пошуку продуктів:', err)
    });
  }

  /** ===== Авторизація ===== */
  private getToken(): string | null {
    const token = localStorage.getItem('authToken');
    if (!token) console.warn('authToken відсутній');
    return token;
  }

  private getAuthHeaders(token: string) {
    return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  }

  private getRoleFromToken(token: string): string | null {
    try {
      return JSON.parse(atob(token.split('.')[1])).role || null;
    } catch {
      return null;
    }
  }

  private getUsernameFromToken(token: string): string | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.unique_name || payload.username || null;
    } catch {
      return null;
    }
  }

  /** ===== Навігація ===== */
  goToCart() { this.router.navigate(['/cart']); }
  goToAddShopPage() { this.router.navigate(['/shop/create']); }
  goToShopsUserPage() { this.router.navigate(['/shop/shops']); }
  showInformationForProduct(productId: string) { this.router.navigate(['/product', productId]); }
  goToOrdersUser(){this.router.navigate(['/userOrders', this.username])}
  goToDashboard(){this.router.navigate(['/dashboard'])}

  /** ===== Меню ===== */
  toggleDropdown() { this.dropdownOpen = !this.dropdownOpen; }
  closeDropdown() { setTimeout(() => (this.dropdownOpen = false), 200); }
  logout() { localStorage.removeItem('authToken'); this.router.navigate(['/login']); }
}
