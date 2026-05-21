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
  Departamento,
  CrearDepartamentoDTO,
  ActualizarDepartamentoDTO,
} from '../models/departamento.model';
import { DepartamentoService } from '../service/Departamento.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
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
  ]
})
export class Tab3Page implements ViewWillEnter {
  private readonly departamentoService = inject(DepartamentoService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  departamentos: Departamento[] = [];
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
      header: 'Nuevo departamento',
      inputs: [
        { name: 'descrip', type: 'text', placeholder: 'Descripción'},
        { name: 'responsable', type: 'text', placeholder: 'Responsable' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            const dto: CrearDepartamentoDTO = {
              descrip: (data?.descrip ?? '').trim(),
              responsable: (data?.responsable ?? '').trim(),
            };
            if (!dto.descrip || !dto.responsable) {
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

  async abrirEditar(departamento: Departamento, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alertCtrl.create({
      header: 'Editar departamento',
      subHeader: `IdDepartamento ${departamento.idDepartamento}`,
      inputs: [
        { name: 'descrip', type: 'text', value: departamento.descrip, placeholder: 'Descripción' },
        { name: 'responsable', type: 'text', value: departamento.responsable, placeholder: 'Responsable' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            const dto: ActualizarDepartamentoDTO = {
              descrip: (data?.descrip ?? '').trim(),
              responsable: (data?.responsable ?? '').trim(),
            };
            if (!dto.descrip || !dto.responsable) {
              this.mostrarToast('Todos los campos son requeridos', 'warning');
              return false;
            }
            this.actualizar(departamento.idDepartamento, dto);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async confirmarEliminar(departamento: Departamento, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    const alert = await this.alertCtrl.create({
      header: 'Eliminar departamento',
      message: `¿Seguro que quieres eliminar el departamento de "${departamento.descrip}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.eliminar(departamento.idDepartamento),
        },
      ],
    });
    await alert.present();
  }

  private crear(dto: CrearDepartamentoDTO): void {
    this.departamentoService.crear(dto).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Departamento creado', 'success');
          this.cargar();
        } else {
          this.mostrarToast(response.msg || 'No se pudo crear el departamento', 'warning');
        }
      },
      error: () => this.mostrarToast('Error de conexion con el servidor', 'danger'),
    });
  }

  private actualizar(idDepartamento: number, dto: ActualizarDepartamentoDTO): void {
    this.departamentoService.actualizar(idDepartamento, dto).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Departamento actualizado', 'success');
          this.cargar();
        } else {
          this.mostrarToast(response.msg || 'No se pudo actualizar', 'warning');
        }
      },
      error: () => this.mostrarToast('Error de conexion con el servidor', 'danger'),
    });
  }

  private eliminar(idDepartamento: number): void {
    this.departamentoService.eliminar(idDepartamento).subscribe({
      next: (response) => {
        if (response.status) {
          this.mostrarToast('Departamento eliminado', 'success');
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

    this.departamentoService.obtenerTodos().subscribe({
      next: (response) => {
        if (response.status && response.value) {
          this.departamentos = response.value;
        } else {
          this.error = response.msg || 'No se pudieron cargar los departamentos';
          this.departamentos = [];
        }
        this.cargando = false;
        onDone?.();
      },
      error: () => {
        this.error = 'Error de conexion con el servidor';
        this.departamentos = [];
        this.cargando = false;
        onDone?.();
      },
    });
  }
}
