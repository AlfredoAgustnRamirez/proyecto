import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'categoria',
        loadComponent: () =>
          import('./business/categoria/categoria.component').then(m => m.CategoriaComponent)
      },
      {
        path: 'producto',
        loadComponent: () =>
          import('./business/producto/producto.component').then(m => m.ProductoComponent)
      },
      {
        path: 'venta',
        loadComponent: () =>
          import('./business/venta/venta.component').then(m => m.VentaComponent)
      },
      {
        path: 'ventaDetalle',
        loadComponent: () =>
          import('./business/venta-detalle/venta-detalle.component').then(m => m.VentaDetalleComponent)
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./business/dashboard/dashboard.component').then(m => m.DashboardComponent)
      }
    ]
  }
];
