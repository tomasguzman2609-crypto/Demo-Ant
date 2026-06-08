# Plan del Proyecto: EventFinder & Cost Estimator (AGENTS.md)

Este documento define las bases, objetivos y especificaciones técnicas para el desarrollo del sitio web que conecta eventos/conciertos con estimaciones de costos de transporte y entradas desde la ubicación del usuario.

---

## 🎯 Visión del Proyecto
Crear una plataforma interactiva y estéticamente premium donde los usuarios puedan buscar conciertos y eventos musicales, y calcular de forma automática un estimado de los costos totales para asistir desde su ubicación actual (entradas, transporte terrestre/aéreo, y hospedaje básico).

---

## 🚀 Características Principales

1. **Catálogo de Eventos (Landing Page)**
   - Buscador interactivo y filtros por género, fecha y ubicación.
   - Tarjetas de eventos con diseño dinámico, imágenes impactantes y micro-animaciones.

2. **Geolocalización y Estimación de Pagos**
   - Detección de la ubicación actual del usuario (vía API de Geolocalización del navegador).
   - Cálculo automático de la distancia al recinto del evento.
   - Desglose detallado del presupuesto estimado:
     - **Entrada al evento** (diferentes zonas).
     - **Transporte** (Uber/Taxi estimado o pasaje según la distancia).
     - **Alojamiento** (opcional para eventos en otras ciudades).
     - **Total acumulado**.

3. **Interactividad y Animaciones**
   - Transiciones suaves, modo oscuro/claro premium.
   - Formularios dinámicos para ajustar el tipo de transporte y la zona de la entrada.

---

## 🛠️ Stack Tecnológico Propuesto

* **Frontend**: HTML5, Vanilla CSS3 (diseño moderno con gradientes, HSL y responsive), y JavaScript ES6+.
* **APIs sugeridas**:
  - API de Geolocalización del Navegador (para coordenadas del usuario).
  - OpenStreetMap / Leaflet (para visualización opcional del mapa de ruta).
  - APIs simuladas de precios de transporte (para asegurar el funcionamiento sin keys de pago en la demo).

---

## 🗺️ Fases del Desarrollo

- [ ] **Fase 1**: Definición de Bases y Estructura (`AGENTS.md` y Planificación).
- [ ] **Fase 2**: Creación de la estructura HTML y diseño de estilos CSS (Sistema de diseño premium, variables, tipografías y reset).
- [ ] **Fase 3**: Implementación de la Landing Page interactiva con el listado de conciertos y eventos de prueba.
- [ ] **Fase 4**: Lógica JavaScript para geolocalización, cálculo de distancias y estimador de costos dinámico.
- [ ] **Fase 5**: Pulido visual, animaciones de hover y validación responsive.
