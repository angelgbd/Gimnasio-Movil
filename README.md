Respuestas de la práctica

  ¿En qué se diferencia una app de React Native de una página web dentro de una app? React
   Native ejecuta JavaScript dentro de la app y representa componentes como View, Text e Image
   con vistas nativas de Android. Una página web dentro de una app representa HTML y CSS en un
   navegador integrado (WebView).
   
2. ¿Qué archivos de la app de React se reusaron sin cambios y por qué? src/tipos.ts,
   src/servicios/api.ts, src/servicios/gimnasio.ts y src/hooks/useClases.ts. Los tipos,
   Axios, las llamadas a la API y los hooks de estado y efectos no dependen del DOM; la interfaz sí
   se adaptó a componentes nativos. El cliente api.ts ya usaba EXPO_PUBLIC_API_URL, por eso
   recibe la IP de la computadora desde la configuración local sin cambiar su código.
   
4. ¿Por qué en el celular no sirve http://localhost:3000? localhost siempre apunta al mismo
   dispositivo que hace la petición. En el teléfono se refiere al teléfono, no a la computadora
   donde corre el backend. Hay que usar la IPv4 de la computadora en la misma red Wi‑Fi.

   
6. ¿Qué agregó expo prebuild al AndroidManifest.xml y de dónde lo sacó? El plugin
   expo-location, configurado en app.json, agrega los permisos de ubicación en primer plano,
   entre ellos ACCESS_FINE_LOCATION y ACCESS_COARSE_LOCATION, junto con el texto que explica
   para qué se solicita. expo-haptics agrega VIBRATE. El plugin expo-build-properties aplica
   usesCleartextTraffic="true" para permitir la API HTTP indicada por la configuración. Expo
   combina esos plugins con los metadatos de la app al generar el proyecto nativo.

   
8. ¿Qué hace la app si niegas el permiso de ubicación y por qué es importante? Muestra Sin
   permiso de ubicación y mantiene disponible el catálogo. La ubicación es opcional para consultar
   clases; continuar sin concederla respeta la decisión y evita bloquear la función principal.


