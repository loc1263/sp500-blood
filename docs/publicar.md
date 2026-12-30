# Publicar en GitHub Pages

`.github/workflows/tarjetas.yml` actualiza la pagina cada 10 minutos de 8:30 a 17:00, hora de Nueva York, de lunes a viernes.

1. Sube la carpeta del proyecto a un repositorio de GitHub, rama `main`.
2. En Settings > Pages > Source, elige **GitHub Actions**.
3. En Actions, abre "Tarjetas S&P 500" y pulsa **Run workflow** para la primera publicacion.

## Que tener en cuenta

- GitHub puede atrasar u omitir ejecuciones programadas cuando tiene mucha carga.
- Si faltan datos de mas del 10% de las acciones, no publica y queda la pagina anterior.
- En un repositorio publico, GitHub desactiva el horario tras 60 dias sin actividad; se reactiva en Actions.
- Los precios son de Yahoo Finance. Su API no es oficial: puede cambiar o limitar peticiones, y sus terminos restringen el uso comercial.
