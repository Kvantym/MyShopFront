import { HttpClient } from "@angular/common/http";
import { Component } from "@angular/core";
import { Router } from '@angular/router';
import { CommonModule, IMAGE_CONFIG } from "@angular/common";
import { RouterModule } from "@angular/router";
import { HttpClientModule } from "@angular/common/http";
import { OnInit } from "@angular/core";
import { isPlatformBrowser } from "@angular/common";
import { Inject } from "@angular/core";
import { NgZone } from "@angular/core";
import { PLATFORM_ID } from "@angular/core";
import { ChangeDetectorRef } from "@angular/core";
import { Observable, of } from 'rxjs';


@Component({
selector : 'app-cart',
templateUrl: './cart.component.html',
styleUrls: ['./cart.component.scss'],
standalone: true,
imports:[CommonModule, RouterModule, HttpClientModule]
})
export class CartComponent implements OnInit{

constructor(private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private cd: ChangeDetectorRef,
     private ngZone: NgZone,){

}

username: string | null = null;
  userRole: string  | null = null;
 cart: any = null;
 idProduct: string | null = null;
 cartItemUpdate: { productId: string; quantity: number } | null = null;
 availableQty: number| null = null;
urlCart = 'https://localhost:7273/api/cart';

  ngOnInit(): void {
 if (isPlatformBrowser(this.platformId)) {
    const token = localStorage.getItem('authToken');
    if (token) {
      this.username = this.getUsernameFromToken(token);
      this.userRole = this.getRoleFromToken(token);

      this.loadCart();
    }

  }
  }

  loadCart() {
    const token = localStorage.getItem('authToken');

  if (!token) {
    console.error("Немає токена, користувач не авторизований");
    return;
  }

  const headers = {
    'Authorization': `Bearer ${token}`
  };
  this.http.get(this.urlCart, {headers}).subscribe({
    next: (cartData: any) => {
      console.log('Cart data:', cartData);
this.cart = cartData || [];
      this.ngZone.run(() => {
        this.cd.markForCheck();
        this.cd.detectChanges();
      });
    },
    error: (err) => {
      console.error('Error loading cart:', err);
    }
  });
}

updateCart(){
  const token = localStorage.getItem('authToken');

  if (!token) {
    console.error("Немає токена, користувач не авторизований");
    return;
  }
   if(this.cart && this.cart.items){
    console.log('Updating cart with productIds:', this.cart.items.map((item: any) => item.productId));

  }

  const headers = {
    'Authorization': `Bearer ${token}`,
     'Content-Type': 'application/json'
  };
  this.http.put(this.urlCart,this.cartItemUpdate,{headers}).subscribe({
    next:(response)=>{
       console.log('Cart updated successfully', response);
    },
     error: (error) => {
      console.error('Error updating cart:', error);
    }
  });
}



getProductById(productId: string): Observable<{ quantity: number } | null> {
  const token = localStorage.getItem('authToken');
  if (!token) {
    console.error("Немає токена, користувач не авторизований");
    return of(null);  // Повертаємо Observable з null, щоб уникнути помилки
  }

  const headers = {
    'Authorization': `Bearer ${token}`
  };

  const url = `https://localhost:7273/api/product/${productId}`;

    return this.http.get<any>(url, { headers });
}



increaseQuantity(index: number) {
  if (this.cart && this.cart.items && this.cart.items[index]) {
    const item = this.cart.items[index];
    const currentQty = Number(item.quantity);
    const productId = item.productId;

    if (!productId) {
      console.error('productId is undefined or null');
      return;
    }

    this.getProductById(productId).subscribe({
      next: (product) => {
        if (!product) {
          console.error('Продукт не знайдено або відсутній доступ');
          return;
        }
        if (currentQty < product.quantity) {
          item.quantity = currentQty + 1;
          this.cartItemUpdate = {
            productId,
            quantity: item.quantity
          };
          this.updateCart();

          this.ngZone.run(() => {
            this.cd.markForCheck();
            this.cd.detectChanges();
          });
        } else {
          alert('Вибачте, більше цього товару в наявності немає.');
        }
      },
      error: (err) => {
        console.error('Помилка при отриманні продукту:', err);
      }
    });
  } else {
    console.warn('Item not found at index', index);
  }
}

decreaseQuantity(index: number){
console.log('increaseQuantity called with index:', index);
if(this.cart&& this.cart.items&&this.cart.items[index]&& this.cart.items[index].quantity>0){
  this.cart.items[index].quantity--;
  this.cartItemUpdate = {
      productId: this.cart.items[index].productId,
      quantity: this.cart.items[index].quantity
    };
  console.log('New quantity:', this.cart.items[index].quantity);
  this.updateCart();
// Примусове оновлення UI
    this.ngZone.run(() => {
      this.cd.markForCheck();
      this.cd.detectChanges();
    });
}else {
    console.warn('Item not found at index', index);
  }

}

removeItem(index: number){
const token = localStorage.getItem('authToken');
  if (!token) {
    console.error("Немає токена, користувач не авторизований");
    return;
  }

  const headers = {
    'Authorization': `Bearer ${token}`
  };

if(this.cart&& this.cart.items && this.cart.items[index]){
const productId = this.cart.items[index].productId;

if(!productId){
   console.warn('productId not found for removal');
      return;
}

const urlDelete = `https://localhost:7273/api/cart/${productId}`;

this.http.delete(urlDelete, {headers}).subscribe({
  next: () => {
     console.log(`Товар з productId=${productId} видалено з корзини`);
        // Видаляємо локально і оновлюємо UI
        this.cart.items.splice(index, 1);
        this.ngZone.run(() => {
          this.cd.markForCheck();
          this.cd.detectChanges();
        });
  },
 error: (err) => {
        console.error('Помилка видалення товару з корзини:', err);
      }
});

}
}

checkout() {
  const UrlCheckout = 'https://localhost:7273/api/cart/checkout';

  const token = localStorage.getItem('authToken');
  if (!token) {
    console.error("Немає токена, користувач не авторизований");
    return;
  }

  const headers = {
    'Authorization': `Bearer ${token}`
  };

  this.http.post(UrlCheckout, {}, { headers }).subscribe({
    next: () => {
      this.ngZone.run(()=>{
        console.log('Замовлення створено');
         this.loadCart();
        this.cd.markForCheck();
       this.cd.detectChanges();
      })
    },
    error: (err) => {
      console.error('Помилка при створенні замовлення:', err);
    }
  });
}


  private getRoleFromToken(token: string): string | null {
  try {
    const payloadBase64 = token.split('.')[1];
    const payloadJson = atob(payloadBase64);
    const payload = JSON.parse(payloadJson);
    return payload.role || null;
  } catch {
    return null;
  }
}


  private getUsernameFromToken(token: string): string | null {
    try {
      const payloadBase64 = token.split('.')[1];
      const payloadJson = atob(payloadBase64);
      const payload = JSON.parse(payloadJson);
      return payload.unique_name || payload.username || null;
    } catch {
      return null;
    }
  }

}
