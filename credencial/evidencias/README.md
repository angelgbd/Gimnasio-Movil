# Evidencias de la Práctica 26

Pruebas ejecutadas en el AVD `Medium_Phone` (Android API 37), conectado como `emulator-5554`.

- `credencial-emulador-vacia.png` y `formulario-error-emulador.png`: pantalla y validación del formulario.
- `camara-abierta-final.png`: la actividad de cámara del emulador con su escena virtual.
- `foto-restaurada-emulador.png`: la app recupera la foto al regresar de la cámara.
- `credencial-guardada-emulador.png`: credencial de prueba guardada con foto.
- `credencial-persistente-emulador.png`: la misma credencial después de cerrar y volver a abrir la app.
- `app-instalada-emulador.png`: pantalla de información de Android para `Mi Credencial`, evidencia de instalación.
- `AndroidManifest.xml` y `capacitor.config.json`: copias de los archivos generados por Capacitor.
- `gradle-debug.log`: salida final de `gradlew assembleDebug`, termina en `BUILD SUCCESSFUL`.

La escena de cámara es una imagen virtual del emulador, no una foto de una persona. La instalación y
persistencia se verificaron en el emulador; no se usó un teléfono físico.
