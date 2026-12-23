# App de pólizas

Aplicación para visualizar pólizas en una tabla, ver los detalles de una póliza y subir pólizas mediante un archivo JSON.

🔗 La aplicación ha sido desplegada en Netlify y se encuentra disponible en el siguiente enlace: [Ver aplicación en funcionamiento](https://polizas-app.netlify.app)

## ⚙️ Instalación del proyecto

Clona el repositorio y entra al directorio del proyecto:

```sh
git clone git@github.com:josemcj/polizas.git
cd polizas
```
Instala las dependencias:
```sh
npm install
```

### Desarrollo

Inicia el servidor de desarrollo:
```sh
npm run dev
```

### Compilación para producción

```sh
npm run build
```

## 💻 Decisiones técnicas y librerías usadas

El proyecto se desarrolló sobre la plantilla proporcionada, respetando su estructura y aprovechando las herramientas que ya tenía configuradas.

Se agregaron las siguientes librerías:
| Librería | Justificación |
|---|---|
| jsPDF | Permite generar documentos PDF directamente desde el navegador. |
| jsPDF-AutoTable | Facilita la generación de tablas, el formato de los movimientos contables y la distribución del contenido entre páginas del PDF. |

Lo anterior para poder generar las pólizas en PDF.

Se separaron las responsabilidades de la aplicación para facilitar su mantenimiento, reutilización y futuras modificaciones.

```
src/
├── pages/accounting/              # Vistas principales
├── views/accounting/              # Componentes del módulo
├── composables/journalEntries/    # Lógica de descarga y validaciones
├── utils/journalEntries/          # Transformación y exportación de datos
└── data/                          # Archivos JSON proporcionados
```

En cuanto a manjero de estado , se utilizó un composable llamado `useJournalEntries` para compartir los registros entre las distintas vistas mediante una referencia reactiva de Vue.

Esta implementación permite agregar pólizas y mantenerlas disponibles durante la navegación sin modificar los archivos JSON originales.

## ✅ Validaciones implementadas y tolerancia de redondeo

### Validaciones

Se implementó el composable useJournalImport para centralizar las validaciones de los registros antes de incorporarlos al listado de pólizas.

Las validaciones se realizan tanto para los archivos cargados como para el contenido JSON ingresado directamente en el formulario.

- **Formato:** Archivo con extensión `.json`, contenido no vacío y sintaxis JSON válida
- **Estructura:** Existencia del arreglo `webhook_sales_report`, presencia de registros y campos obligatorios con sus tipos correspondientes.
- **Número de estación:** El número de estación debe existir y coincidir con el campo `numeroEstacion` del payload.
- **Fechas:** Se comprueba el formato y la existencia real de las fechas de reporte, auditoría, generación y periodo
- **Estatus:** Se aceptan registros con estatus `PROCESSED` y `message_error` igual a `null`.
- **Intentos:** El campo attempts debe ser un número entero no negativo.
- **Payload:** Se valida que `payload_json` pueda convertirse a un objeto y contenga las secciones necesarias para generar la póliza.
- **Duplicados:** Se verifica que no existan registros con el mismo ID o con la misma combinación de estación y fecha de reporte, incluyendo los registros del mismo lote.
- **Consistencia:** Se comparan los totales declarados con la suma de sus respectivos detalles.

### Tolerancia de redondeo

Se eligió una tolerancia de redondeo de 0.02 para la comparación de importes monetarios, litros y cantidades decimales, ya que en los datos porporcionados se observa una diferencia de 0.01, es por eso que se eligió esa tolerancia para contemplar un pequeño margen adicional por la acumulación de redondeos individuales.

La tolerancia está definidia en el composable de importación:
- `src/composables/journalEntries/useJournalImport.js`
```javascript
const tolerance = 0.02
```

## ⬇️ Formato de descarga elegido

Se decidió ofrecer al usuario la posibilidad de descargar las pólizas en tres formatos diferentes, dependiendo de sus necesidades.

- **PDF:** Se eligió como formato predeterminado por permitir presentar la información de manera estructurada, clara y fácil de leer.
- **JSON:** Permite conservar la estructura de los datos para su posterior procesamiento o integración con otros sistemas.
- **CSV:** Facilita la manipulación y el análisis de los movimientos contables mediante herramientas como Microsoft Excel o Google Sheets.

Para facilitar la experiencia de usuario, se implementó un botón de descarga que permite obtener la póliza en formato PDF con un solo clic. Adicionalmente, cuenta con un selector desplegable que permite elegir cualquiera de los otros formatos disponibles.

La generación de los archivos se realiza directamente desde el navegador, sin necesidad de realizar peticiones a un servidor.

## 🛠️ Mejoras con el tiempo

Una mejor que es perfectamente aplicable cuando se trata de una aplicación con miles de registros es la implementación de filtros avanzados y paginación en la tabla principal (donde lista las pólizas) para facilitar la consulta de datos.

Además, haría una optimización de la plantilla. Noté que la plantilla tiene recursos que son propios de la plantilla pero no de la empresa, por lo que realizaría una revisión de las dependencias, componentes y módulos incluidos para eliminar aquellos que no sean necesarios para el funcionamiento de la aplicación, verificando previamente sus dependencias y posibles efectos sobre otros módulos.

Otra mejor muy importante sería la implementacion de TypeScript, ya que la estructura de los JSON proporcionados es bastante compleja y a mediano o largo plazo resultaría dificil de mantener. TypeScript nos permitiría tipar los datos, detectar errores y facilitar el mantenimiento del código.
