# 🚌 Rutas de Transporte Público — Tizayuca, Hidalgo

Aplicación Web Progresiva (PWA) gratuita y de código abierto diseñada para ayudar a los habitantes y visitantes de **Tizayuca, Hidalgo**, a consultar de forma rápida las rutas de transporte público local, horarios de servicio, paradas oficiales y recorridos grabados en video.

---

## ✨ Características principales

* **🔍 Buscador instantáneo:** Filtra al momento por número de ruta, fraccionamiento, colonia o parada específica (ej. *Huitzila*, *Quma*, *Sadasi*, *Soriana*, *Plaza Tizara*).
* **🏷️ Filtros rápidos con conteo automático:** Permite visualizar todas las rutas (26), únicamente las que ya cuentan con recorrido grabado en video (21) o las que tienen paradas oficiales registradas.
* **🎥 Videos del recorrido:** Reproductor integrado de YouTube que inicia exactamente en el minuto y segundo en que comienza el trayecto de cada unidad.
* **🛑 Paradas oficiales:** Consulta detallada de puntos de ascenso y descenso tanto de ida como de vuelta.
* **🗺️ Mapa interactivo:** Visualización geográfica de Tizayuca mediante **Leaflet** y **OpenStreetMap**, con botón de geolocalización para ubicar tu posición actual.
* **📲 Compartir por WhatsApp:** Envía la ficha completa de cualquier ruta (horarios, tiempo estimado y video) a tus contactos con un solo toque.
* **📴 Instalable y modo sin conexión (PWA):** Se puede instalar directamente en Android e iOS desde el navegador para consultar horarios y paradas incluso sin conexión a internet.

---

## 📱 Cómo instalarla en tu celular (Android)

1. Abre el enlace de la aplicación en **Google Chrome** desde tu teléfono.
2. Toca el menú de los **tres puntos (`⋮`)** en la esquina superior derecha.
3. Selecciona **"Instalar aplicación"** (o *"Agregar a la pantalla principal"*).
4. Confirma la instalación y el ícono aparecerá en tu menú de aplicaciones listo para usarse a pantalla completa.

---

## 🛠️ Tecnologías utilizadas

* **HTML5** y **CSS3** (Diseño responsivo adaptado a pantallas móviles).
* **JavaScript (Vanilla JS)** para el filtrado dinámico, reproducción bajo demanda y generación de enlaces.
* **Leaflet.js** + **OpenStreetMap** para mapas interactivos sin costo.
* **Service Worker & Web App Manifest** para soporte offline e instalación como PWA.

---

## 📂 Estructura del proyecto

```text
├── img/
│   ├── favicon.ico
│   └── ricodicaito.jpg
├── index.html        # Estructura principal de la aplicación
├── style.css         # Estilos responsivos y diseño de tarjetas
├── script.js         # Catálogo de 26 rutas, buscador, mapa y lógica
├── manifest.json     # Configuración de la Progressive Web App (PWA)
├── sw.js             # Caché y soporte sin conexión (Service Worker)
└── README.md         # Documentación del proyecto
```

---

## 🤝 Apoya el proyecto

Este es un proyecto comunitario independiente creado para facilitar la movilidad en Tizayuca. Si te resulta útil, puedes apoyar el mantenimiento y la grabación de nuevas rutas desde la sección de aportación voluntaria al final de la página.

---

## 👤 Autor

Desarrollado por **ricodicaito**  
* Canal de YouTube: [@icaito-ricodi-resica](https://youtube.com)

© Derechos Reservados D.H.R. 2025
