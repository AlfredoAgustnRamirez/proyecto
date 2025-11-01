import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

import { IVentasDetalles } from './interfaces/ventaDetalle.interface';
import { IVenta } from '../venta/interfaces/venta.interface';
import { VentasDetallesService } from './Services/venta-detalle.service';
import { ProductoService } from '../producto/services/producto.service';

@Component({
  selector: 'app-venta-detalle',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './venta-detalle.component.html',
  styleUrls: ['./venta-detalle.component.css'] 
})
export class VentaDetalleComponent implements OnInit {
  ventasDetalle: IVentasDetalles[] = [];
  ventasDetalleTmp: IVentasDetalles[] = [];
  ventasDetalleDelDia: IVentasDetalles[] = [];
  ventasDetalleDelDiaTmp: IVentasDetalles[] = [];
  ventasDetalleSemana: IVentasDetalles[] = [];
  ventasDetalleSemanaTmp: IVentasDetalles[] = [];
  ventasDetalleMes: IVentasDetalles[] = [];
  ventasDetalleMesTmp: IVentasDetalles[] = [];
  productosAgregados: IVenta[] = [];

  detalleVentaSeleccionada: IVentasDetalles[] = [];
  idCabeceraSeleccionada: number | null = null;
  abrirModalVerVenta = false;
  mostrarVistaPrevia = false;
  ventaSeleccionada: any = null;

  opcionSeleccionada = '';
  fechaVenta = new Date();
  totalVenta = 0;
  ventaRegistrada = false;

  filename = 'ExcelDeVentas.xlsx';

  constructor(
    private ventasDetalles: VentasDetallesService,
    private productoServices: ProductoService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.getVentasDetalles();
    this.getVentasDetallesDia();
    this.getVentasDetallesSemana();
    this.getVentasDetallesMes();
  }

  onSelectChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.opcionSeleccionada = select.value;
  }

  getVentasDetalles() {
    this.ventasDetalles.getVentaDetalle().subscribe({
      next: (ventaDetalle) => {
        this.ventasDetalle = ventaDetalle;
        this.ventasDetalleTmp = ventaDetalle;
      },
      error: (err) => console.error('Error al cargar ventas:', err)
    });
  }

  getVentasDetallesDia() {
    this.ventasDetalles.getVentaDetalleDia().subscribe({
      next: (ventaDetalle) => {
        this.ventasDetalleDelDia = ventaDetalle;
        this.ventasDetalleDelDiaTmp = ventaDetalle;
      },
      error: (err) => console.error('Error al cargar ventas del día:', err)
    });
  }

  getVentasDetallesSemana() {
    this.ventasDetalles.getVentaDetalleSemana().subscribe({
      next: (ventaDetalle) => {
        this.ventasDetalleSemana = ventaDetalle;
        this.ventasDetalleSemanaTmp = ventaDetalle;
      },
      error: (err) => console.error('Error al cargar ventas de la semana:', err)
    });
  }

  getVentasDetallesMes() {
    this.ventasDetalles.getVentaDetalleMes().subscribe({
      next: (ventaDetalle) => {
        this.ventasDetalleMes = ventaDetalle;
        this.ventasDetalleMesTmp = ventaDetalle;
      },
      error: (err) => console.error('Error al cargar ventas del mes:', err)
    });
  }

  exportExcel() {
    let dataToExport: IVentasDetalles[];

    switch (this.opcionSeleccionada) {
      case 'fecha_actual':
        dataToExport = this.ventasDetalleDelDia;
        break;
      case 'fecha_de_la_semana':
        dataToExport = this.ventasDetalleSemana;
        break;
      case 'fecha_mes':
        dataToExport = this.ventasDetalleMes;
        break;
      default:
        dataToExport = this.ventasDetalle;
    }

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ventas');
    XLSX.writeFile(wb, this.filename);
  }

  exportarFacturaPDF() {
    const factura = document.getElementById('factura');
    if (!factura) return;

    html2canvas(factura).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('factura-venta.pdf');
    });
  }

  imprimirFactura(idCabecera: number) {
    this.ventasDetalles.getDetallePorIdCabecera(idCabecera).subscribe({
      next: (detalle) => {
        this.productosAgregados = detalle.map(d => ({
          cod_producto: d.cod_producto ?? '',
          descripcion: d.descripcion ?? '',
          precio: d.precio ? Number(d.precio) : 0
        }));

        this.totalVenta = this.productosAgregados.reduce(
          (acum, p) => acum + (p.precio ?? 0),
          0
        );

        // Crear vista previa
        this.abrirVistaPrevia();
      },
      error: (err) => console.error('Error al cargar detalles de venta:', err)
    });
  }

  abrirVistaPrevia() {
    const facturaHTML = `
    <html>
      <head>
        <title>Vista previa de factura</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
          }
          h1 {
            text-align: center;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f4f4f4;
          }
          .total {
            text-align: right;
            font-weight: bold;
            margin-top: 20px;
          }
          button {
            display: block;
            margin: 20px auto;
            padding: 10px 20px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
          }
          button:hover {
            background: #1e40af;
          }
        </style>
      </head>
      <body>
        <h1>Factura de venta</h1>
        <p><strong>Fecha:</strong> ${new Date().toLocaleDateString()}</p>
        <hr />
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Descripción</th>
              <th>Precio</th>
            </tr>
          </thead>
          <tbody>
            ${this.productosAgregados
        .map(
          p => `
                <tr>
                  <td>${p.cod_producto}</td>
                  <td>${p.descripcion}</td>
                  <td>$${(p.precio ?? 0).toFixed(2)}</td>
                </tr>`
        )
        .join('')}
          </tbody>
        </table>
        <div class="total">Total: $${this.totalVenta.toFixed(2)}</div>
        <button onclick="window.print()">🖨️ Imprimir</button>
      </body>
    </html>
  `;

    const nuevaVentana = window.open('', '_blank', 'width=800,height=600');
    if (nuevaVentana) {
      nuevaVentana.document.open();
      nuevaVentana.document.write(facturaHTML);
      nuevaVentana.document.close();
    } else {
      alert('El bloqueador de ventanas emergentes impidió abrir la vista previa.');
    }
  }


  verVenta(idCabecera: number) {
    this.ventasDetalles.getDetallePorIdCabecera(idCabecera).subscribe({
      next: (detalle) => {
        this.ventaSeleccionada = {
          id_cabecera: idCabecera,
          fecha: new Date().toLocaleDateString(),
          productos: detalle.map(d => ({
            cod_producto: d.cod_producto ?? '',
            descripcion: d.descripcion ?? '',
            precio: d.precio ? Number(d.precio) : 0
          }))
        };

        // Calculamos total aquí
        this.totalVenta = this.ventaSeleccionada.productos.reduce(
          (acum: number, p: { precio?: number }) => acum + (p.precio ?? 0),
          0
        );

        this.mostrarVistaPrevia = true;
      },
      error: (err) => console.error('Error al cargar detalle de venta:', err)
    });
  }

  cerrarVistaPrevia() {
    this.mostrarVistaPrevia = false;
  }

  imprimirVistaPrevia() {
  const printContent = document.getElementById('factura-preview')?.innerHTML;
  if (!printContent) return;

  const popupWin = window.open('', '_blank', 'width=800,height=600');
  if (!popupWin) return;

  // Copiar todos los estilos de la página actual
  const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map(node => node.outerHTML)
    .join('');

  popupWin.document.open();
  popupWin.document.write(`
    <html>
      <head>
        <title>Factura</title>
        ${styles} <!-- Copiamos todos los estilos -->
        <style>
          .no-print { display: none !important; }
          body { padding: 20px; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        ${printContent}
      </body>
    </html>
  `);
  popupWin.document.close();
}

  trackByIndex(index: number): number {
    return index;
  }

}
