# Práctica 26 — Mi credencial del gimnasio: Ionic, Capacitor y el APK

**Entrega:** rama `practica-26` del repositorio `Gimnasio-Movil`.

## Objetivo

Hacer la **credencial digital** del socio: nombre, membresía y **foto tomada con la cámara del
teléfono**. Se guarda **en el teléfono** y al abrir la app ya está ahí. Al final, generar su **APK**.

## Las tecnologías de hoy

| Tecnología | Qué es | Para qué la usamos |
|---|---|---|
| **Angular** | El framework de la Unidad IV | La pantalla y el formulario, igual que en el panel |
| **Ionic** | Una librería de componentes con aspecto de app (`<ion-header>`, `<ion-button>`, `<ion-input>`…) | Que la web **se vea** como una app de teléfono. Sólo es la vista |
| **Capacitor** | La herramienta que mete tu web dentro de una app nativa (Android o iOS) y le da **plugins** | Generar el APK y usar funciones del teléfono |
| **Plugin** | Un paquete con la misma función en TypeScript para cada plataforma | `@capacitor/camera` (la cámara) y `@capacitor/preferences` (guardar datos) |
| **WebView** | El navegador sin barra que usa la app de Android para mostrar tu web | Es donde corre tu Angular dentro del APK |

Es una **aplicación híbrida**: por fuera se instala como cualquier app; por dentro es una página
web de Angular.

## Implementación entregada

- `src/app/servicios/almacen.ts` implementa cargar, guardar y borrar con Preferences.
- `src/app/app.ts` conecta el formulario reactivo, la cámara y el servicio de almacenamiento.
- `src/app/app.html` presenta el formulario y la credencial con componentes Ionic.
- El listener `appRestoredResult` recupera la foto si Android reinicia la actividad mientras abre la cámara.
- `evidencias/` contiene capturas del emulador y los archivos generados por Capacitor.

## Antes de empezar

- Android Studio instalado (ya lo usaste en la Práctica 25).
- Esta entrega ya está dentro de `Gimnasio-Movil/credencial/`, en la rama `practica-26`.

```bash
cd credencial
npm ci
ng serve
```

Abre `http://localhost:4200` con la vista de celular de DevTools (F12 → ícono de teléfono): debe
salir la barra «Mi credencial».

---

## Paso 1 · Guardar en el teléfono

Crea `src/app/servicios/almacen.ts`:

```ts
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type Membresia = 'basica' | 'plus' | 'premium';

export interface Credencial {
  nombre: string;
  membresia: Membresia;
  foto: string | null;
}

const LLAVE = 'credencial';

@Injectable({ providedIn: 'root' })
export class Almacen {
  readonly credencial = signal<Credencial | null>(null);

  async cargar(): Promise<void> {
    const { value } = await Preferences.get({ key: LLAVE });
    this.credencial.set(value ? (JSON.parse(value) as Credencial) : null);
  }

  async guardar(c: Credencial): Promise<void> {
    await Preferences.set({ key: LLAVE, value: JSON.stringify(c) });
    this.credencial.set(c);
  }

  async borrar(): Promise<void> {
    await Preferences.remove({ key: LLAVE });
    this.credencial.set(null);
  }
}
```

`Preferences` guarda texto con una llave: en el navegador usa `localStorage`; en el teléfono, el
almacenamiento de Android.

## Paso 2 · La lógica de la pantalla y la cámara

Reemplaza `src/app/app.ts`:

```ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraDirection } from '@capacitor/camera';
import {
  IonAvatar, IonButton, IonCard, IonCardContent, IonContent, IonHeader, IonInput,
  IonItem, IonList, IonNote, IonSelect, IonSelectOption, IonTitle, IonToolbar,
} from '@ionic/angular';
import { Almacen, type Membresia } from './servicios/almacen';

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonInput, IonSelect, IonSelectOption, IonButton, IonAvatar, IonCard, IonCardContent, IonNote,
  ],
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly almacen = inject(Almacen);
  protected readonly foto = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    membresia: ['basica' as Membresia, Validators.required],
  });

  async ngOnInit(): Promise<void> {
    await this.almacen.cargar();
  }

  protected async tomarFoto(): Promise<void> {
    try {
      const resultado = await Camera.takePhoto({
        quality: 70,
        targetWidth: 480,
        targetHeight: 480,
        cameraDirection: CameraDirection.Front,
      });
      const base64 = resultado.thumbnail;
      if (base64) {
        this.foto.set(base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`);
      }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e);
      if (!/cancel/i.test(mensaje)) this.aviso.set(`No se pudo usar la cámara: ${mensaje}`);
    }
  }

  protected async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    await this.almacen.guardar({ ...this.form.getRawValue(), foto: this.foto() });
  }

  protected async borrar(): Promise<void> {
    await this.almacen.borrar();
    this.form.reset();
    this.foto.set(null);
  }
}
```

## Paso 3 · La vista con Ionic

Reemplaza `src/app/app.html`:

```html
<ion-header>
  <ion-toolbar>
    <ion-title>Mi credencial</ion-title>
  </ion-toolbar>
</ion-header>

<ion-content class="ion-padding">
  @if (aviso(); as a) {
    <ion-note color="danger">{{ a }}</ion-note>
  }

  @if (almacen.credencial(); as c) {
    <ion-card>
      <ion-card-content style="text-align: center">
        <ion-avatar style="width: 140px; height: 140px; margin: 0 auto 12px">
          <img [src]="c.foto ?? 'avatar.svg'" alt="Foto del socio" />
        </ion-avatar>
        <h1 style="margin: 0">{{ c.nombre }}</h1>
        <p style="text-transform: uppercase; font-weight: 700">Membresía {{ c.membresia }}</p>
      </ion-card-content>
    </ion-card>
    <ion-button expand="block" fill="clear" color="danger" (click)="borrar()">Borrar credencial</ion-button>
  } @else {
    <div style="text-align: center; margin: 8px 0 16px">
      <ion-avatar style="width: 120px; height: 120px; margin: 0 auto 12px">
        <img [src]="foto() ?? 'avatar.svg'" alt="" />
      </ion-avatar>
      <ion-button (click)="tomarFoto()">Tomar foto</ion-button>
    </div>

    <form [formGroup]="form" (ngSubmit)="guardar()">
      <ion-list>
        <ion-item>
          <ion-input label="Nombre completo" labelPlacement="floating" formControlName="nombre"
                     errorText="Escribe al menos 3 letras" />
        </ion-item>
        <ion-item>
          <ion-select label="Membresía" formControlName="membresia" interface="popover">
            <ion-select-option value="basica">Básica</ion-select-option>
            <ion-select-option value="plus">Plus</ion-select-option>
            <ion-select-option value="premium">Premium</ion-select-option>
          </ion-select>
        </ion-item>
      </ion-list>
      <ion-button expand="block" type="submit">Guardar credencial</ion-button>
    </form>
  }
</ion-content>
```

En el navegador: **Tomar foto** abre la webcam (sin webcam, un selector de archivo). Llena el
nombre, guarda, y recarga la página: la credencial **sigue ahí**. En DevTools abre **Application →
Local Storage → `http://localhost:4200`** y revisa `CapacitorStorage.credencial`; Preferences usa
esa clave con el prefijo de Capacitor en el navegador.

## Paso 4 · El APK

```bash
ng build
npx cap add android
npx cap open android
```

En Android Studio espera a que termine *Gradle sync* y luego *Build → Generate App Bundles or APKs
→ Generate APKs*. El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Instálalo:
ahora **Tomar foto** abre la cámara de Android.

> Aquí el APK *debug* sí sirve: Capacitor copia tu web **dentro** del APK.

**Cada vez que cambies el código:**

```bash
ng build
npx cap sync
```

y vuelve a generar el APK. Si no haces `cap sync`, el APK sigue con la versión vieja.

---

## Entregable

El repositorio **`Gimnasio-Movil`**, rama `practica-26`, con el proyecto en `credencial/` y una
carpeta `evidencias/` con capturas de:

1. La credencial en el navegador, con la foto de la webcam.
2. El formulario con el error del nombre.
3. Android Studio con `BUILD SUCCESSFUL`.
4. **Del teléfono:** la app en el menú, la cámara abierta y la credencial con la foto.

