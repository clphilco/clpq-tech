/* Configuración de moneda (se guarda en localStorage para recordar la elección) */
const monedaState = {
  actual: localStorage.getItem("clpq_moneda") || "USD", // "USD" o "BOB"
  tasaBOB: parseFloat(localStorage.getItem("clpq_tasa_bob")) || 11.87,
  ultimaActualizacion: localStorage.getItem("clpq_tasa_fecha") || "Tasa base"
};

/* Obtiene el tipo de cambio actual desde una API gratuita (sin clave API) */
async function actualizarTipoCambio() {
  try {
    const respuesta = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!respuesta.ok) throw new Error("Error al consultar la API");
    
    const datos = await respuesta.json();
    if (datos && datos.rates && datos.rates.BOB) {
      monedaState.tasaBOB = datos.rates.BOB;
      monedaState.ultimaActualizacion = new Date().toLocaleDateString("es-BO");
      localStorage.setItem("clpq_tasa_bob", monedaState.tasaBOB);
      localStorage.setItem("clpq_tasa_fecha", monedaState.ultimaActualizacion);
    }
  } catch (error) {
    console.warn("No se pudo conectar a la API de divisas. Usando tasa de respaldo:", monedaState.tasaBOB);
  }
  return monedaState.tasaBOB;
}

/* Cambia entre USD y BOB y guarda la preferencia */
function cambiarMoneda(nuevaMoneda) {
  monedaState.actual = nuevaMoneda;
  localStorage.setItem("clpq_moneda", nuevaMoneda);
}

function formatearPrecio(precioUSD) {
  if (monedaState.actual === "BOB") {
    const enBs = Math.round(precioUSD * monedaState.tasaBOB);
    return `Bs. ${enBs.toLocaleString("es-BO")}`;
  }
  return `$us ${precioUSD.toLocaleString("en-US")}`;
}

/* Catálogo Principal (6 tarjetas obligatorias - Precios base en USD) */
const catalogoItems = [
  {
    id: "pc-oficina",
    categoria: "pc",
    gama: "Entrada",
    titulo: "PC Oficina y Estudio",
    precioUSD: 495,
    imagen: "img/catalogo/pc_oficina.webp",
    resumen: "Equipo ágil, silencioso y de bajo consumo ideal para universidad, programación web y multitarea.",
    especificaciones: [
      "Procesador: AMD Ryzen 5 5600G (Gráficos integrados Vega)",
      "Memoria RAM: 16 GB (2x8 GB) DDR4 3200 MHz",
      "Almacenamiento: SSD NVMe M.2 500 GB",
      "Fuente de poder: 500W 80 Plus Bronze",
      "Gabinete: Micro-ATX compacto con malla frontal"
    ],
    garantia: "1 año en componentes y armado con gestión de cables."
  },
  {
    id: "pc-gaming",
    categoria: "pc",
    gama: "Media",
    titulo: "PC Gaming 1080p Pro",
    precioUSD: 980,
    imagen: "img/catalogo/pc_gaming.webp",
    resumen: "Equilibrio perfecto para juegos competitivos a altos FPS y títulos AAA en 1080p sin cuellos de botella.",
    especificaciones: [
      "Procesador: Intel Core i5-12400F (6 núcleos / 12 hilos)",
      "Tarjeta Gráfica: NVIDIA GeForce RTX 4060 8 GB",
      "Memoria RAM: 16 GB (2x8 GB) DDR4 3200 MHz RGB",
      "Almacenamiento: SSD NVMe M.2 1 TB",
      "Refrigeración: Disipador de torre de 4 heatpipes",
      "Fuente de poder: 650W 80 Plus Bronze"
    ],
    garantia: "1 año en hardware + pruebas de temperatura y estabilidad."
  },
  {
    id: "pc-edicion",
    categoria: "pc",
    gama: "Alta",
    titulo: "PC Edición y Streaming",
    precioUSD: 1550,
    imagen: "img/catalogo/pc_edicion.webp",
    resumen: "Potencia sostenida para renderizado 3D, edición de video 4K y transmisiones en vivo sin caídas de cuadros.",
    especificaciones: [
      "Procesador: AMD Ryzen 7 7700X (8 núcleos / 16 hilos)",
      "Tarjeta Gráfica: NVIDIA GeForce RTX 4070 12 GB",
      "Memoria RAM: 32 GB (2x16 GB) DDR5 5600 MHz",
      "Almacenamiento: SSD NVMe Gen4 2 TB",
      "Refrigeración: Líquida AIO 240mm con pantalla LCD",
      "Fuente de poder: 750W 80 Plus Gold Modular"
    ],
    garantia: "1 año de garantía integral y perfil térmico personalizado."
  },
  {
    id: "srv-preventivo",
    categoria: "servicio",
    gama: "Mantenimiento",
    titulo: "Mantenimiento Preventivo Full",
    precioUSD: 17,
    imagen: "img/catalogo/srv_limpieza.webp",
    resumen: "Limpieza interna profunda, remoción de polvo y cambio de pasta térmica de alta conductividad.",
    especificaciones: [
      "Desarmado y limpieza con aire comprimido y alcohol isopropílico",
      "Cambio de pasta térmica en CPU y GPU (si aplica)",
      "Lubricación y revisión de ventiladores",
      "Ordenamiento básico de cables internos",
      "Prueba de temperaturas antes y después del servicio"
    ],
    garantia: "30 días de garantía sobre el trabajo realizado."
  },
  {
    id: "srv-upgrade",
    categoria: "servicio",
    gama: "Actualización",
    titulo: "Actualización SSD + RAM",
    precioUSD: 14,
    imagen: "img/catalogo/srv_upgrade.webp",
    resumen: "Acelera el encendido y rendimiento general de tu laptop o PC migrando a almacenamiento sólido y más memoria.",
    especificaciones: [
      "Verificación de compatibilidad de placa base y frecuencias",
      "Instalación física de SSD (SATA o M.2 NVMe) y módulos RAM",
      "Clonación del sistema operativo o instalación limpia",
      "Configuración de perfil XMP / DOCP en BIOS",
      "El precio corresponde a mano de obra (componentes aparte)"
    ],
    garantia: "30 días de garantía en instalación y configuración."
  },
  {
    id: "srv-software",
    categoria: "servicio",
    gama: "Software",
    titulo: "Formateo, Virus y Respaldo",
    precioUSD: 22,
    imagen: "img/catalogo/srv_software.webp",
    resumen: "Deja tu sistema libre de malware, errores de arranque y lentitud protegiendo tus archivos importantes.",
    especificaciones: [
      "Respaldo seguro de documentos, fotos y proyectos",
      "Eliminación de virus, adware y procesos en segundo plano",
      "Instalación limpia de Windows 10/11 y drivers oficiales",
      "Paquete básico de programas esenciales y optimización",
      "Verificación de salud del disco duro o SSD"
    ],
    garantia: "15 días de soporte post-instalación."
  }
];

