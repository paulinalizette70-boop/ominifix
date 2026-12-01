# Omnifix — Documento de soporte y memoria técnica

Transcripción de la memoria académica. La versión PDF y Word se conserva en el paquete de entrega original.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   1
PROYECTO DE EQUIPO  /  INGENIERÍA INFORMÁTICA
Omnifix
Diagnóstico guiado de drones y robots
Documento de Soporte de Decisión (DSD) y memoria técnica del prototipo funcional.
El objetivo es que una persona pueda identificar síntomas, encontrar causas posibles y consultar una
guía sin depender de búsquedas dispersas. La plataforma orienta; no sustituye una inspección
profesional.
FEL I · Visualización   /   FEL II · Conceptualización   /   FEL III · Definición   /   Implantación
DATOS DEL PROYECTO
Campo
Información
Proyecto
Omnifix
Institución
CUTLAQUEPAQUE · Ingeniería Informática
Equipo
Paulina Villalpando Guizar · Saul Mora · Gael Ramirez ·
Victor Marin · Yael Zepeda
Docente
Rubén Ulises Orozco Magallanes
Tipo de entrega
Aplicación web local + documento técnico + pruebas
automatizadas
Qué se entrega realmente
•  Prototipo web ejecutable sin contratar servicios de nube ni instalar dependencias externas.
•  Cuatro configuraciones demostrativas, quince síntomas, diez fallas, seis guías y un motor de reglas
explicable.
•  Cuentas, historial privado, fotografías de evidencia y opción de observación visual mediante servicio
externo de IA.
•  Pruebas automatizadas de API, seguridad básica, diagnóstico y permisos; instrucciones de uso y
demostración.
La versión actual añade una integración de análisis visual opcional. Cuando el servidor tiene una clave API y el
usuario autoriza el envío de su fotografía, Omnifix solicita observaciones visibles y sugiere síntomas para
confirmar. La inferencia real no se ha validado con el proveedor por falta de credenciales de prueba; la
integración sí está cubierta con respuestas simuladas. Sin clave, las fotografías siguen funcionando solo como
evidencia.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   2
FEL I  /  Visualización
Antes de programar, delimitamos qué problema vale la pena resolver y cuál sería una primera versión que
realmente se pueda probar.
1. Resumen ejecutivo
Omnifix nace de una situación sencilla: cuando un dron o un robot presenta una falla, muchas veces
hay información disponible, pero está repartida entre manuales, videos y foros. El usuario puede
perder tiempo intentando identificar qué recomendación corresponde a su equipo. Por eso
planteamos una plataforma que empiece por preguntas concretas, no por respuestas genéricas.
La meta del prototipo es identificar el equipo, revisar la fotografía si se cuenta con el servicio visual,
confirmar síntomas y consultar posibles causas con guías de revisión. Además, los casos se pueden
guardar. La referencia funcional fue iFixit por sus recorridos de dispositivos y guías paso a paso; los
contenidos, el diseño y la lógica de Omnifix son propios.
2. Informe de prefactibilidad económica
Tomamos como referencia el presupuesto académico elaborado para Omnifix. No es dinero ya
gastado ni una cotización. Separamos el valor estimado del trabajo y el efectivo que podría
requerirse si el proyecto se ampliara.
Concepto
Costo estimado
Trabajo de desarrollo valorizado
$80,000 MXN
Infraestructura y servicios
$3,000 MXN
Pruebas de apoyo visual
$3,000 MXN
Material para pruebas
$4,000 MXN
Revisión de contenido y experiencia
$2,000 MXN
Imprevistos
$6,000 MXN
Total económico de referencia
$98,000 MXN
De ese total, $80,000 corresponden a horas de trabajo valorizadas y $18,000 a desembolsos
hipotéticos. La aplicación entregada se ejecuta de forma local; no necesita pagar hosting para la
demostración. Los $6,000 mensuales de operación son un supuesto de despliegue futuro, no un gasto
actual.
Sin ventas ni suscripciones confirmadas, no presentamos una utilidad, VAN o TIR como resultado
real. Un flujo ilustrativo sin ingresos para la opción híbrida sería de -$18,000 al inicio y -$6,000 por
cada mes de operación. Es un escenario, no una cuenta del proyecto.
3. Plan de ejecución
Organizamos el trabajo en cuatro bloques: definición del catálogo y las pantallas; cuentas y
persistencia; motor de reglas, guías e historial; y finalmente pruebas, ajustes y documentación. La
implementación local ya permite recorrer las funciones principales y ejecutar el conjunto de
pruebas incluido.
4. Alineación con los objetivos del proyecto

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   3
La plataforma sigue tres objetivos: orientar la búsqueda de fallas, explicar de dónde sale cada
hipótesis y conservar un registro de lo revisado. No necesita controlar físicamente drones o robots
para lograr ese alcance inicial.
5. Consideraciones de mercado
Los usuarios posibles son estudiantes de robótica, operadores de drones, talleres pequeños y
personas responsables de equipos de inspección, agricultura o logística. El prototipo no prueba
todavía que exista demanda comercial: faltan entrevistas, validación de contenido con especialistas y
pruebas reales con distintos dispositivos.
6. Riesgos mayores
Riesgo
Impacto
Respuesta propuesta
Orientación incorrecta
Alto
Hipótesis explicadas, guías prudentes
y bloqueo ante señales de riesgo.
Fallas sin validar
Alto
Mantener catálogo acotado y
marcarlo como demostrativo.
Exceso de funciones
Medio
Separar núcleo de reglas de una
futura IA visual.
Exposición de datos
Alto
Sesiones privadas, control de acceso y
archivos fuera del directorio público.
Dependencia de servicios externos
Medio
Mantener el prototipo autónomo
para poder presentarlo sin conexión.
7. Recursos para conceptualización
Cinco integrantes, computadoras de desarrollo, Node.js, control de versiones, una base de datos local,
ejemplos de síntomas y, para una validación posterior, equipos físicos y apoyo de un técnico con
experiencia.
8. Plan para FEL II
Comparar soluciones, concretar requisitos funcionales y de seguridad, dibujar el flujo y las
entidades, definir reglas trazables y establecer pruebas que puedan repetirse durante la exposición.
9. Evaluación del grado de definición
Aspecto
Estado de la entrega
Problema y alcance
Definidos para el prototipo académico.
Núcleo funcional
Implementado: catálogo, reglas, guías, cuentas, casos y
evidencia.
Arquitectura y datos
Documentados y ejecutables en entorno local.
Validación de campo
Pendiente de revisión con dispositivos y especialistas
reales.
Salida a producción
No autorizada; requiere más controles y validación.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   4
FEL II  /  Conceptualización
En esta fase elegimos cómo resolver el problema y qué piezas necesita el sistema para hacerlo.
1. Resumen ejecutivo
Se consideraron tres alternativas: biblioteca estática, diagnóstico por preguntas y diagnóstico
híbrido. El motor de reglas sigue siendo la base del prototipo. Se agregó la integración opcional con
IA visual para señalar indicios externos, sin sustituir los síntomas confirmados por el usuario ni
convertir el resultado en un diagnóstico técnico definitivo.
2. Evaluación económica de alternativas
Opción
Alcance
Desarrollo total
Desembolso
Operación al mes
A
Catálogo y guías
$42,000
$10,000
$2,000
B
Guías + diagnóstico
por reglas
$78,000
$14,000
$3,500
C
Diagnóstico híbrido
con IA visual
$98,000
$18,000
$6,000
Estas cifras sirven para comparar escenarios, no para registrar pagos reales. La opción B ofrece una
función que sí podemos explicar y probar: si cambian los síntomas, cambian las hipótesis. La opción
C añade costos y trabajo de validación sobre el análisis de imágenes. Por eso la mantenemos como
expansión.
Los criterios elegidos fueron utilidad del diagnóstico, seguridad, posibilidad de implementación y
costo. El retorno comercial no se calcula porque aún no existe un modelo de ingresos validado.
3. Análisis de riesgos por alternativa
Riesgo
Prob. (1–3)
Impacto (1–3)
Prioridad
Medida
Diagnóstico
orientativo
equivocado
2
3
6 · Alta
Explicaciones y
advertencias; nunca
prometer certeza.
Pocas reglas
representativas
3
2
6 · Alta
Partir de diez fallas
acotadas y ampliar
con validación.
Fotografías con datos
personales
2
3
6 · Alta
Límite de tamaño,
formatos y control
por dueño del caso.
IA visual
inconsistente
2
3
6 · Alta
No depender de este
módulo para el MVP.
Fallo del entorno
local
2
4 · Media
Pruebas automáticas
y arranque
reproducible.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   5
4. Alternativa seleccionada y justificación
Elegimos un diagnóstico por reglas ponderadas. Cada regla relaciona un síntoma con una falla y
suma un peso cuando coincide. Las tres hipótesis con mayor puntuación se muestran con la
explicación de qué síntomas coincidieron y una guía relacionada. Si se detecta una señal de riesgo, el
análisis se detiene. El sistema no presenta esos pesos como porcentajes de certeza.
Por ejemplo, en el dron agrícola, «No responde al encender» junto con «No parece cargar
correctamente» orienta hacia una posible falla de alimentación; la guía propone únicamente
comprobaciones externas.
5. Alternativas tecnológicas y decisión final
En la planeación se contemplaron React, Express y MySQL. Para esta entrega funcional optamos por
HTML, CSS y JavaScript en la interfaz; Node.js con su servidor HTTP nativo para la API; y SQLite para
la persistencia local. La razón fue reducir instalaciones y dependencias en una demostración
académica, no afirmar que la primera propuesta ya está desarrollada.
El diseño separa presentación, API, motor de reglas, base de datos y fotografías privadas. El módulo
visual consume una API externa únicamente bajo consentimiento y con la clave configurada en el
servidor. Omnifix todavía se ejecuta localmente, con SQLite: publicar en internet o migrar a MySQL
remoto requiere otra etapa.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   6
FEL III  /  Definición
Con la alternativa elegida, detallamos qué contiene el prototipo y cómo se comprobará su funcionamiento.
1. Resumen ejecutivo y evaluación del grado de definición
El alcance demostrable es un prototipo local: consultar dispositivos, cargar una foto, seleccionar
síntomas, recibir hipótesis por reglas, recorrer guías paso a paso y guardar casos con fotografías. El
análisis visual tiene un modo opcional configurado por API y no se incluye una prueba con el
proveedor real.
Punto de control
Resultado
Flujo usuario
diagnóstico
guía
→
Implementado y cubierto por pruebas de API.
Persistencia de casos
Implementada, con acceso restringido al dueño.
Seguridad básica
Validaciones, hash de contraseña, cookies HttpOnly y
revisión de formatos de imagen.
Pruebas físicas con drones o robots
Pendientes; no se declara homologación con fabricantes.
Evaluación de UX con usuarios externos
Pendiente; no se presentan encuestas inventadas.
Documento de evaluación de las fases
FEL I permitió acotar el problema; FEL II justificó el motor de reglas; FEL III aterrizó los módulos y
sus criterios de prueba. La fase de implantación conserva un protocolo de entrega y validación. Su
existencia en el documento no significa que un tercero haya firmado una aceptación formal.
2. Análisis comercial
Estimado de costos y evaluación económica
La referencia para la opción híbrida sigue siendo $98,000 MXN de costo económico total estimado.
No se considera un «estimado clase II» formal, ya que no hay cotizaciones, adquisiciones ni
ingeniería de detalle que permitan atribuirle esa precisión. Para el MVP que se entrega, el uso local
no requiere contratar los servicios previstos.
Desviaciones respecto al plan original
•  La interfaz se entregó con JavaScript nativo en lugar de React/Vite; esto simplifica el arranque y el
mantenimiento del prototipo local.
•  La API utiliza Node.js HTTP nativo en lugar de Express; conserva separación por rutas y módulos.
•  La persistencia utiliza SQLite con claves foráneas en lugar de MySQL para evitar una instalación
externa en la demostración.
•  Las fotografías se pueden adjuntar al diagnóstico. La observación automática es opcional, requiere
clave API y consentimiento; sin eso permanecen como evidencia protegida.
Resumen técnico-económico
La parte principal puede probarse sin servicios externos. La interpretación de fotos requiere
conexión y créditos de un proveedor de IA, y genera un costo variable. Para producción también
serían necesarios auditoría de seguridad, respaldos, política de privacidad y pruebas con dispositivos
reales.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   7
3. Plan para ejecutar y controlar el proyecto
Estrategia de ejecución y organización
Se trabaja con un producto mínimo viable y pruebas repetibles. El equipo está integrado por Paulina
Villalpando Guizar, Saul Mora, Gael Ramirez, Victor Marin y Yael Zepeda. No se asignan
responsabilidades individuales en este documento porque esos acuerdos deben validarse con el
equipo; el código y las pruebas quedan disponibles para la revisión conjunta.
Contratación, oficinas, equipos y presupuesto
No se requieren contratos de construcción ni oficinas para la entrega académica. Se necesita una
computadora con Node.js y un navegador actualizado. El presupuesto de referencia es el de FEL I; los
costos de un servicio público continúan siendo hipótesis, no pagos contratados.
Guías para controlar la calidad
•  Cada regla del motor debe apuntar a una falla y a una guía existente.
•  Los casos de una persona no deben ser accesibles desde otra cuenta.
•  Las alertas de riesgo deben impedir recomendaciones de intervención.
•  El diagnóstico por reglas, el catálogo y las guías deben funcionar aun sin conexión a proveedores de IA.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   8
Implantación  /  DSD-4
La implantación de este trabajo significa tener una versión local demostrable, acompañada de instrucciones y
pruebas. No equivale a una puesta en producción comercial.
1. Resumen ejecutivo
Se entrega el código, estructura de datos, motor de reglas, módulo visual opcional, interfaz y material
técnico. El arranque está explicado en README.md. En la demostración se usan datos ficticios; la
fotografía solo se envía al proveedor externo si se autoriza expresamente, y solo se guarda
localmente al guardar un caso.
2. Plan de arranque y recepción
Verificación
Qué debe observarse
Arranque
npm run demo abre el servidor local.
Catálogo
Aparecen cuatro configuraciones de dispositivo.
Diagnóstico
Se obtienen hipótesis a partir de síntomas válidos.
Seguridad
Una batería dañada bloquea recomendaciones.
Cuenta
Puede registrarse un usuario e iniciar sesión.
Historial
Un caso se guarda, consulta y cambia de estado.
Evidencia
Se adjunta una fotografía admitida y solo la ve su dueño.
Pruebas
npm test termina sin fallos en el entorno evaluado.
3. Cierre de contratos y entrega a operación
No existen contratos de construcción que cerrar. El memorando de entrega está representado por
README.md, el código, este documento y los diagramas de arquitectura y datos. No se redactan actas
firmadas ni aprobaciones ficticias.
4. Puntos pendientes y materiales
Antes de sacar Omnifix del aula habría que validar cada guía con especialistas, probar con
dispositivos reales, revisar accesibilidad con usuarios y preparar HTTPS, respaldos, recuperación y
una política de privacidad. No existen materiales de construcción sobrantes en este prototipo de
software.
5. Capacitación y aseguramiento tecnológico
El equipo debe saber mostrar la ruta de un diagnóstico, explicar de dónde sale una hipótesis, iniciar
el modo demo y ejecutar las pruebas. Esta capacitación todavía debe confirmarse de manera
individual; el guion del anexo sirve como apoyo.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   9
Anexo técnico  /  Cómo está construido
Esta sección documenta la versión que se entrega, no la arquitectura ideal de una empresa que todavía no
existe.
A. Arquitectura de la aplicación
La interfaz funciona en el navegador; las solicitudes llegan a una API Node.js que valida las entradas.
SQLite conserva entidades y casos; las fotos se guardan fuera de la carpeta pública. El módulo de
análisis visual (app/vision.js) envía imágenes a una API externa solo cuando está configurada y el
usuario lo solicita.
Figura 1. Separación real del prototipo en interfaz, servidor y persistencia.
B. Modelo relacional
Se usan claves primarias y foráneas para relacionar cuentas, dispositivos, síntomas, reglas y casos.
Las reglas ligan fallas con síntomas. Una falla contiene la referencia a una guía. La evidencia
depende de un caso y hereda su restricción de acceso.
Figura 2. Entidades principales y relaciones del esquema local.
C. Diagnóstico explicable
A cada síntoma asociado a una falla se le asigna un peso positivo. Si el usuario marca ese síntoma, el
peso suma para la falla correspondiente; el sistema ordena las opciones y devuelve hasta tres
hipótesis. El nivel de coincidencia indica el volumen de evidencia registrada, no una probabilidad
clínica o estadística.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   10
Si la persona marca humo, batería dañada, cables expuestos o equipo que puede activarse sin
control, el motor no genera hipótesis y muestra la recomendación de detener el uso. La seguridad
tiene prioridad sobre la puntuación.
D. Requisitos funcionales y trazabilidad
ID
Requisito
Evidencia en la aplicación
RF-01
Consultar dispositivos
GET /api/devices y sección
Dispositivos
RF-02
Seleccionar síntomas
GET /api/symptoms y formulario
interactivo
RF-03
Obtener hipótesis por reglas
POST /api/diagnose y app/engine.js
RF-04
Abrir guías asociadas
GET /api/guides/:id
RF-05
Crear cuenta e iniciar sesión
/api/auth/register, /api/auth/login
RF-06
Guardar y consultar casos
/api/cases y Mi historial
RF-07
Cambiar estado de un caso
PATCH /api/cases/:id
RF-08
Adjuntar evidencia privada
POST /api/cases/:id/evidence
E. Requisitos no funcionales
ID
Criterio
Verificación / estado
RNF-01
Privacidad por cuenta
Prueba de aislamiento de casos y
fotografías aprobada.
RNF-02
Protección de contraseña
PBKDF2 con sal individual; no texto
plano.
RNF-03
Validación de entradas
Límites en síntomas, notas, imagen y
tipos de archivo.
RNF-04
Disponibilidad para demostrar
Arranque local sin base de datos
externa; pruebas automatizadas.
RNF-05
Accesibilidad y usabilidad
Diseño responsivo básico; falta
evaluación formal con usuarios.
RNF-06
Seguridad para internet
No aprobada para producción;
requiere revisión adicional.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   11
Anexo de pruebas  /  Evidencia
La ejecución de npm test utiliza el corredor incorporado en Node.js. En la revisión local del prototipo pasaron
20 pruebas y no falló ninguna. Esto acredita el recorrido automatizado implementado; no equivale a una
prueba de campo o una auditoría de penetración.
Grupo
Pruebas realizadas
Resultado
Datos iniciales
API, 4 dispositivos, 15 síntomas, 6
guías con advertencias
Aprobado
Motor de reglas
Dron, robot, coincidencias, entradas
inválidas, bloqueo de riesgo
Aprobado
Cuentas y sesiones
Registro, duplicados, contraseña,
sesión, cierre de sesión
Aprobado
Historial
Guardar, recuperar y actualizar
estado
Aprobado
Evidencia
Imagen admitida, firma de archivo
inválida
Aprobado
Privacidad
Separación de usuarios, protección
de archivos y rutas
Aprobado
Casos demostrativos para presentar
Caso A — Dron que no enciende
Seleccionar Dron agrícola multirrotor. Marcar «No responde al encender» y «No parece cargar
correctamente». Debe aparecer la hipótesis de alimentación insuficiente con una guía de
comprobaciones externas.
Caso B — Robot que no avanza
Seleccionar Robot móvil de almacén. Marcar «No consigue avanzar» y «Se escucha ruido en las
ruedas». La primera hipótesis orienta hacia rueda bloqueada o desgastada.
Caso C — Condición de riesgo
Seleccionar cualquier equipo, marcar un síntoma y activar «Batería hinchada, perforada o
visiblemente dañada». La plataforma debe detener el análisis y mostrar la advertencia de seguridad.
Criterios de aceptación
•  Se puede consultar el catálogo, iniciar un diagnóstico y ver una guía sin necesidad de ingresar a una
cuenta.
•  Al iniciar sesión es posible guardar un caso y volver a verlo después.
•  Otro usuario no puede modificar ni consultar los casos privados del primero.
•  Una fotografía inválida o demasiado grande no se acepta.
•  Ninguna alerta de seguridad produce instrucciones de reparación peligrosas.
Límite de lo verificado: las pruebas automatizadas revisan API y lógica. La interfaz debe comprobarse también
manualmente en el navegador de la computadora donde se vaya a exponer.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   12
Guía de uso  /  Preparación de la entrega
1. Cómo iniciar en PowerShell
Primero se extrae la carpeta del proyecto. Se abre PowerShell dentro de ella y se ejecutan los
comandos siguientes. La base de datos se genera automáticamente la primera vez. No hace falta
MySQL ni npm install.
npm run demo
npm test
Con el primer comando, abrir http://localhost:3000 en el navegador. El segundo ejecuta las pruebas y
debe finalizar sin fallos.
2. Orden sugerido de la demostración
•  Presentar el problema: la información sobre fallas está dispersa y Omnifix la organiza.
•  Abrir el catálogo y mostrar la elección de un dispositivo.
•  Hacer el Caso A: seleccionar síntomas, explicar el orden de hipótesis y abrir la guía.
•  Entrar con la cuenta de demostración, guardar un caso y mostrar el historial.
•  Activar una alerta de seguridad para demostrar que el sistema no recomienda intervenir un equipo
riesgoso.
•  Cerrar mostrando la estructura del proyecto y el resultado de npm test.
3. Preguntas que podrían hacerte
¿Cómo funciona el análisis de fotografías? ¿Ya está probado con una IA real?
El usuario puede seleccionar una fotografía y verla antes de enviarla. Con una clave API válida,
Omnifix solicitaría a un modelo de visión observaciones visibles y síntomas sugeridos. La
implementación está cubierta mediante pruebas con respuestas simuladas, pero no se ha
confirmado con una solicitud real al proveedor. El sistema no presenta los resultados como una
reparación certificada.
¿Por qué SQLite y no MySQL?
El documento inicial proponía MySQL para una plataforma más grande. Para presentar y evaluar el
MVP local usamos SQLite, porque permite instalar y probar el proyecto sin configurar otro servicio.
La base está normalizada con claves foráneas, y una migración tendría sentido al crecer.
¿Qué parte consideramos más delicada?
La relación entre síntomas, fallas y recomendaciones. No basta con mostrar una respuesta: tenemos
que poder explicar qué coincidió y evitar consejos inseguros. Por eso el motor es independiente de
las pantallas y cuenta con pruebas específicas.
¿Qué sigue después de esta versión?
Primero corresponde validar los procedimientos y la calidad de las observaciones visuales con
especialistas y fotografías de equipos reales. Después será posible ampliar el catálogo, incorporar
búsqueda avanzada, reforzar privacidad y despliegue en la nube. Una comunidad colaborativa como
iFixit sería una fase adicional, no algo ya existente.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   13
4. Revisión final antes de presentar
•  Confirmar que Node.js funciona y que npm run demo abre la aplicación.
•  Hacer manualmente los tres casos descritos en el anexo.
•  Comprobar que se puede guardar, actualizar y recuperar un diagnóstico.
•  Ejecutar npm test y conservar el resultado visible para la revisión.
•  Revisar que todos los integrantes sepan explicar sus aportaciones reales.
5. Autoevaluación de esta entrega
Esta tabla ayuda a revisar el paquete antes de mandarlo. No sustituye la rúbrica del docente.
Criterio
Dónde se encuentra
Resultado
Problema, alcance y riesgos
FEL I y FEL II
Documentado
Arquitectura y persistencia
Anexo técnico y app/db.js
Implementado
Demostración de funciones
Interfaz y API local
Implementado
Pruebas reproducibles
tests/smoke.test.js · npm test
Aprobado en entorno local
Uso seguro y protección de casos
app/engine.js y server.js
Control básico implementado
Validación física y pruebas con
usuarios
Prueba de campo
Pendiente
Omnifix está listo como prototipo local para revisión académica. La aceptación formal, la calificación y la
validación con hardware real dependen de la evaluación correspondiente.

