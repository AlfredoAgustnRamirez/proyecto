import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
private userId: string;
  private nombre: string; 

  constructor(
    private http: HttpClient
  ) { this.userId = ''; this.nombre = '';}


  getUserId(): string {
    return localStorage.getItem('userId') || '';
  }

  getUserNombre(): string {
    return localStorage.getItem('nombre') || 'invitado';
  }
}
