import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ENDPOINTS } from '../../../shared/constants/endpoints.constants';
import { Observable } from 'rxjs';
import { IProducto } from '../interfaces/producto.interface';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  constructor(private http: HttpClient) { }

  getTodosProductos(): Observable<IProducto[]> {
    return this.http.get<IProducto[]>(`${ENDPOINTS.api}producto/todos`)
  }

  getProductoNoVendidos(): Observable<IProducto[]>{
    return this.http.get<IProducto[]>(`${ENDPOINTS.api}producto/no-vendidos`)
  }

  getProductoVendidos(): Observable<IProducto[]>{
    return this.http.get<IProducto[]>(`${ENDPOINTS.api}producto/vendidos`)
  }

  saveProducto(producto: FormData): Observable<any>{
      return this.http.post<IProducto>(`${ENDPOINTS.api}producto/register`, producto)
    }

  desactivarProducto(idProducto: string): Observable<IProducto> {
    return this.http.delete<IProducto>(`${ENDPOINTS.api}producto/desactivar/${idProducto}`)
  }

  activarProducto(idProducto: string): Observable<IProducto> {
    return this.http.delete<IProducto>(`${ENDPOINTS.api}producto/activar/${idProducto}`)
  }

  updateProducto(producto: FormData): Observable<any> {
  return this.http.put(`${ENDPOINTS.api}producto/update/${producto.get('id_producto')}`, producto);
}
}