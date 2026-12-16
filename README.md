# Vulcanizadora Willy

Página estática para el taller en Ciudad Madero, Tamaulipas. HTML, CSS y JavaScript sin dependencias, backend ni compilación.

## Ver localmente

```bash
python3 -m http.server 8000
```

Abre <http://localhost:8000>. También puedes abrir `index.html` directamente.

## Estructura

- `index.html`: contenido, mensajes de contacto y datos estructurados del negocio.
- `css/styles.css`: estilos por componente y una capa responsiva por ancho.
- `js/main.js`: contactos, menú accesible e indicador de apertura.
- `img/`: fotografías WebP optimizadas, originales y logotipos.
- `tests/site.test.cjs`: validaciones de recursos, contactos y cálculo de horarios.

El recorrido es: inicio → servicio móvil → servicios → empresas → marcas → historia y galería → horarios y ubicación → preguntas → contacto.

## Contactos

- Cotizaciones y empresas: Lic. Raquel Zavala, **833 365 5601**.
- Servicio móvil: Ing. Abraham Martínez, **833 168 6078**.

Los teléfonos principales están en `#business-data`, en `telephone`: primero cotizaciones y después servicio móvil. Los mensajes compartidos están en `#contact-messages`. Los enlaces usan `data-contact` y `data-message`; JavaScript toma los datos de esos bloques. El HTML incluye destinos completos como respaldo sin JavaScript: al cambiar un número o mensaje, actualiza también esos enlaces y cualquier número visible. Las pruebas detectan diferencias.

El botón móvil “Llamar 24 h” inicia una llamada al número de servicio móvil. Todos los enlaces específicos de atención móvil llevan a ese mismo contacto.

## Horarios

`#business-data` contiene `openingHoursSpecification`, usado por el indicador en la zona `America/Monterrey`. Admite días sin atención y busca la próxima apertura durante una semana. Mantén la tabla visible de `#horarios` sincronizada con estos datos; sirve también como respaldo sin JavaScript.

Horario confirmado en el contenido existente: lunes a sábado 07:20–18:00 y domingo 09:00–15:00. El servicio móvil se anuncia por separado como disponible las 24 horas, sujeto a consulta de cobertura y disponibilidad. No hay excepciones de festivos configuradas.

## Verificar

```bash
node --test tests/site.test.cjs
node --check js/main.js
```

Revisa en navegador el menú, contacto, anchos móviles y escritorio, y el marcador de Maps antes de publicar.

## Publicación

En Netlify, importa el repositorio, deja vacío el comando de compilación y usa `.` como directorio de publicación.

Al definir el dominio, añade en `index.html` el enlace canónico y `og:url`, cambia `og:image` por una URL absoluta y añade `url` e imagen absoluta a los datos del negocio. Se conserva una tarjeta social cuadrada acorde con el logotipo actual. No se inventó un dominio ni se publicó el sitio.

El mapa busca “Taller de Multiservicios Willy”; verifica su marcador con el negocio. Se conservaron los logotipos proporcionados y las fotos reales. No se añadieron precios, testimonios ni condiciones comerciales sin confirmar.
