import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductoService } from './services/producto.service';
import { IProducto } from './interfaces/producto.interface';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { CategoriaService } from '../categoria/services/categoria.service';
import { ICategoria } from '../categoria/interfaces/categoria.interface';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule, 
  ],
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.css'] 
})
export class ProductoComponent implements OnInit {

  productos: IProducto[] = [];
  productosVendidos: IProducto[] = [];
  productosNoVendidos: IProducto[] = [];
  productosTmp: IProducto[] = [];
  productosVendidosTmp: IProducto[] = [];
  productosNoVendidosTmp: IProducto[] = [];
  categorias: ICategoria[] = [];

  init: boolean = false;
  opcionSeleccionada: string = '';
  valorinput1: string = '';
  valorinput2: string = '';

  isVisible: boolean = false;
  form!: FormGroup;
  selectedFile: File | null = null;

  constructor(
    private productoServices: ProductoService,
    private categoriaServices: CategoriaService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {
    // Inicializa ventaTmp con tus datos originales (ejemplo)
    this.productosTmp = [
      { descripcion: '', cod_producto: '' },
    ];
    // Inicializa venta con los datos originales al inicio
    this.productos = this.productosTmp;
    // Obtener el ID del usuario al inicializar el componente
    this.initForm();
  }

  ngOnInit() {
    this.obtenerTodosProductos();
    this.cargarCategorias();
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  handleCancel() {
    this.isVisible = false
  }

  handleOk() {
    this.init = true;

    if (this.form.valid) {
      const id_producto = this.form.get('id_producto')?.value;

      if (id_producto) {
        this.update();
      } else {
        this.createProducto();
      }

      this.isVisible = false;
    }
  }

  createProducto() {
  this.init = true;

  if (this.form.invalid) {
    this.form.markAllAsTouched();
    Swal.fire({
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Por favor, completa todos los campos obligatorios antes de continuar.',
      confirmButtonColor: '#3085d6',
    });
    return;
  }

  // Armar el FormData con los datos del formulario
  const formData = new FormData();
  for (const key in this.form.value) {
    if (this.form.value.hasOwnProperty(key)) {
      formData.append(key, this.form.value[key]);
    }
  }

  // Adjuntar la imagen si fue seleccionada
  if (this.selectedFile) {
    formData.append('imagen', this.selectedFile);
  }

  // Enviar el FormData al backend
  this.productoServices.saveProducto(formData).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Producto creado',
        text: 'El producto se ha creado correctamente.',
        confirmButtonColor: '#28a745',
        timer: 2000,
        timerProgressBar: true,
      });

      this.obtenerTodosProductos();
      this.initForm();        
      this.isVisible = false; 
      this.selectedFile = null; 
    },
    error: (err) => {
      console.error('Error al guardar:', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al crear el producto. Intenta nuevamente.',
        confirmButtonColor: '#d33',
      });
    }
  });
}

  cargarCategorias() {
    this.categoriaServices.getCategorias().subscribe({
      next: (cats) => {
        this.categorias = cats;
      },
      error: (err) => console.error(err)
    });
  }

  // ✅ inicializa o reinicia el formulario
  initForm() {
    this.form = this.fb.group({
      id_producto: [''],
      cod_producto: ['', Validators.required],
      id_categoria: ['', Validators.required],
      descripcion: ['', Validators.required],
      talle: ['', Validators.required],
      cantidad: ['', Validators.required],
      precio: ['', Validators.required],
      imagen: [null],
      activo: ['Si']
    });
  }

  mostrarMensaje(mensaje: string, tipo: 'green' | 'red' = 'green') {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 3000,
      panelClass: tipo === 'green' ? ['snackbar-success'] : ['snackbar-error']
    });
  }

  obtenerTodosProductos() {
    this.productoServices.getTodosProductos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.productosVendidos = productos;
        this.productosVendidosTmp = productos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos', err)
    });
  }

  // Productos vendidos
  obtenerProductosVendidos() {
    this.productoServices.getProductoVendidos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.productosVendidos = productos;
        this.productosVendidosTmp = productos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos vendidos', err)
    });
  }

  // Productos NO vendidos
  obtenerProductosNoVendidos() {
    this.productoServices.getProductoNoVendidos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.productosNoVendidos = productos;
        this.productosNoVendidosTmp = productos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos no vendidos', err)
    });
  }

  desactivarProducto(id: string) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: 'Este producto se desactivará.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, desactivar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      this.productoServices.desactivarProducto(id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Producto desactivado',
            text: 'El producto fue desactivado con éxito.',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
          });
          this.obtenerTodosProductos(); // refresca la lista
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo desactivar el producto.',
            confirmButtonColor: '#d33'
          });
        }
      });
    }
  });
}

activarProducto(id: string) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: 'Este producto se activará nuevamente.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#28a745',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, activar',
    cancelButtonText: 'Cancelar'
  }).then((result) => {
    if (result.isConfirmed) {
      this.productoServices.activarProducto(id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Producto activado',
            text: 'El producto fue activado correctamente.',
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
          });
          this.obtenerTodosProductos();
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo activar el producto.',
            confirmButtonColor: '#d33'
          });
        }
      });
    }
  });
}

  /* -------------------- FILTRO -------------------- */
onSelectChange(event: any): void {
  this.opcionSeleccionada = event.target.value;

  if (this.opcionSeleccionada === 'vendidos') {
    this.obtenerProductosVendidos();
  } else if (this.opcionSeleccionada === 'no_vendidos') {
    this.obtenerProductosNoVendidos();
  } else {
    this.obtenerTodosProductos();
  }
}

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    } else {
      this.selectedFile = null;
    }
  }

  searchPorDescripcion() {
    const valor = this.valorinput1.toLowerCase();
    this.productos = this.productosTmp.filter(p =>
      p.descripcion.toLowerCase().includes(valor)
    );
  }

  searchPorCodigo() {
    const valor = this.valorinput2.toLowerCase();
    this.productos = this.productosTmp.filter(p =>
      p.cod_producto.toLowerCase().includes(valor)
    );
  }

  openModal() {
    this.initForm();
    this.isVisible = true;
  }

  update() {
  if (this.form.invalid) {
    Swal.fire({
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Por favor, completa todos los campos obligatorios.',
      confirmButtonColor: '#3085d6',
    });
    return;
  }

  const formData = new FormData();
  Object.keys(this.form.value).forEach(key => {
    const value = this.form.value[key];
    if (value !== null && value !== undefined) {
      formData.append(key, value);
    }
  });

  if (this.selectedFile) {
    formData.append('imagen', this.selectedFile);
  }

  this.productoServices.updateProducto(formData).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Producto actualizado',
        text: 'El producto fue actualizado correctamente.',
        confirmButtonColor: '#28a745',
        timer: 2000,
        timerProgressBar: true,
      });

      // Refrescar tablas
      this.obtenerProductosNoVendidos();
      this.obtenerProductosVendidos();
      this.obtenerTodosProductos();

      // Limpiar formulario
      this.initForm();
      this.selectedFile = null;
      this.isVisible = false;
    },
    error: (err) => {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al actualizar el producto. Intenta nuevamente.',
        confirmButtonColor: '#d33',
      });
    }
  });
}

  edit(data: IProducto) {

    this.form.patchValue({
      id_producto: data.id_producto,
      cod_producto: data.cod_producto,
      id_categoria: data.id_categoria, 
      descripcion: data.descripcion,
      talle: data.talle,
      cantidad: data.cantidad,
      precio: data.precio,
      imagen: data.imagen,
    });
    this.isVisible = true; 
  }

}
