import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = "https://localhost:7273/api/auth";

  constructor(private http: HttpClient){}

  registerCustomer(user:any): Observable<any>{
    return this.http.post(`${this.baseUrl}/register-customer`, user);
  }
  registerSeller(user:any): Observable<any>{
    return this.http.post(`${this.baseUrl}/register-seller`, user);
  }
  login(user: any): Observable<any>{
return this.http.post(`${this.baseUrl}/login`, user);
  }
  logout(){
    localStorage.removeItem('authToken');
  }
}
