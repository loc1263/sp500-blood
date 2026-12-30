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
| `pagina` | tema inicial (`claro` u `oscuro`), acciones por sector, minutos entre recargas, formato de fecha y `horario` de la proxima ejecucion |
| `colores` | variables CSS de los temas `claro` y `oscuro`, con los mismos nombres: `alza` se usa como `var(--alza)` |
| `sectores` | nombre en espanol de cada sector |

Para agregar un periodo basta otra entrada en `periodos`. `rango` e `intervalo` son los de Yahoo, y el rango debe cubrir los `dias`:

```json
{ "id": "1m", "nombre": "1 mes", "referencia": "el cierre de hace 1 mes", "dias": 30, "rango": "1mo", "intervalo": "1d" }
```

Cada periodo suma una o dos peticiones por lote y peso a la pagina.

El horario de actualizacion esta en `.github/workflows/tarjetas.yml`: GitHub no permite leerlo de otro archivo. Si cambias ese horario, cambia tambien `pagina.horario` en `config.json`, que la pagina usa para anunciar la proxima ejecucion.

## Diseno (`frontend/`)

| Archivo | Contenido |
|---|---|
| `plantilla.html` | estructura y textos de la pagina |
| `estilos.css` | tamanos y distribucion |
| `app.js` | buscador, filtros, orden, vista de 4 por sector, periodo, tema y recarga automatica |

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

Al subir el cambio a `main`, GitHub Actions ejecuta los tests, compila y publica. El binario queda guardado y solo se vuelve a compilar cuando cambia el codigo de `backend/` o el workflow. Si algo falla, sigue en linea la pagina anterior.

Para cambiar la version de Blood, actualiza `toolchain` en `backend/package.blood` y `BLOOD_VERSION` y `BLOOD_SHA256` en `.github/workflows/tarjetas.yml`.

## Opciones

| Opcion | Uso | Defecto |
|---|---|---|
| `-c`, `--config` | archivo de parametros | `config.json` |
| `-o`, `--salida` | carpeta donde se escribe `index.html` | la de `config.json` |
| `-f`, `--frontend` | carpeta con la plantilla, los estilos y el codigo | la de `config.json` |
| `-p`, `--paralelo` | descargas simultaneas (1 a 16) | la de `config.json` |
