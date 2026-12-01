import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { App as CapacitorApp } from '@capacitor/app';
import { Camera, CameraDirection, type MediaResult } from '@capacitor/camera';
import {
  IonApp,
  IonAvatar,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Almacen, type Membresia } from './servicios/almacen';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    IonApp,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonAvatar,
    IonCard,
    IonCardContent,
    IonNote,
  ],
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly almacen = inject(Almacen);
  protected readonly foto = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly guardando = signal(false);

  constructor() {
    void CapacitorApp.addListener('appRestoredResult', (evento) => {
      if (evento.pluginId !== 'Camera' || evento.methodName !== 'takePhoto' || !evento.success) return;
      this.aplicarFoto((evento.data as MediaResult | undefined)?.thumbnail);
    });
  }

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    membresia: ['basica' as Membresia, Validators.required],
  });

  async ngOnInit(): Promise<void> {
    try {
      await this.almacen.cargar();
      const credencial = this.almacen.credencial();
      if (credencial) {
        this.form.setValue({ nombre: credencial.nombre, membresia: credencial.membresia });
        this.foto.set(credencial.foto);
      }
    } catch {
      this.aviso.set('No se pudo cargar la credencial guardada.');
    }
  }

  protected async tomarFoto(): Promise<void> {
    this.aviso.set(null);
    try {
      const resultado = await Camera.takePhoto({
        quality: 70,
        targetWidth: 480,
        targetHeight: 480,
        cameraDirection: CameraDirection.Front,
      });
      this.aplicarFoto(resultado.thumbnail);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e);
      if (!/cancel/i.test(mensaje)) this.aviso.set(`No se pudo usar la cámara: ${mensaje}`);
    }
  }

  private aplicarFoto(base64: string | undefined): void {
    if (!base64) {
      this.aviso.set('La cámara no devolvió una foto. Inténtalo de nuevo.');
      return;
    }
    this.foto.set(base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`);
    this.aviso.set(null);
  }

  protected async guardar(): Promise<void> {
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    try {
      await this.almacen.guardar({ ...this.form.getRawValue(), foto: this.foto() });
    } catch {
      this.aviso.set('No se pudo guardar la credencial. Inténtalo de nuevo.');
    } finally {
      this.guardando.set(false);
    }
  }

  protected async borrar(): Promise<void> {
    this.aviso.set(null);
    try {
      await this.almacen.borrar();
      this.form.reset();
      this.foto.set(null);
    } catch {
      this.aviso.set('No se pudo borrar la credencial. Inténtalo de nuevo.');
    }
  }
}
