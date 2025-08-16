import { Routes } from '@angular/router';
import { Login } from './login/login'
import { DashboardComponent } from './dashboard/dashboard.commponent';
import { RegisterCustomer } from './register/register-customer.component';
import { RegisterSeller } from './register/register-seller.component';
import { AddShopComponent } from './addshoppage/addshop.commponent';
import { ShowShopsComponent } from './showshopspageforuser/showshopspageforuser';
import { UpdateShopComponent } from './updateshoppage/updateshoppage';
import { AddProductComponent } from './addproductpage/addproductpage';
import { ShowProductsComponent } from './showproductspage/showproductpage.commponent';
import { UpdateProductComponent } from './updateProductpage/update.commponent';
import { ShowProductComponent } from './showproductpage/showproductpage.commponent';
import { CartComponent } from './cart/cart.component';
import { ReviewComponent } from './review/review.component';
import { UpdateReviewComponent } from './updateReview/updateReview';
import { ShowOrderForShop } from './ordersPageforShop/ordersforshop';
import { ShowOrderForUser } from './showpageorderForCustomer/ordersCustomerPage';


export const appRoutes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {path: 'dashboard', component: DashboardComponent},
   { path: 'register/customer', component: RegisterCustomer },
     { path: 'register/seller', component: RegisterSeller },
     {path: 'shop/create', component: AddShopComponent},
     {path: 'shop/shops', component: ShowShopsComponent},
       { path: 'update-shop/:id', component: UpdateShopComponent },
       {path: 'product/add', component: AddProductComponent},
       {path: 'shop/products', component :ShowProductsComponent},
    { path: 'product/update/:id', component: UpdateProductComponent },
{ path: 'product/update/:id/:shopId', component: UpdateProductComponent },
{ path: 'shop/products/:shopId', component: ShowProductsComponent },

{
  path: 'product/:id',
  loadComponent: () =>
    import('./showproductpage/showproductpage.commponent')
      .then(m => m.ShowProductComponent)
},
{path :'cart', component:CartComponent },
{path: 'addreview/:id', component: ReviewComponent},
{
  path: 'update-review/:id/:productId',
  component: UpdateReviewComponent
},
{path: 'product', component : UpdateProductComponent},

{path: 'orders/:shopId', component:ShowOrderForShop},
{path:'userOrders/:username', component: ShowOrderForUser}



];
