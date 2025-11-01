import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ENDPOINTS } from '../../../shared/constants/endpoints.constants';
import { IVenta } from '../interfaces/venta.interface';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VentaService {

  constructor(private http: HttpClient,) { }

  getProducto(): Observable<IVenta[]>{
    return this.http.get<IVenta[]>(`${ENDPOINTS.api}venta/listar`)
  }

  registrarVenta(idUsuario: string, totalVenta: number, fecha: string, detalles: any[]) {
    const body = { 
      iduser: idUsuario, 
      total_venta: totalVenta, 
      fecha: fecha,
      detalles: detalles,      
    };
    return this.http.post<any>(`${ENDPOINTS.api}venta/register`, body);
  }

  registerVenta2(idUsuario: string, totalVenta: number, fecha: string, detalles: any[]) {
    const body = { 
        iduser: idUsuario, 
        total_venta: totalVenta, 
        fecha: fecha,
        detalles: detalles      
    };
    return this.http.post<any>(`${ENDPOINTS.api}venta/registrar`, body);
}


  desactivarProducto(idProducto: string): Observable<IVenta>{
    return this.http.delete<IVenta>(`${ENDPOINTS.api}venta/desactivar/${idProducto}`)
  }

  registrarVenta2(datosVenta: any) {
    return this.http.post('/api/register', datosVenta);
  }
}
