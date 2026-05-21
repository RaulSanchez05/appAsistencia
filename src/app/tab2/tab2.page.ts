import { Component, inject } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { ViewWillEnter } from '@ionic/angular';
import {
  AlertController,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, create, trash } from 'ionicons/icons';
import {
  ActualizarAlumnoDTO,
  Alumno,
  CrearAlumnoDTO,
} from '../models/alumno.model';
import { AlumnoService } from '../service/Alumno.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonLabel,
    IonNote,
    IonSpinner,
    IonText,
    IonRefresher,
    IonRefresherContent,
    IonFab,
    IonFabButton,
    IonIcon,
    UpperCasePipe,
  ],
})
export class Tab2Page implements ViewWillEnter {
  private readonly alumnoService = inject(AlumnoService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  alumnos: Alumno[] = [];
  cargando = false;
  error = '';

  constructor() {
    addIcons({ add, create, trash });
  }

  ionViewWillEnter(): void {
    this.cargar();
  }

  recargar(event: RefresherCustomEvent): void {
    this.cargar(() => event.target.complete());
  }

  async abrirCrear(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Nuevo alumno',
      inputs: [
        { name: 'nombre', type: 'text', placeholder: 'Nombre' },
        { name: 'apellidos', type: 'text', placeholder: 'Apellidos' },
        { name: 'tel', type: 'tel', placeholder: 'Telefono' },
        { name: 'correo', type: 'email', placeholder: 'Correo' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            const dto: CrearAlumnoDTO = {
              nombre: (data?.nombre ?? '').trim(),
              apellidos: (data?.apellidos ?? '').trim(),
              tel: (data?.tel ?? '').trim(),
              correo: (data?.correo ?? '').trim(),
            };
            if (!dto.nombre || !dto.apellidos || !dto.tel || !dto.correo) {
              this.mostrarToast('Todos los campos son requeridos', 'warning');
              return false;
            }
            this.crear(dto);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async abrirEditar(alumno: Alumno, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alertCtrl.create({
      header: 'Editar alumno',
      subHeader: `Matricula ${alumno.matricula}`,
      inputs: [
        { name: 'nombre', type: 'text', value: alumno.nombre, placeholder: 'Nombre' },
        { name: 'apellidos', type: 'text', value: alumno.apellidos, placeholder: 'Apellidos' },
        { name: 'tel', type: 'tel', value: alumno.tel, placeholder: 'Telefono' },
        { name: 'correo', type: 'email', value: alumno.correo, placeholder: 'Correo' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            const dto: ActualizarAlumnoDTO = {
              nombre: (data?.nombre ?? '').trim(),
              apellidos: (data?.apellidos ?? '').trim(),
              tel: (data?.tel ?? '').trim(),
              correo: (data?.correo ?? '').trim(),
              isActivo: alumno.isActivo,
            };
            if (!dto.nombre || !dto.apellidos || !dto.tel || !dto.correo) {
              this.mostrarToast('Todos los campos son requeridos', 'warning');
              return false;
            }
            this.actualizar(alumno.matricula, dto);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async confirmarEliminar(alumno: Alumno, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alertCtrl.create({
      header: 'Eliminar alumno',
      message: `¿Seguro que quieres eliminar a "${alumno.nombre} ${alumno.apellidos}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.eliminar(alumno.matricula),
        },
      ],
    });
    await alert.present();
  }

  private crear(dto: CrearAlumnoDTO): void {
    this.alumnoService.crear(dto).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Alumno creado', 'success');
          this.cargar();
        } else {
          this.mostrarToast(response.msg || 'No se pudo crear el alumno', 'warning');
        }
      },
      error: () => this.mostrarToast('Error de conexion con el servidor', 'danger'),
    });
  }

  private actualizar(matricula: number, dto: ActualizarAlumnoDTO): void {
    this.alumnoService.actualizar(matricula, dto).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Alumno actualizado', 'success');
          this.cargar();
        } else {
          this.mostrarToast(response.msg || 'No se pudo actualizar', 'warning');
        }
      },
      error: () => this.mostrarToast('Error de conexion con el servidor', 'danger'),
    });
  }

  private eliminar(matricula: number): void {
    this.alumnoService.eliminar(matricula).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Alumno eliminado', 'success');
          this.cargar();
        } else {
          this.mostrarToast(response.msg || 'No se pudo eliminar', 'warning');
        }
      },
      error: () => this.mostrarToast('Error de conexion con el servidor', 'danger'),
    });
  }

  private async mostrarToast(
    msg: string,
    color: 'success' | 'warning' | 'danger' = 'success',
  ): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2500,
      position: 'bottom',
      color,
    });
    await toast.present();
  }

  private cargar(onDone?: () => void): void {
    this.cargando = true;
    this.error = '';

    this.alumnoService.obtenerTodos().subscribe({
      next: (response) => {
        if (response.status && response.value) {
          this.alumnos = response.value;
        } else {
          this.error = response.msg || 'No se pudieron cargar los alumnos';
          this.alumnos = [];
        }
        this.cargando = false;
        onDone?.();
      },
      error: () => {
        this.error = 'Error de conexion con el servidor';
        this.alumnos = [];
        this.cargando = false;
        onDone?.();
      },
    });
  }
}
