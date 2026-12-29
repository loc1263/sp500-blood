# Tarjetas del S&P 500

**Sitio:** https://loc1263.github.io/sp500-blood/

Baja los precios del dia de las acciones del S&P 500 y genera una pagina HTML estatica: una tarjeta por accion con grafico, precio y cambio frente al cierre anterior.

| Carpeta | Contenido |
|---|---|
| `backend/` | programa en Blood: baja los precios, dibuja los graficos y arma la pagina |
| `backend/bin/` | programa compilado; `tarjetas` (Linux) es el que usa GitHub Actions |
| `config.json` | parametros: fuentes, periodos, red, grafico, colores y nombres de sectores |
| `frontend/` | plantilla HTML, estilos y JavaScript |
| `output/` | pagina generada (`index.html`); no se sube a Git |
| `docs/` | guias |
| `.github/workflows/` | actualizacion cada 15 minutos |

## Uso en Windows

Desde esta carpeta:

```powershell
cd backend; blood build -o bin/tarjetas.exe; cd ..
.\backend\bin\tarjetas.exe
start output\index.html
```

## Guias

- [Publicar en GitHub Pages](docs/publicar.md)
- [Cambiar el codigo o el diseno](docs/desarrollo.md)
