# Evidencias de la práctica 25

Las capturas `catalogo-emulador.png`, `distancia-emulador.png`, `sin-permiso-emulador.png`, `app-instalada-emulador.png` y `expo-go-emulador.png` se obtuvieron con ADB desde el AVD Android `Medium_Phone` (emulador; no son capturas de un teléfono físico). La coordenada GPS se simuló en Ciudad Obregón, junto al gimnasio configurado, por eso la distancia visible es 0.0 km.

- `AndroidManifest.xml`: copia del manifiesto generado por Expo Prebuild; contiene los permisos coarse y fine de ubicación.
- `gradle-release.log`: salida completa de `gradlew clean assembleRelease`; termina en `BUILD SUCCESSFUL`.
- `catalogo-emulador.png`: catálogo de clases cargado.
- `distancia-emulador.png`: distancia calculada con ubicación simulada.
- `sin-permiso-emulador.png`: aplicación después de denegar el permiso; el catálogo sigue funcionando.
- `app-instalada-emulador.png`: aplicación release abierta en el emulador. La instalación también se verificó con `adb shell pm path mx.itson.titanes`.
- `expo-go-emulador.png`: catálogo ejecutándose con Expo Go para SDK 58.

Para el catálogo del emulador se usó un servidor fixture temporal con datos del seed provisto. La base MySQL local del backend no aceptó las credenciales configuradas, así que la API original no pudo autenticarse; el fixture no forma parte del repositorio.
