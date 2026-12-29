# Cambiar el codigo o el diseno

## Diseno (`frontend/`)

| Archivo | Contenido |
|---|---|
| `plantilla.html` | estructura y textos de la pagina |
| `estilos.css` | colores, tamanos y distribucion |
| `app.js` | buscador, filtros, orden, vista de 4 por sector y recarga automatica |

El programa lee estos archivos al ejecutarse y los une en `output/index.html`: no hay que recompilar. Las marcas como `{{tarjetas}}` se reemplazan por los datos y deben mantenerse.

El HTML de cada tarjeta y su grafico se generan en `backend/main.blood` (funciones `tarjeta` y `grafico`).

## Programa (`backend/`)

| Archivo | Contenido |
|---|---|
| `main.blood` | descarga de precios, graficos y pagina |
| `componentes.blood` | lista de acciones del indice |
| `http.blood` | peticiones con `curl` y reintentos |

Requiere Blood 0.0.26 y Clang 16+. En Windows, ademas `lld-link` (LLVM), Visual Studio Build Tools con C++ y el SDK de Windows.

Despues de un cambio, desde `backend/`:

```sh
blood test
```

Y recompila en Linux el binario que usa GitHub (necesita `musl-dev`):

```sh
BLOOD_CPU=generic blood build --target x86_64-linux-musl -o bin/tarjetas
```

## Opciones

| Opcion | Uso | Defecto |
|---|---|---|
| `-o`, `--salida` | carpeta donde se escribe `index.html` | `output` |
| `-f`, `--frontend` | carpeta con la plantilla, los estilos y el codigo | `frontend` |
| `-p`, `--paralelo` | descargas simultaneas (1 a 16) | 4 |