**El `.apk` no se sube al repositorio**: súbelo a iVirtual junto con el enlace.

## Respuestas

1. **¿Qué hace Ionic y qué hace Capacitor? ¿Por qué se necesitan los dos?** Ionic aporta los
   componentes y estilos de interfaz (`ion-*`) para construir una experiencia de app con Angular.
   Capacitor empaqueta la aplicación web dentro de Android/iOS y conecta JavaScript con funciones
   nativas mediante plugins, como Camera y Preferences. Juntos dan la interfaz y el puente nativo.
2. **¿Qué hace `Preferences.set` en el navegador y qué hace en Android?** Guarda el JSON de la
   credencial bajo `CapacitorStorage.credencial` en `localStorage` cuando corre como web. En Android
   el plugin lo escribe en las preferencias persistentes nativas de la app; no depende del
   navegador ni de una base de datos remota.
3. **¿En qué se diferencia de la app React Native de la Práctica 25?** Esta app ejecuta Angular,
   Ionic y HTML/CSS dentro de un WebView empaquetado por Capacitor. React Native ejecuta JavaScript
   y dibuja `View`, `Text` e `Image` como componentes nativos; no muestra una página en WebView.
4. **¿Qué hay en `android/app/src/main/assets/public/` y de dónde salió?** Está la web compilada:
   `index.html`, los bundles JavaScript y CSS, y recursos como `avatar.svg` y `favicon.ico`. Angular
   los genera en `dist/credencial/browser`; Capacitor los copia al proyecto Android al ejecutar
   `npx cap add android` o `npx cap sync`.
5. **¿Qué hay en `capacitor.config.json`?** `appId`, `appName` y `webDir`, derivados de
   `capacitor.config.ts`. Capacitor crea esa copia para que la app Android sepa qué identificador y
   qué carpeta web usar.
6. **¿Qué permisos aparecen en el `AndroidManifest.xml` generado?** El único permiso explícito es
   `android.permission.INTERNET`. En esta configuración, Camera abre la actividad de cámara de
   Android y no necesita declarar `CAMERA`; ese permiso sería necesario si se configurara el plugin
   para guardar la foto en la galería (`saveToGallery: true`).
7. **¿Por qué hay que correr `npx cap sync` después de cambiar el código?** `ng build` crea una
   versión nueva de la web, y `cap sync` copia esos archivos a Android y sincroniza la configuración
   y los plugins nativos. Sin eso, Android puede conservar los assets o dependencias anteriores y
   el APK mostraría la versión vieja.

## Evidencias

En `evidencias/` están las capturas de la app instalada, la cámara virtual del emulador, la foto
recuperada y la credencial guardada, además del manifiesto, configuración y registro `BUILD
SUCCESSFUL`. La app y el APK se probaron en el emulador Android; no en un teléfono físico. Para
comprobar el respaldo web, ejecuta `ng serve` y revisa DevTools → Application → Local Storage →
`http://localhost:4200` → `CapacitorStorage.credencial`. El APK debug generado no se incluye en Git.

## Fuentes

- [Preferences de Capacitor 8](https://capacitorjs.com/docs/v8/apis/preferences)
- [Camera de Capacitor 8](https://capacitorjs.com/docs/v8/apis/camera)
- [App de Capacitor 8 — recuperación de resultados](https://capacitorjs.com/docs/v8/apis/app)

## Si algo falla

| Síntoma | Qué hacer |
|---|---|
| `NG8001: 'ion-…' is not a known element` | Falta ese componente en los `imports` de `app.ts` |
| «Tomar foto» no abre la webcam en la PC | Revisa que `main.ts` tenga `defineCustomElements(window)` |
| `Could not find the web assets directory` | Corre `ng build` antes de `npx cap add android` |
| El APK tiene la versión vieja | `ng build`, `npx cap sync` y vuelve a generar el APK |
| `SDK location not found` | Abre el proyecto con `npx cap open android` |
| La credencial se borra al reinstalar | Instala encima, sin desinstalar la app |
