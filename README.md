# Omnifix — Biblioteca de reparación y diagnóstico híbrido

[![Pruebas de Omnifix](https://github.com/paulinalizette70-boop/ominifix/actions/workflows/pruebas.yml/badge.svg)](https://github.com/paulinalizette70-boop/ominifix/actions/workflows/pruebas.yml)

![Vista del diagnóstico de Omnifix](docs/preview_diagnostico.jpg)

Omnifix toma como **referencia funcional** el recorrido de iFixit: encontrar un equipo, explorar problemas, consultar guías y dar seguimiento a una reparación. La aplicación, código, colores y textos son propios. En Omnifix se añade una opción de **observación de fotografías mediante IA** que complementa el diagnóstico por síntomas y reglas.

## Requisitos

- Node.js 22.13 o superior; Windows con PowerShell, CMD o Terminal.
- Navegador web actualizado. No necesita `npm install` ni paquetes externos.
- **Opcional:** clave de OpenAI API con acceso y créditos para habilitar la interpretación automática de imágenes. ChatGPT Plus no incluye por sí solo créditos API.

## Iniciar en Windows

1. Extraer el ZIP completo.
2. Abrir PowerShell dentro de la carpeta clonada del repositorio.
3. Ejecutar:

```powershell
npm.cmd run demo
```

4. Abrir `http://localhost:3000`.

El botón **Entrar con cuenta de demostración** permite guardar diagnósticos sin crear una cuenta real. `npm.cmd` evita la restricción habitual de PowerShell sobre el archivo `npm.ps1`.

El programa funciona después de clonar este repositorio o extraer el ZIP.

La base de datos SQLite se crea en `data/omnifix.sqlite` y las fotos guardadas se conservan en `data/evidence`. Los datos persisten al cerrar y abrir el programa. Esta es una versión **local, no desplegada en internet**. No corresponde a un servidor remoto MySQL.

## Conservar casos de la versión anterior

Si ya habías guardado diagnósticos en el Omnifix anterior, primero cierra el servidor. Copia la carpeta `data` de la versión anterior (incluye `omnifix.sqlite` y `evidence`) dentro de esta nueva carpeta, reemplazando solo los datos vacíos. **No elimines la carpeta anterior hasta comprobar que tus casos aparecen en «Mi historial».** Si únicamente usabas el modo de demostración y no necesitas conservar información, puedes empezar con una base nueva.

## Cómo usar Omnifix

1. En **Dispositivos**, seleccionar el tipo de dron o robot.
2. Entrar a **Nuevo diagnóstico**.
3. Adjuntar una fotografía JPG, PNG o WebP de máximo 2 MB. Se muestra una vista previa.
4. Si el análisis de IA está disponible y se autoriza el envío, pulsar **Analizar fotografía**. La respuesta describe observaciones visibles, propone síntomas que se deben confirmar y puede señalar riesgos.
5. Revisar manualmente los síntomas. Es posible pulsar **Seleccionar síntomas sugeridos**, comprobarlos y modificarlos.
6. Marcar las señales de riesgo. Si la IA señaló riesgo, la plataforma **bloquea las recomendaciones** aunque el usuario no marque la casilla manualmente.
7. Pulsar **Analizar síntomas** para obtener hasta tres hipótesis explicadas mediante reglas.
8. Abrir una guía y recorrer sus pasos con **Anterior / Siguiente**.
9. Si se inicia sesión y se activa **Guardar en mi historial**, el diagnóstico y la fotografía elegida quedan relacionados con el caso.

## Activar la lectura de fotos con IA (opcional)

La clave debe configurarse solo en la terminal del **servidor**, nunca en `public/app.js` ni dentro de un repositorio:

```powershell
$env:OPENAI_API_KEY="TU_CLAVE_PRIVADA"
npm.cmd run demo
```

Para el análisis se utiliza la API Responses de OpenAI, con el modelo por defecto `gpt-4.1-mini`. Se puede cambiar el modelo compatible antes del arranque con `$env:OMNIFIX_VISION_MODEL="MODELO_COMPATIBLE"`. El servidor solo consulta la API **si el usuario marca expresamente el consentimiento y pulsa el botón de análisis visual**. Las fotos no se guardan automáticamente durante ese paso; viajan al proveedor externo para inferencia. El almacenamiento local ocurre únicamente cuando el usuario guarda un caso.

**Importante:** esta integración de red está implementada y cubierta por pruebas simuladas, pero no fue posible verificar una inferencia real contra el proveedor sin una clave API. Si no se configura la clave, la aplicación indica **“Lectura visual automática no configurada”** y continúa funcionando por síntomas y reglas sin inventar resultados visuales.

Los servicios de IA tienen cargos propios que dependen del plan del proveedor. El análisis visual **no certifica la falla**, puede equivocarse y no sustituye las guías del fabricante ni la revisión de un técnico. Ante batería hinchada, humo, conexiones expuestas o riesgo de movimiento, interrumpe el uso del equipo.

## Incluye

- Catálogo de **4 equipos de demostración**, **15 síntomas**, **10 fallas** y **6 guías**.
- Guías paso a paso con advertencias y navegación.
- Diagnóstico explicable por reglas ponderadas.
- Análisis opcional de fotos mediante API con validación de formato, límite de tamaño, respuesta estructurada y límites de uso por IP.
- Sugerencias de síntomas que requieren confirmación y bloqueo de recomendaciones ante señales visuales de riesgo.
- Cuentas, sesiones, historial privado y evidencia fotográfica con protección por usuario.
- SQLite relacional, sin dependencias externas para el modo local.
- Pruebas automatizadas con `node:test`.

## Pruebas

```powershell
npm.cmd test
```

Cubren funcionamiento original, seguridad y permisos, validación de imágenes y respuesta simulada de IA. Una prueba simulada **no demuestra exactitud médica/técnica de los diagnósticos**. Las guías son de uso académico y deberán verificarse sobre equipos reales antes de implementarse comercialmente.

## Estructura

```text
app/db.js                 SQLite, tablas, datos de referencia
app/engine.js             reglas ponderadas y verificación de seguridad
app/vision.js             integración externa opcional para observar fotos
server.js                 API, autenticación, fotos y recursos estáticos
public/                   interfaz responsive, guías y diagnóstico híbrido
scripts/start-demo.js     cuenta de demostración
scripts/                   arranque
tests/                   pruebas automatizadas
 docs/                    documento DSD y esquemas técnicos
 data/                    información local (generada al arrancar)
```

## Alcance de esta entrega

Esta entrega es un **prototipo académico funcional para ejecutar en local**. El núcleo comprobable no requiere servicios de pago: catálogo, diagnóstico por reglas, guías, usuarios, historial, fotografías de evidencia y base de datos SQLite persistente.

La opción de interpretación visual consume una **API externa que debe configurarse aparte**; está implementada y probada con respuestas simuladas, pero no se presenta como validada con imágenes reales por el proveedor. Publicar el código en GitHub **no aloja la aplicación ni la base de datos**. El sistema no usa MySQL remoto en esta versión y las guías no sustituyen una evaluación técnica profesional.

### Para el profesor

- Ejecutar `npm.cmd run demo` y abrir `http://localhost:3000`.
- En el menú lateral, consultar **Dispositivos** y **Biblioteca de guías**; luego seleccionar **Nuevo diagnóstico** para ejecutar un caso.
- Entrar con la cuenta de demostración y guardar un caso en **Mi historial**.
- Ejecutar `npm.cmd test` para verificar de manera independiente la API, las reglas, el control de acceso y la integración visual simulada.
- Consultar el [DSD en PDF](docs/Omnifix_DSD_Entrega_Final.pdf), su [versión editable](docs/Omnifix_DSD_Entrega_Final.docx) y la [versión de lectura](docs/DSD_Y_MEMORIA.md); `docs/RECORRIDO_DE_EVALUACION.md` resume la prueba de aceptación.


## Equipo

Paulina Villalpando Guizar · Saul Mora · Gael Ramirez · Victor Marin · Yael Zepeda.

Proyecto académico de Ingeniería Informática, CUTLAQUEPAQUE.

**Referencia de la inspiración funcional:** https://www.ifixit.com (recorridos de dispositivo, diagnóstico y guías de reparación; sin reutilización de su contenido).

## Repositorio

El código de este proyecto se conserva en este repositorio. Para revisar Omnifix, consulta las instrucciones de instalación y ejecuta las pruebas. Este repositorio no almacena cuentas, claves ni fotografías privadas.
