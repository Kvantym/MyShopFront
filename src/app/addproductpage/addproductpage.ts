import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';


@Component({
  selector: 'app-addproductpage',
  templateUrl: './addproductpage.html',
  styleUrls: ['./addproductpage.scss'],
  standalone: true,
  imports: [FormsModule,CommonModule]
})
export class AddProductComponent implements OnInit{

urlProductAdd = 'https://localhost:7273/api/product'
  successMessage: string = '';
errorMessage: string = '';
 shopId: string = '';

product={
    name: '',
  description: '',
  price: 0,
  category: '',
  shopId: '',
  quantity : 0
}

constructor(private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object){}

ngOnInit(): void{
 const id = this.route.snapshot.queryParamMap.get('shopId');
    if (id) {
      this.shopId = id;
      this.product.shopId = id;
    } else {
      this.errorMessage = 'Не передано shopId!';
    }
}

addProduct(form: NgForm): void{
if(form.invalid) return;
const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    this.http.post(this.urlProductAdd, this.product, { headers }).subscribe({
      next: () => {
        this.successMessage = 'Продукт успішно додано!';
        form.resetForm();
      },
      error: (err) => {
        this.errorMessage = 'Помилка при додаванні продукту: ' + err.statusText;
        console.error(err);
      }
    });

}



}


