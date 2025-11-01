import { Component } from '@angular/core';
import { VentaService } from './services/venta.service';
import { ProfileService } from '../profile/services/profile.service';
import { ProductoService } from '../producto/services/producto.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';
import { IVenta } from './interfaces/venta.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { IProducto } from '../producto/interfaces/producto.interface';
import { CommonModule } from '@angular/common';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-venta',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './venta.component.html',
  styleUrls: ['./venta.component.css']
})
export class VentaComponent {
  venta: IVenta[] = [];
  ventaTmp: IVenta[] = [];
  productos: IProducto[] = [];
  productosTmp: IProducto[] = [];
  productosAgregados: IVenta[] = [];

  userId: string = '';
  form!: FormGroup;
  valorinput1: string = '';
  valorinput2: string = '';
  isVisible: boolean = false;
  totalVenta: number = 0;         
  ventaRegistrada: boolean = false;
  fechaVenta: Date = new Date();
  fecha: string = '';
  metodoPago: string = 'efectivo';
  conInteres: boolean = false;
  porcentajeInteres: number = 0;
  descuento: number = 0;

  private ventaSubscription: Subscription | undefined;

  constructor(
    private ventaService: VentaService,
    private profileService: ProfileService,
    private productoServices: ProductoService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
  ) {
    this.ventaTmp = [{ descripcion: '', cod_producto: '' }];
    this.venta = this.ventaTmp;
  }

  ngOnInit() {
    this.initForm();
    this.userId = this.profileService.getUserId();
    if (!this.userId) {
      this.mostrarMensaje('No se pudo obtener el ID de usuario. Por favor, inicia sesión.');
    }
    this.getProductos();
  }

  ngOnDestroy() {
    if (this.ventaSubscription) {
      this.ventaSubscription.unsubscribe();
    }
  }

  searchPorDescripcion() {
    this.productos = this.productosTmp.filter((producto: IProducto) =>
      producto.descripcion.toLocaleLowerCase().includes(this.valorinput1.toLocaleLowerCase())
    );
  }

  searchPorCodigo() {
    this.productos = this.productosTmp.filter((producto: IProducto) =>
      producto.cod_producto.toLocaleLowerCase().includes(this.valorinput2.toLocaleLowerCase())
    );
  }

  private parsePrecio(valor: any): number {
    if (valor == null) return 0;
    if (typeof valor === 'number') return valor;
    let s = String(valor).trim().replace(/\$/g, '').replace(/\s/g, '').replace(/,/g, '');
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  }

  agregarProducto(producto: IProducto) {
    const precioNumerico = this.parsePrecio(producto.precio);
    const productoAgregado: IVenta = {
      id_producto: producto.id_producto || '',
      cod_producto: producto.cod_producto,
      descripcion: producto.descripcion,
      precio: precioNumerico
    };
    this.productosAgregados.push(productoAgregado);
    this.actualizarTotalVenta();
    this.limpiarBusqueda();
  }

  actualizarTotalVenta() {
  const totalProductos = this.productosAgregados.reduce((acc, p) => {
    const precio = Number(p.precio) || 0; 
    return acc + precio;
  }, 0);

  // Calcular interés si aplica
  const interes = this.conInteres
    ? totalProductos * (Number(this.porcentajeInteres) || 0) / 100
    : 0;

  //  Calcular subtotal incluyendo interés
  const subtotalConInteres = totalProductos + interes;

  // Calcular descuento sobre el subtotal
  const descuentoValor = subtotalConInteres * (Number(this.descuento) || 0) / 100;

  // Total final
  const totalFinal = subtotalConInteres - descuentoValor;

  // Guardar total con 2 decimales
  this.totalVenta = Math.round(totalFinal * 100) / 100;

  console.log(
    'Total productos:', totalProductos,
    'Interés:', interes,
    'Descuento:', descuentoValor,
    'Total final:', this.totalVenta
  );
}

  limpiarBusqueda() {
    this.valorinput1 = '';
    this.valorinput2 = '';
    this.searchPorDescripcion();
    this.searchPorCodigo();
  }

  openModal() {
    this.initForm();
    this.isVisible = true;
  }

  handleCancel() {
    this.isVisible = false;
  }

  handleOk() {
    if (this.form.valid) {
      this.agregarProducto(this.form.value);
      this.isVisible = false;
    }
  }

  eliminarProducto(id_producto: string) {
    this.productosAgregados = this.productosAgregados.filter(p => p.id_producto !== id_producto);
    this.actualizarTotalVenta();
    this.searchPorCodigo();
  }

  getProductos() {
    this.productoServices.getTodosProductos().subscribe((productos: IProducto[]) => {
      this.productos = productos;
      this.productosTmp = productos;
    });
  }

  initForm() {
    this.form = this.fb.group({
      id_producto: [''],
      cod_producto: ['', Validators.required],
      descripcion: ['', Validators.required],
      precio: [0, Validators.required],
    });
  }

  mostrarMensaje(mensaje: string, tipo: 'green' | 'red' = 'green') {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 3000,
      panelClass: tipo === 'green' ? ['snackbar-success'] : ['snackbar-error']
    });
  }

  calcularTotalFinal(): number {
    const total = Number(this.totalVenta) || 0;
    const interes = total * (Number(this.porcentajeInteres) / 100);
    const descuento = Number(this.descuento) || 0;
    return total + interes - descuento;
  }

  exportarFacturaPDF() {
    const factura = document.getElementById('factura');
    if (!factura) return;

    html2canvas(factura).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('factura-venta.pdf');
      this.resetValores();
      this.ventaRegistrada = false;
    });
  }

  resetValores() {
    this.totalVenta = 0;
    this.productosAgregados = [];
    this.descuento = 0;
    this.porcentajeInteres = 0;
    this.conInteres = false;
    this.metodoPago = 'efectivo';
  }

  registrarVenta() {
  const total = this.totalVenta;

  if (isNaN(total) || !this.userId) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Total o ID de usuario no válido.',
      confirmButtonColor: '#d33'
    });
    return;
  }

  // Confirmación antes de registrar
  Swal.fire({
    title: '¿Confirmar venta?',
    text: `Se registrará una venta por un total de $${total.toFixed(2)}.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, registrar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      const detalles = this.productosAgregados.map(p => ({
        id_producto: p.id_producto || '',
        precio: this.parsePrecio(p.precio)
      }));

      this.fecha = new Date().toISOString().slice(0, 19).replace('T', ' ');

      this.ventaService.registrarVenta(this.userId, total, this.fecha, detalles).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Venta registrada',
            text: 'La venta fue registrada correctamente.',
            showConfirmButton: false,
            timer: 2500,
            timerProgressBar: true
          });

          // Reset de datos
          this.fechaVenta = new Date();
          this.ventaRegistrada = true;
          this.getProductos();
          this.actualizarTotalVenta();
          this.productosAgregados = [];
        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            title: 'Error al registrar',
            text: `No se pudo registrar la venta: ${error?.message || 'Error desconocido.'}`,
            confirmButtonColor: '#d33'
          });
        }
      });
    }
  });
}
}