const componentesWatts = {
  cpus: [
    { nombre: "AMD Ryzen 5 5600G (65W)", watts: 65 },
    { nombre: "Intel Core i5-12400F (65W)", watts: 65 },
    { nombre: "AMD Ryzen 5 7600X (105W)", watts: 105 },
    { nombre: "Intel Core i5-13600K (125W)", watts: 125 },
    { nombre: "AMD Ryzen 7 7700X (105W)", watts: 105 },
    { nombre: "Intel Core i7-14700K (150W)", watts: 150 }
  ],
  gpus: [
    { nombre: "Sin tarjeta dedicada (Gráficos integrados)", watts: 0 },
    { nombre: "NVIDIA RTX 3050 8GB (130W)", watts: 130 },
    { nombre: "NVIDIA RTX 4060 8GB (115W)", watts: 115 },
    { nombre: "AMD Radeon RX 7600 8GB (165W)", watts: 165 },
    { nombre: "NVIDIA RTX 4070 12GB (200W)", watts: 200 },
    { nombre: "AMD Radeon RX 7800 XT 16GB (263W)", watts: 263 }
  ],
  extrasBase: 75
};

 /* Servicios individuales para el Cotizador en contacto.html (Precios base en USD) */
const serviciosSoporte = [
  { id: "limpieza", nombre: "Limpieza física y pasta térmica", precioUSD: 17 },
  { id: "hardware", nombre: "Actualización de hardware (instalación)", precioUSD: 14 },
  { id: "virus", nombre: "Eliminación de virus y optimización", precioUSD: 12 },
  { id: "datos", nombre: "Recuperación de datos", precioUSD: 22 },
  { id: "formateo", nombre: "Formateo e instalación de sistema", precioUSD: 14 },
  { id: "reparacion", nombre: "Diagnóstico y reparación de equipos", precioUSD: 13 }
];
