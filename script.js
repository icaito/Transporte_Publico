// 1. Registrar Service Worker para modo sin conexión (PWA)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('./sw.js').catch(function() {});
  });
}

const listaRutasDiv = document.getElementById('lista-rutas');
const buscadorInput = document.getElementById('buscador');
const contadorResultados = document.getElementById('contador-resultados');
const botonesFiltro = document.querySelectorAll('.btn-filtro[data-filtro]');

let filtroActual = 'todas';
let mapa = null;
let capaRutaActiva = null;
let marcadorUsuario = null;

// Extraer ID y segundo exacto de YouTube
function obtenerDatosYoutube(url) {
  if (!url) return null;
  const regExp = /^.*(youtu\.be\/|v\/|embed\/|watch\?v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;

  const timeMatch = url.match(/[?&]t=(\d+)/);
  const startTime = timeMatch ? timeMatch[1] : 0;

  return videoId ? { videoId: videoId, startTime: startTime } : null;
}

// Catálogo completo de las 26 rutas de Tizayuca con tus enlaces originales
const rutasTizayuca = [
  {
    numero: 1,
    nombre: "Gasera - Andalucía - Olmos y viceversa",
    tiempo: "50 min (sujeto a retrasos externos)",
    horario: "L a S: 5:00 am a 8:00 pm (cada 12 min) | D: 7:00 am a 7:00 pm",
    url: "https://youtu.be/yGtPyt26OJc?t=2887",
    coordenadas: [
      [19.8585, -98.9722],
      [19.8422, -98.9795],
      [19.8260, -98.9868],
      [19.8085, -98.9935]
    ],
    paradasIda: [
      "Módulo de policía", "Textilera (1er. Puerta)", "Cementos", "Bomberos",
      "Gasolinera / Técnica", "Puente del Nuevo Tizayuca", "Domino's", "Soriana",
      "Crucero de San Bartolo", "Juzgados", "Surtidora / Espiga", "Telcel",
      "Elektra / Neto", "Farmacias Guadalajara", "Bodega Aurrera", "Comisión de Agua",
      "Los Conos", "Casa muestra Sadasi", "Ciudad de los niños", "Tope de la deportiva",
      "Zapata", "OXXO Ara", "Plaza Tizara", "Hacienda de Tizayuca",
      "Haciendas de Guadalupe", "Crucero del Carmen"
    ],
    paradasVuelta: [
      "Crucero del Carmen", "Haciendas de Guadalupe", "Hacienda de Tizayuca",
      "Plaza Tizara", "OXXO Ara", "Zapata", "Tope de la deportiva",
      "Ciudad de los niños", "Casa muestra Sadasi", "Los Conos", "Comisión de Agua",
      "Bodega Aurrera", "Farmacias Guadalajara", "Elektra / Neto", "Santa Clara",
      "Santander", "Juzgados", "Crucero de San Bartolo", "Plaza Alameda",
      "Soriana", "Esquina de las calles del Nuevo", "Puente de la técnica",
      "Bomberos / OXXO", "Textilera 2da. Puerta", "Gasera"
    ],
    notaParadas: "Ascenso y descenso únicamente en lugares permitidos por Tránsito y Vialidad. 50% de descuento a personas de la 3ra edad con credencial."
  },
  {
    numero: 2,
    nombre: "Quma 1 - Tulipanes y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:20 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/J5oxfTI2-eI?t=4",
    coordenadas: [
      [19.8350, -98.9650], // Punto de inicio (Quma 1)
      [19.8410, -98.9780], // Punto intermedio
      [19.8480, -98.9850]  // Destino (Tulipanes)
    ]
  },
  {
    numero: 3,
    nombre: "Quma 2, 4, 5 - Tulipanes y viceversa",
    tiempo: "40 min (sujeto a retrasos externos)",
    horario: "L a S: 5:00 am a 10:00 pm (cada 10 min) | D: 7:00 am a 10:00 pm",
    url: "https://youtu.be/3gAQedYYrOU?t=3"
  },
  {
    numero: 4,
    nombre: "Huitzila - El Carmen y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:10 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/JEdGEYycEfk?t=14"
  },
  {
    numero: 5,
    nombre: "Huitzila - Fraccionamiento El Carmen y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:10 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/zZHp7Py9sSI?t=233"
  },
  {
    numero: 6,
    nombre: "Plazas - Huitzila y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:10 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/IJwa1I_XDbU?t=571"
  },
  {
    numero: 7,
    nombre: "Diamante - Clínica 18 y viceversa",
    tiempo: "39 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:50 am a 6:00 pm (cada 10 min)",
    url: ""
  },
  {
    numero: 8,
    nombre: "U. Habitacional - Pedregal - Fracc. ICA y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 6:00 am a 6:00 pm (cada 15 min)",
    url: "https://youtu.be/VhX3yz23sio?t=369"
  },
  {
    numero: 9,
    nombre: "Fraccionamiento Olmos - Quma 3 - Tulipanes y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "L a S: 6:15 am a 8:00 pm (cada 30 min) | D: 7:00 am a 5:00 pm",
    url: "https://youtu.be/L8gbyN1OACI?t=1153"
  },
  {
    numero: 10,
    nombre: "Los Ángeles - Unidad Habitacional y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "L a S: 5:15 am a 8:00 pm (cada 12 min) | D: 7:00 am a 7:00 pm",
    url: "https://youtu.be/e0Mi1-vr63Q?t=117"
  },
  {
    numero: 11,
    nombre: "El Recinto - Zapata - Lázaro Cárdenas y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "L a S: 5:20 am a 8:00 pm (cada 10 min) | D: 7:00 am a 7:00 pm",
    url: "https://youtu.be/uy2ugR7Kyf0?t=65"
  },
  {
    numero: 12,
    nombre: "Expresidentes - Cementos y viceversa",
    tiempo: "30 min (sujeto a retrasos externos)",
    horario: "Todos los días: 6:00 am a 8:00 pm (cada 10 min)",
    url: ""
  },
  {
    numero: 13,
    nombre: "Haciendas 2 - Cementos y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 10:00 pm (cada 8 min)",
    url: "https://youtu.be/SCoiUhqSrJs?t=54"
  },
  {
    numero: 14,
    nombre: "Haciendas 1 Hogares Unión - Cementos y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "L a S: 5:00 am a 10:00 pm (cada 8 min) | D: 7:00 am a 10:00 pm",
    url: "https://youtu.be/cNgdOttcn1o?t=2"
  },
  {
    numero: 15,
    nombre: "Sadasi - Huitzila - Querétaro y viceversa",
    tiempo: "40 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 10:00 pm (cada 8 min)",
    url: "https://youtu.be/zXsw91cIXzE?t=33"
  },
  {
    numero: 16,
    nombre: "Sadasi - Huitzila - La Joya y viceversa",
    tiempo: "40 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 10:00 pm (cada 8 min)",
    url: "https://youtu.be/mi2PEOlSgnc?t=3"
  },
  {
    numero: 17,
    nombre: "Tepojaco - Lala y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:15 am a 9:00 pm (cada 10 min)",
    url: "https://youtu.be/Swo4mmgqQrI?t=7"
  },
  {
    numero: 18,
    nombre: "Casas Ara - Villamagna y viceversa",
    tiempo: "30 min (sujeto a retrasos externos)",
    horario: "L a S: 5:00 am a 10:00 pm (cada 12 min) | D: 7:00 am a 10:00 pm",
    url: "https://youtu.be/9cIGlaUxWTA?t=7"
  },
  {
    numero: 19,
    nombre: "Torres - Zona Industrial y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 6:00 pm (cada 12 min)",
    url: ""
  },
  {
    numero: 20,
    nombre: "Centro de Tizayuca - El Rey - Puratos y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 9:00 pm (cada 10 min)",
    url: "https://youtu.be/FcQHb44wZE4?t=4"
  },
  {
    numero: 21,
    nombre: "Lázaro Cárdenas - Lienzo y viceversa",
    tiempo: "40 min (sujeto a retrasos externos)",
    horario: "L a S: 5:50 am a 8:00 pm (cada 10 min) | D: 7:00 am a 7:00 pm",
    url: "https://youtu.be/1ERSkSNEfSs?t=4"
  },
  {
    numero: 22,
    nombre: "Florencia - Davivir y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 6:00 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/GUTcP3cqC7g?t=4"
  },
  {
    numero: 23,
    nombre: "Haciendas 3 - Cementos y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 5:00 am a 9:00 pm (cada 12 min)",
    url: ""
  },
  {
    numero: 24,
    nombre: "Haciendas 4 - Villa Magna y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 6:00 am a 6:00 pm (cada 15 min)",
    url: "https://youtu.be/m75dfJquk-4?t=288"
  },
  {
    numero: 25,
    nombre: "Refugio - Tulipanes y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "Todos los días: 6:00 am a 8:00 pm (cada 10 min)",
    url: "https://youtu.be/cvrX1XFUTeo?t=5"
  },
  {
    numero: 26,
    nombre: "Gasera - La Boing y viceversa",
    tiempo: "35 min (sujeto a retrasos externos)",
    horario: "L a S: 6:00 am a 8:00 pm (cada 12 min) | D: 7:00 am a 6:00 pm",
    url: ""
  }
];

// Función auxiliar para crear etiquetas HTML de forma segura
function crearElemento(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

// Inicializar mapa centrado en Tizayuca
function inicializarMapa() {
  const seccionMapa = document.getElementById('seccion-mapa');
  seccionMapa.style.display = 'block';

  if (!mapa) {
    mapa = L.map('mapa-tizayuca').setView([19.8406, -98.9806], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(mapa);
  }
  setTimeout(function() {
    mapa.invalidateSize();
  }, 150);
}

function dibujarRutaEnMapa(ruta) {
  inicializarMapa();
  document.getElementById('seccion-mapa').scrollIntoView({ behavior: 'smooth' });

  if (capaRutaActiva) {
    mapa.removeLayer(capaRutaActiva);
  }

  capaRutaActiva = L.layerGroup().addTo(mapa);
  const polilinea = L.polyline(ruta.coordenadas, { color: '#0f766e', weight: 5 }).addTo(capaRutaActiva);

  L.marker(ruta.coordenadas[0]).addTo(capaRutaActiva).bindPopup('Inicio: Ruta ' + ruta.numero);

  L.marker(ruta.coordenadas[ruta.coordenadas.length - 1]).addTo(capaRutaActiva).bindPopup('Destino: Ruta ' + ruta.numero);
mapa.fitBounds(polilinea.getBounds(), { padding: [30, 30] });
}
  const btnMapa = document.getElementById('btn-toggle-mapa');
  btnMapa.classList.add('activo');
  btnMapa.textContent = 'Ocultar mapa';
function renderizarRutas() {
const textoBusqueda = buscadorInput.value.toLowerCase().trim();
listaRutasDiv.innerHTML = '';
const filtradas = rutasTizayuca.filter(function(ruta) {
const tieneVideo = Boolean(obtenerDatosYoutube(ruta.url));
const tieneParadas = Boolean(ruta.paradasIda && ruta.paradasIda.length > 0);
if (filtroActual === 'video' && !tieneVideo) return false;
if (filtroActual === 'paradas' && !tieneParadas) return false;
if (!textoBusqueda) return true;
const listaIda = ruta.paradasIda ? ruta.paradasIda.join(' ') : '';
const listaVuelta = ruta.paradasVuelta ? ruta.paradasVuelta.join(' ') : '';
const contenido = ('ruta ' + ruta.numero + ' ' + ruta.nombre + ' ' + ruta.horario + ' ' + listaIda + ' ' + listaVuelta).toLowerCase();
return contenido.includes(textoBusqueda);
});
contadorResultados.textContent = 'Mostrando ' + filtradas.length + ' de ' + rutasTizayuca.length + ' rutas';
if (filtradas.length === 0) {
const vacio = crearElemento('div', 'ruta', 'No se encontraron rutas con esa búsqueda. Intenta con otra colonia o referencia.');
listaRutasDiv.appendChild(vacio);
return;
}
filtradas.forEach(function(ruta) {
const rutaDiv = crearElemento('article', 'ruta');
const ytData = obtenerDatosYoutube(ruta.url);
const tieneParadas = ruta.paradasIda && ruta.paradasIda.length > 0;
const tieneMapa = ruta.coordenadas && ruta.coordenadas.length > 1;
// Encabezado de tarjeta
const topDiv = crearElemento('div', 'ruta-top');
const titulo = crearElemento('h2', 'nombre-ruta', 'Ruta ' + ruta.numero + ': ' + ruta.nombre);
const badge = crearElemento('span', ytData ? 'badge disponible' : 'badge proceso', ytData ? 'Video listo' : 'Video en proceso');
topDiv.appendChild(titulo);
topDiv.appendChild(badge);
// Detalles
const pTiempo = crearElemento('p', 'detalle-ruta', 'Tiempo estimado: ' + ruta.tiempo);
const pHorario = crearElemento('p', 'detalle-ruta', 'Horarios: ' + ruta.horario);
const accionesDiv = crearElemento('div', 'acciones-ruta');
rutaDiv.appendChild(topDiv);
rutaDiv.appendChild(pTiempo);
rutaDiv.appendChild(pHorario);
rutaDiv.appendChild(accionesDiv);

// 1. Botón de Video
if (ytData) {
  const btnVideo = crearElemento('button', 'btn-accion btn-video', 'Ver video');
  const videoDiv = crearElemento('div', 'video-ruta');
  videoDiv.style.display = 'none';

  btnVideo.addEventListener('click', function() {
    const oculto = videoDiv.style.display === 'none';
    if (oculto && !videoDiv.hasChildNodes()) {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://youtube.com' + '/embed/' + ytData.videoId + '?start=' + ytData.startTime;
      iframe.title = 'Video Ruta ' + ruta.numero;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      videoDiv.appendChild(iframe);
    }
    videoDiv.style.display = oculto ? 'block' : 'none';
    btnVideo.textContent = oculto ? 'Ocultar video' : 'Ver video';
  });

  accionesDiv.appendChild(btnVideo);
  rutaDiv.appendChild(videoDiv);
}

// 2. Botón de Paradas Oficiales
if (tieneParadas) {
const btnParadas = crearElemento('button', 'btn-accion btn-paradas', 'Ver paradas');
const paradasDiv = crearElemento('div', 'paradas-panel');
paradasDiv.style.display = 'none';
const grid = crearElemento('div', 'paradas-grid');
const colIda = crearElemento('div', 'paradas-columna');
colIda.appendChild(crearElemento('h4', '', 'Ida (De la Gasera hacia El Carmen)'));
const olIda = document.createElement('ol');
ruta.paradasIda.forEach(function(p) {
olIda.appendChild(crearElemento('li', '', p));
});
colIda.appendChild(olIda);
const colVuelta = crearElemento('div', 'paradas-columna');
colVuelta.appendChild(crearElemento('h4', '', 'Vuelta (Del Crucero del Carmen a la Gasera)'));
const olVuelta = document.createElement('ol');
(ruta.paradasVuelta || []).forEach(function(p) {
olVuelta.appendChild(crearElemento('li', '', p));
});
colVuelta.appendChild(olVuelta);
grid.appendChild(colIda);
grid.appendChild(colVuelta);
paradasDiv.appendChild(grid);
if (ruta.notaParadas) {
paradasDiv.appendChild(crearElemento('p', 'paradas-nota', ruta.notaParadas));
}
btnParadas.addEventListener('click', function() {
const oculto = paradasDiv.style.display === 'none';
paradasDiv.style.display = oculto ? 'block' : 'none';
btnParadas.textContent = oculto ? 'Ocultar paradas' : 'Ver paradas';
});
accionesDiv.appendChild(btnParadas);
rutaDiv.appendChild(paradasDiv);
}

// 3. Botón de Mapa
if (tieneMapa) {
const btnMapa = crearElemento('button', 'btn-accion btn-mapa-ruta', 'Ver en mapa');
btnMapa.addEventListener('click', function() {
dibujarRutaEnMapa(ruta);
});
accionesDiv.appendChild(btnMapa);
}

// 4. Botón de Compartir por WhatsApp
const btnWhatsapp = crearElemento('button', 'btn-accion btn-whatsapp', 'Compartir');
btnWhatsapp.addEventListener('click', function() {
  let mensaje = '🚐 *Ruta ' + ruta.numero + ': ' + ruta.nombre + '* (Tizayuca, Hgo.)\n';
mensaje += '🧭 Tiempo estimado: ' + ruta.tiempo + '\n';
mensaje += '⌚ Horarios: ' + ruta.horario + '\n';
if (ruta.url) {
  mensaje += '📽 Video del recorrido: ' + ruta.url + '\n';
}
mensaje += '📱 Consulta más rutas aquí: ' + window.location.href;

const urlWhatsapp = 'https://wa.me' + '/?text=' + encodeURIComponent(mensaje);

window.open(urlWhatsapp, '_blank', 'noopener,noreferrer');
});
accionesDiv.appendChild(btnWhatsapp);

listaRutasDiv.appendChild(rutaDiv);
});
}

// Eventos de búsqueda y filtros
buscadorInput.addEventListener('input', renderizarRutas);
botonesFiltro.forEach(function(btn) {
btn.addEventListener('click', function() {
botonesFiltro.forEach(function(b) {
b.classList.remove('activo');
});
btn.classList.add('activo');
filtroActual = btn.dataset.filtro;
renderizarRutas();
});
});

// Botón mostrar/ocultar mapa general
const btnToggleMapa = document.getElementById('btn-toggle-mapa');
btnToggleMapa.addEventListener('click', function() {
  const seccionMapa = document.getElementById('seccion-mapa');
  if (seccionMapa.style.display === 'none') {
    inicializarMapa();
    btnToggleMapa.classList.add('activo');
    btnToggleMapa.textContent = 'Ocultar mapa';
  } else {
    seccionMapa.style.display = 'none';
    btnToggleMapa.classList.remove('activo');
    btnToggleMapa.textContent = 'Ver mapa de Tizayuca';
  }
});

// Botón geolocalización del usuario
document.getElementById('btn-ubicarme').addEventListener('click', function() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(function(pos) {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    if (marcadorUsuario) mapa.removeLayer(marcadorUsuario);
    marcadorUsuario = L.marker([lat, lng]).addTo(mapa).bindPopup('Estás aquí').openPopup();
    mapa.setView([lat, lng], 16);
  }, null, { enableHighAccuracy: true });
});

// Copiar CLABE
document.getElementById('btn-copiar-clabe').addEventListener('click', function() {
const clabe = document.getElementById('clabe-texto').textContent;
navigator.clipboard.writeText(clabe).then(function() {
const msg = document.getElementById('mensaje-copiado');
msg.textContent = '¡CLABE copiada! Muchas gracias por apoyar el proyecto.';
setTimeout(function() {
msg.textContent = '';
}, 4000);
});
});

// Actualizar contadores automáticos en los botones de filtro
function actualizarContadoresFiltros() {
  const total = rutasTizayuca.length;
  const conVideo = rutasTizayuca.filter(function(r) {
    return Boolean(obtenerDatosYoutube(r.url));
  }).length;
  const conParadas = rutasTizayuca.filter(function(r) {
    return Boolean(r.paradasIda && r.paradasIda.length > 0);
  }).length;

  document.querySelector('[data-filtro="todas"]').textContent = 'Todas (' + total + ')';
  document.querySelector('[data-filtro="video"]').textContent = 'Con video (' + conVideo + ')';
  document.querySelector('[data-filtro="paradas"]').textContent = 'Paradas establecidas (' + conParadas + ')';
}

actualizarContadoresFiltros();
renderizarRutas();

// --- 1. Desplegables de "¿Cómo llego?" y "Tarifas" ---
document.getElementById('toggle-como-llego').addEventListener('click', function() {
  const cuerpo = document.getElementById('cuerpo-como-llego');
  cuerpo.style.display = cuerpo.style.display === 'none' ? 'block' : 'none';
});

document.getElementById('toggle-tarifas').addEventListener('click', function() {
  const cuerpo = document.getElementById('cuerpo-tarifas');
  cuerpo.style.display = cuerpo.style.display === 'none' ? 'block' : 'none';
});

// --- 2. Buscador inteligente "¿Cómo llego?" (Directas y Transbordos) ---
function obtenerTextoRuta(ruta) {
  const ida = ruta.paradasIda ? ruta.paradasIda.join(' ') : '';
  const vuelta = ruta.paradasVuelta ? ruta.paradasVuelta.join(' ') : '';
  return (ruta.nombre + ' ' + ida + ' ' + vuelta).toLowerCase();
}

document.getElementById('btn-buscar-trayecto').addEventListener('click', function() {
  const origen = document.getElementById('input-origen').value.toLowerCase().trim();
  const destino = document.getElementById('input-destino').value.toLowerCase().trim();
  const resDiv = document.getElementById('resultado-trayecto');

  if (!origen || !destino) {
    resDiv.innerHTML = '<p>Escribe tanto tu punto de salida como tu destino.</p>';
    return;
  }

  // Buscar rutas directas
  const directas = rutasTizayuca.filter(function(r) {
    const texto = obtenerTextoRuta(r);
    return texto.includes(origen) && texto.includes(destino);
  });

  if (directas.length > 0) {
    let html = '<strong>✅ Rutas directas encontradas:</strong>';
    directas.forEach(function(r) {
      html += '<div class="opcion-viaje"><strong>Ruta ' + r.numero + ': ' + r.nombre + '</strong><br>Horario: ' + r.horario + '</div>';
    });
    resDiv.innerHTML = html;
    return;
  }

  // Si no hay directa, buscar transbordo mediante puntos de conexión comunes
  const rutasOrigen = rutasTizayuca.filter(function(r) { return obtenerTextoRuta(r).includes(origen); });
  const rutasDestino = rutasTizayuca.filter(function(r) { return obtenerTextoRuta(r).includes(destino); });

  const puntosConexion = ['centro', 'soriana', 'cementos', 'huitzila', 'tulipanes', 'sadasi', 'el carmen', 'gasera', 'zapata', 'juzgados'];
  let sugerencias = [];

  rutasOrigen.forEach(function(r1) {
    rutasDestino.forEach(function(r2) {
      if (r1.numero === r2.numero) return;
      const t1 = obtenerTextoRuta(r1);
      const t2 = obtenerTextoRuta(r2);
      const puntoComun = puntosConexion.find(function(p) { return t1.includes(p) && t2.includes(p); });
      if (puntoComun && sugerencias.length < 3) {
        sugerencias.push({ r1: r1, r2: r2, punto: puntoComun.toUpperCase() });
      }
    });
  });

  if (sugerencias.length > 0) {
    let html = '<strong>🔄 No hay ruta directa, pero puedes hacer transbordo:</strong>';
    sugerencias.forEach(function(s) {
      html += '<div class="opcion-transbordo">';
      html += '1️⃣ Toma <strong>Ruta ' + s.r1.numero + '</strong> (' + s.r1.nombre + ')<br>';
      html += '2️⃣ Baja en zona <strong>' + s.punto + '</strong> y transborda a <strong>Ruta ' + s.r2.numero + '</strong> (' + s.r2.nombre + ')';
      html += '</div>';
    });
    resDiv.innerHTML = html;
  } else {
    resDiv.innerHTML = '<p>No encontramos una coincidencia exacta. Intenta escribir una referencia más general (ej. <em>Centro</em>, <em>Soriana</em>, <em>Huitzila</em> o <em>Cementos</em>).</p>';
  }
});

// --- 3. Botón visible "Instalar App" ---
let eventoInstalacion = null;
const btnInstalar = document.getElementById('btn-instalar-app');

window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  eventoInstalacion = e;
  btnInstalar.style.display = 'inline-block';
});

btnInstalar.addEventListener('click', function() {
  if (eventoInstalacion) {
    eventoInstalacion.prompt();
    eventoInstalacion.userChoice.then(function() {
      eventoInstalacion = null;
    });
  } else {
    alert('Para instalar esta app:\n\n• En Android (Chrome): Toca los 3 puntos (⋮) arriba a la derecha y elige "Instalar aplicación".\n• En iPhone (Safari): Toca el botón Compartir y elige "Agregar a inicio".\n\n(Si ya la tienes instalada, ábrela desde tu menú de aplicaciones).');
  }
});

