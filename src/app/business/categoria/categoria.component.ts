import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoriaService } from './services/categoria.service';
import { ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ICategoria } from './interfaces/categoria.interface';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
  ],
  templateUrl: './categoria.component.html',
  styleUrl: './categoria.component.css'
})
export class CategoriaComponent implements OnInit {
  categorias: ICategoria[] = []
  listOfData: ICategoria[] = []
  listOfDataTmp: ICategoria[] = []

  form!: FormGroup;
  isVisible: boolean = false;
  valorinput1: string = '';
  init: boolean = false;
  categoriaId?: string = ''

  constructor(
    private categoriaServices: CategoriaService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {
    // inicializar formulario
    this.initForm();
  }

  ngOnInit() {
    this.getCategoria()
  }

  searchPorDescripcion() {
    const valor = this.valorinput1.toLowerCase();
    this.categorias = this.listOfDataTmp.filter(p =>
      p.descripcion.toLowerCase().includes(valor)
    );
  }

  // inicializa o reinicia el formulario
  initForm() {
    this.form = this.fb.group({
      id_categoria: [''],
      descripcion: ['', Validators.required],
      activo: ['Si']
    });
  }

  openModal() {
    this.initForm()
    this.isVisible = true
  }

  handleCancel() {
    this.isVisible = false
  }

  handleOk() {
    this.init = true
    if (this.form.valid) {
      if (this.categoriaId) {
        this.update()
      } else {
        this.createCategoria()
      }
      this.isVisible = false
    }

  }

  cargarCategorias() {
  this.categoriaServices.getCategorias().subscribe({
    next: (cats) => {
      this.categorias = cats;
    },
    error: (err) => console.error(err)
  });
}

  mostrarMensaje(mensaje: string, tipo: 'green' | 'red' = 'green') {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 3000,
      panelClass: tipo === 'green' ? ['snackbar-success'] : ['snackbar-error']
    });
  }

  update() {
  if (this.form.invalid) {
    Swal.fire({
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Por favor, completa todos los campos antes de continuar.',
      confirmButtonColor: '#3085d6',
    });
    return;
  }

  this.categoriaServices.updateCategoria(this.form.value).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Categoría actualizada',
        text: 'La categoría se actualizó correctamente.',
        confirmButtonColor: '#28a745',
        timer: 2000,
        timerProgressBar: true,
      });

      this.getCategoria();
      this.initForm();
    },
    error: (err) => {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al actualizar la categoría. Intenta nuevamente.',
        confirmButtonColor: '#d33',
      });
    }
  });
}

getCategoria() {
  this.categoriaServices.getCategorias().subscribe({
    next: (categorias) => {
      this.categorias = categorias;         
      this.listOfDataTmp = [...categorias];   
      this.cdr.detectChanges();               
    },
    error: (err) => console.error('Error al cargar categorías', err)
  });
}

  createCategoria() {
  if (this.form.invalid) {
    Swal.fire({
      icon: 'warning',
      title: 'Campos incompletos',
      text: 'Por favor, completa todos los campos antes de continuar.',
      confirmButtonColor: '#3085d6',
    });
    return;
  }

  this.categoriaServices.saveCategoria(this.form.value).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        title: 'Categoría creada exitosamente',
        text: 'La categoría se agregó correctamente al sistema.',
        confirmButtonColor: '#28a745',
        timer: 2000,
        timerProgressBar: true,
      });

      this.getCategoria();
      this.initForm();
    },
    error: (err) => {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Error al crear categoría',
        text: 'Ocurrió un error al guardar la categoría. Intenta nuevamente.',
        confirmButtonColor: '#d33',
      });
    }
  });
}

  activarCategoria(id_categoria: string) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: 'La categoría será activada.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#28a745',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Sí, activar',
    cancelButtonText: 'Cancelar'
  }).then(result => {
    if (result.isConfirmed) {
      this.categoriaServices.activarCategoria(id_categoria).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Categoría activada',
            text: 'La categoría se activó correctamente.',
            confirmButtonColor: '#28a745',
            timer: 2000,
            timerProgressBar: true,
          });
          this.getCategoria();
        },
        error: err => {
          console.error(err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo activar la categoría. Intenta nuevamente.',
            confirmButtonColor: '#d33',
          });
        }
      });
    }
  });
}

  desactivarCategoria(id_categoria: string) {
  Swal.fire({
    title: '¿Estás seguro?',
    text: 'La categoría será desactivada.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Sí, desactivar',
    cancelButtonText: 'Cancelar'
  }).then(result => {
    if (result.isConfirmed) {
      this.categoriaServices.desactivarCategoria(id_categoria).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Categoría desactivada',
            text: 'La categoría se desactivó correctamente.',
            confirmButtonColor: '#28a745',
            timer: 2000,
            timerProgressBar: true,
          });
          this.getCategoria();
        },
        error: err => {
          console.error(err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo desactivar la categoría. Intenta nuevamente.',
            confirmButtonColor: '#d33',
          });
        }
      });
    }
  });
}

  edit(data: ICategoria) {
    this.categoriaId = data.id_categoria
    this.form.patchValue(data)
    this.isVisible = true
  }

  get CategoriaID() {
    return this.form.get('id_categoria')
  }
}