OMNIFIX  /  DOCUMENTACIÓN DEL PROYECTO
Ingeniería Informática   ·   14
Anexo técnico / Diagnóstico híbrido por fotografías
Ampliación del prototipo inspirada en la experiencia de consultar dispositivos y guías de reparación
paso a paso, como en iFixit. No se utilizan manuales, fotografías ni elementos de marca de terceros.
El motor de reglas continúa siendo el responsable de ordenar las hipótesis.
Recorrido del usuario
1.
Selecciona el equipo y adjunta una foto JPG, PNG o WebP (máximo 2 MB).
2.
La imagen permanece como vista previa local; solo si acepta y pulsa «Analizar fotografía» se
envía a la API visual.
3.
La respuesta describe lo que se ve, pregunta por detalles y sugiere síntomas. Las
recomendaciones deben confirmarse manualmente.
4.
Si la respuesta visual señala humo, daño visible de batería, cables expuestos o movimiento
inseguro, Omnifix bloquea instrucciones de reparación.
5.
El usuario selecciona síntomas; el motor de reglas devuelve hipótesis explicadas y permite abrir
guías con navegación entre pasos.
6.
Si inicia sesión y guarda el caso, se almacena el diagnóstico con la foto en el historial privado.
Arquitectura de la ampliación
La rama visual solo opera cuando se configura OPENAI_API_KEY; no es una dependencia para
consultar guías ni ejecutar diagnósticos por reglas.
Comprobaciones y límites

Pruebas: 26 aprobadas, incluyendo respuestas simuladas del módulo visual.

API de visión real: integración pendiente de comprobar con una clave válida y fotografías reales.

Privacidad: consentimiento explícito para enviar imágenes; guardar un caso es un proceso
aparte.

Persistencia: SQLite local, sin MySQL remoto ni despliegue en internet.

Seguridad: los riesgos detectados bloquean las recomendaciones; guía no sustituye técnico.
Material de referencia
iFixit, biblioteca de guías de reparación y organización de recorridos por equipo:
https://www.ifixit.com/. Documentación oficial de imágenes y visión para la API:
https://developers.openai.com/api/docs/guides/images-vision.
