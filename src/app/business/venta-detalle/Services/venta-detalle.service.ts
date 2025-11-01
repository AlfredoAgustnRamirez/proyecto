import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ENDPOINTS } from '../../../shared/constants/endpoints.constants';
import { Observable } from 'rxjs';
import { IVentasDetalles } from '../interfaces/ventaDetalle.interface';

@Injectable({
  providedIn: 'root'
})
export class VentasDetallesService {

  constructor(
    private http: HttpClient,
  ) { }

  getVentaDetalle(): Observable<IVentasDetalles[]>{
    return this.http.get<IVentasDetalles[]>(`${ENDPOINTS.api}ventaDetalle/listar`)
  }

  getDetallePorIdCabecera(idCabecera: number) {
  return this.http.get<IVentasDetalles[]>(`${ENDPOINTS.api}ventaDetalle/listar/${idCabecera}`);
}

  getVentaDetalleDia(): Observable<IVentasDetalles[]>{
    return this.http.get<IVentasDetalles[]>(`${ENDPOINTS.api}ventaDetalle/listar/ventaDia`)
  }

  getVentaDetalleSemana(): Observable<IVentasDetalles[]>{
    return this.http.get<IVentasDetalles[]>(`${ENDPOINTS.api}ventaDetalle/listar/ventaSemana`)
  }

  getVentaDetalleMes(): Observable<IVentasDetalles[]>{
    return this.http.get<IVentasDetalles[]>(`${ENDPOINTS.api}ventaDetalle/listar/ventaMes`)
  }

}
