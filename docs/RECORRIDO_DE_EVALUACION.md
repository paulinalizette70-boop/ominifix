# Recorrido de evaluación — Omnifix

La propuesta de Omnifix es una biblioteca de reparación y diagnóstico guiado para drones y robots. La interfaz y el código son originales. La referencia de experiencia de uso es iFixit: buscar un equipo, consultar una falla y seguir una guía paso a paso.

## Prueba funcional para revisar en clase

| Acción | Resultado esperado |
|---|---|
| Abrir la página de inicio | Se muestra el panel y la navegación principal |
| Entrar a Dispositivos | Aparecen cuatro configuraciones de ejemplo |
| Abrir Nuevo diagnóstico | Se puede seleccionar equipo, adjuntar una fotografía y marcar síntomas |
| Seleccionar “No responde al encender”, “No parece cargar correctamente” e “Indicadores luminosos parpadean” en el dron agrícola | Se presenta como hipótesis principal “Alimentación insuficiente” |
| Abrir la guía de esa hipótesis | Se muestran instrucciones por pasos y precauciones |
| Activar una señal de riesgo físico | El sistema bloquea las recomendaciones de intervención |
| Entrar con la cuenta de demostración y guardar el diagnóstico | El registro aparece en Mi historial |
| Salir y volver a entrar | El caso continúa guardado en SQLite local |
| Ejecutar `npm.cmd test` | Aprueban las pruebas automatizadas |

## Arquitectura concreta

- Interfaz: HTML, CSS y JavaScript sin frameworks de producción.
- Servidor: Node.js con API HTTP y control de sesiones.
- Persistencia: SQLite relacional; se crea al iniciar y no se sube a GitHub.
- Diagnóstico: reglas explicables, coincidencia de síntomas y comprobación de riesgos.
- Fotografías: archivos de evidencia privados, asociados al caso de cada usuario.
- Interpretación visual automática: integración opcional que requiere una clave privada de OpenAI API y autorización expresa de la persona que envía la imagen.

## Límites explicados en la demostración

El prototipo se ejecuta en una computadora local. GitHub permite revisar y descargar el código, pero no reemplaza el servidor de aplicación ni aloja una base MySQL. El análisis visual real no está incluido en la demostración sin clave API; el sistema lo indica y permite continuar con el diagnóstico mediante síntomas. Las hipótesis orientan y no sustituyen la revisión de un técnico.
