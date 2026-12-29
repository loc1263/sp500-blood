# Cambiar el codigo o el diseno

## Parametros (`config.json`)

El programa lo lee al ejecutarse: no hay que recompilar.

| Seccion | Contenido |
|---|---|
| `salida`, `frontend`, `lista` | carpetas y direccion de la lista de acciones |
| `precios` | direccion, tickers por peticion (maximo 20), descargas simultaneas y porcentaje minimo de acciones con datos |
| `red` | intentos, espera inicial y tiempos maximos en segundos, agente |
| `periodos` | botones de la pagina, en orden; el primero es la sesion del dia (`dias: 0`) |
| `sesion` | apertura (minutos desde medianoche) y duracion de la sesion |
| `grafico` | medidas del grafico |
| `pagina` | acciones por sector, minutos entre recargas y formato de fecha |
| `colores` | variables CSS: `alza` se usa como `var(--alza)` |
| `sectores` | nombre en espanol de cada sector |

Para agregar un periodo basta otra entrada en `periodos`. `rango` e `intervalo` son los de Yahoo, y el rango debe cubrir los `dias`:

```json
{ "id": "1m", "nombre": "1 mes", "referencia": "el cierre de hace 1 mes", "dias": 30, "rango": "1mo", "intervalo": "1d" }
```

Cada periodo suma una o dos peticiones por lote y peso a la pagina.

El horario de actualizacion esta en `.github/workflows/tarjetas.yml`: GitHub no permite leerlo de otro archivo.

## Diseno (`frontend/`)

| Archivo | Contenido |
|---|---|
| `plantilla.html` | estructura y textos de la pagina |
| `estilos.css` | tamanos y distribucion |
| `app.js` | buscador, filtros, orden, vista de 4 por sector, periodo (hoy o 7 dias) y recarga automatica |

El programa lee estos archivos al ejecutarse y los une en `output/index.html`: no hay que recompilar. Las marcas como `{{tarjetas}}` se reemplazan por los datos y deben mantenerse.

El HTML de cada tarjeta y su grafico se generan en `backend/pagina.blood` (tarjeta) y `backend/grafico.blood`.

## Programa (`backend/`)

| Archivo | Contenido |
|---|---|
| `main.blood` | opciones y coordinacion |
| `yahoo.blood` | descarga y lectura de precios |
| `grafico.blood` | dibujo del SVG |
| `pagina.blood` | plantilla, tarjetas y formatos |
| `configuracion.blood` | lectura y validacion de `config.json` |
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
| `-c`, `--config` | archivo de parametros | `config.json` |
| `-o`, `--salida` | carpeta donde se escribe `index.html` | la de `config.json` |
| `-f`, `--frontend` | carpeta con la plantilla, los estilos y el codigo | la de `config.json` |
| `-p`, `--paralelo` | descargas simultaneas (1 a 16) | la de `config.json` |
