let filtroActual = "todos";

document.addEventListener("DOMContentLoaded", async () => {

  inicializarTema();

  await actualizarTipoCambio();

  inicializarSelectorMoneda();

  if (document.getElementById("catalogoGrid")) {
    renderizarCatalogo(filtroActual);
    inicializarFiltros();
    inicializarCalculadoraWatts();
  }

  if (document.getElementById("formSoporte")) {
    inicializarSelectorPcsCompra();
    renderizarServiciosCheck();
    aplicarSeleccionDesdeURL();
    inicializarFormularioSoporte();
  }
});

/* modo claro */
function inicializarTema() {
  const html = document.documentElement;
  const btnTema = document.getElementById("btnTema");
  const iconoTema = document.getElementById("iconoTema");

  const aplicarTema = (tema) => {
    html.setAttribute("data-theme", tema);
    localStorage.setItem("clpq_tema", tema);

    if (iconoTema && btnTema) {
      if (tema === "light") {
        iconoTema.className = "bi bi-moon-stars-fill";
        btnTema.title = "Cambiar a modo oscuro";
      } else {
        iconoTema.className = "bi bi-sun-fill";
        btnTema.title = "Cambiar a modo claro";
      }
    }
  };

  const temaGuardado = localStorage.getItem("clpq_tema") || "dark";
  aplicarTema(temaGuardado);

  if (btnTema) {
    btnTema.addEventListener("click", () => {
      const actual = html.getAttribute("data-theme") === "light" ? "light" : "dark";
      aplicarTema(actual === "light" ? "dark" : "light");
    });
  }
}

/* Selector de Moneda (USD / Bs.) + Aviso */
function inicializarSelectorMoneda() {
  const botones = document.querySelectorAll(".btn-moneda");
  if (!botones.length) return;

  actualizarEstadoBotonesMoneda();

  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      cambiarMoneda(btn.dataset.moneda);
      actualizarEstadoBotonesMoneda();
      if (document.getElementById("catalogoGrid")) renderizarCatalogo(filtroActual);
      if (document.getElementById("listaServiciosCheck")) {
        actualizarPreciosCheckboxes();
        actualizarCotizacionSoporte();
      }
    });
  });
}

function actualizarEstadoBotonesMoneda() {
  const botones = document.querySelectorAll(".btn-moneda");
  const alerta = document.getElementById("alertaTipoCambio");

  botones.forEach((btn) => {
    const activo = btn.dataset.moneda === monedaState.actual;
    btn.classList.toggle("btn-mint", activo);
    btn.classList.toggle("btn-outline-secondary", !activo);
    btn.classList.toggle("text-white", !activo);
  });

  if (alerta) {
    alerta.classList.toggle("d-none", monedaState.actual !== "BOB");
  }
}

/* Catálogo de 6 Tarjetas, Filtros y Modal */
function renderizarCatalogo(filtro) {
  const grid = document.getElementById("catalogoGrid");
  if (!grid) return;

  const filtrados =
    filtro === "todos"
      ? catalogoItems
      : catalogoItems.filter((item) => item.categoria === filtro);

  grid.innerHTML = filtrados
    .map(
      (item) => `
      <div class="col-md-6 col-lg-4">
        <article class="card-pro h-100 d-flex flex-column">
          <!-- 1. Encabezado: Título + subtítulo corto (solo primera mayúscula) -->
          <div class="mb-3">
            <h3 class="h5 fw-bold text-white mb-1">${item.titulo}</h3>
            <p class="card-pro-subtitulo mb-0">${item.gama} · ${item.categoria === "pc" ? "Armado personalizado" : "Servicio técnico"}</p>
          </div>

          <!-- 2. Imagen centrada con bordes redondeados -->
          <div class="card-pro-img-wrap mb-3">
            <img src="${item.imagen}" class="w-100 h-100" alt="${item.titulo}">
          </div>

          <!-- 3. Pie: Precio a la izquierda + Botón píldora a la derecha -->
          <div class="mt-auto d-flex justify-content-between align-items-center gap-2 pt-1">
            <div>
              <div class="h4 fw-bold text-white mb-0">${formatearPrecio(item.precioUSD)}</div>
              <span class="card-pro-meta">Garantía incluida</span>
            </div>
            <button type="button" class="btn btn-mint btn-pill px-3 py-2" onclick="abrirModalDetalle('${item.id}')">
              Ver ficha
            </button>
          </div>
        </article>
      </div>
    `
    )
    .join("");
}

function inicializarFiltros() {
  const botones = document.querySelectorAll(".btn-filtro");
  botones.forEach((btn) => {
    btn.addEventListener("click", () => {
      filtroActual = btn.dataset.filtro;
      botones.forEach((b) => {
        b.classList.remove("btn-mint");
        b.classList.add("btn-outline-mint");
      });
      btn.classList.remove("btn-outline-mint");
      btn.classList.add("btn-mint");
      renderizarCatalogo(filtroActual);
    });
  });
}



function abrirModalDetalle(id) {
  const item = catalogoItems.find((i) => i.id === id);
  if (!item) return;

  document.getElementById("modalDetalleTitulo").textContent = item.titulo;
  document.getElementById("modalDetalleImg").src = item.imagen;
  document.getElementById("modalDetalleImg").alt = item.titulo;
  document.getElementById("modalDetalleGama").textContent = item.gama;
  document.getElementById("modalDetallePrecio").textContent = formatearPrecio(item.precioUSD);
  document.getElementById("modalDetalleResumen").textContent = item.resumen;
  document.getElementById("modalDetalleGarantia").textContent = "Garantía: " + item.garantia;

  const lista = document.getElementById("modalDetalleLista");
  lista.innerHTML = item.especificaciones.map((esp) => `<li>${esp}</li>`).join("");

  const btnCotizar = document.getElementById("btnModalCotizar");
  if (btnCotizar) {
    btnCotizar.href = `contacto.html?item=${encodeURIComponent(item.id)}`;
  }

  const modal = new bootstrap.Modal(document.getElementById("modalDetalle"));
  modal.show();
}

/* Calculadora de Consumo (Watts) */
function inicializarCalculadoraWatts() {
  const selectCpu = document.getElementById("selectCpu");
  const selectGpu = document.getElementById("selectGpu");
  const btnCalcular = document.getElementById("btnCalcularWatts");
  const inputDiscos = document.getElementById("inputDiscos");
  const btnRestar = document.getElementById("btnRestarDiscos");
  const btnSumar = document.getElementById("btnSumarDiscos");

  const ajustarDiscos = (delta) => {
    if (!inputDiscos) return;
    let actual = parseInt(inputDiscos.value, 10) || 1;
    actual = Math.min(6, Math.max(1, actual + delta));
    inputDiscos.value = actual;
    calcular();
  };

  if (btnRestar) btnRestar.addEventListener("click", () => ajustarDiscos(-1));
  if (btnSumar) btnSumar.addEventListener("click", () => ajustarDiscos(1));
  if (inputDiscos) {
    inputDiscos.addEventListener("change", () => ajustarDiscos(0));
  }

  selectCpu.innerHTML = componentesWatts.cpus
    .map((c) => `<option value="${c.watts}">${c.nombre}</option>`)
    .join("");

  selectGpu.innerHTML = componentesWatts.gpus
    .map((g) => `<option value="${g.watts}">${g.nombre}</option>`)
    .join("");

  const calcular = () => {
    const cpuW = parseInt(selectCpu.value, 10) || 0;
    const gpuW = parseInt(selectGpu.value, 10) || 0;
    const discos = parseInt(document.getElementById("inputDiscos").value, 10) || 1;

    const totalBase = cpuW + gpuW + componentesWatts.extrasBase + discos * 10;
    const conMargen = Math.ceil(totalBase * 1.25);

    let fuente = "500W 80+ Bronze";
    if (conMargen > 450 && conMargen <= 550) fuente = "600W 80+ Bronze";
    else if (conMargen > 550 && conMargen <= 650) fuente = "650W 80+ Bronze / Gold";
    else if (conMargen > 650 && conMargen <= 750) fuente = "750W 80+ Gold";
    else if (conMargen > 750) fuente = "850W 80+ Gold";

    document.getElementById("wattsEstimados").textContent = `${totalBase} W`;
    document.getElementById("psuRecomendada").textContent = fuente;
  };

  btnCalcular.addEventListener("click", calcular);
  calcular(); // Cálculo inicial al cargar
}

/* Formulario de Soporte y Ticket Modal */
function renderizarServiciosCheck() {
  const contenedor = document.getElementById("listaServiciosCheck");
  if (!contenedor) return;

  contenedor.innerHTML = serviciosSoporte
    .map(
      (srv) => `
      <div class="col-md-6">
        <div class="form-check p-3 rounded-3" style="background-color: var(--bg-dark); border: 1px solid var(--border-subtle);">
          <input class="form-check-input check-servicio ms-0 me-2" type="checkbox" value="${srv.id}" id="srv_${srv.id}">
          <label class="form-check-label small d-flex justify-content-between w-100" for="srv_${srv.id}">
            <span>${srv.nombre}</span>
            <strong class="text-mint precio-srv" data-usd="${srv.precioUSD}">${formatearPrecio(srv.precioUSD)}</strong>
          </label>
        </div>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".check-servicio").forEach((chk) => {
    chk.addEventListener("change", actualizarCotizacionSoporte);
  });
}

function actualizarPreciosCheckboxes() {
  document.querySelectorAll(".precio-srv").forEach((el) => {
    el.textContent = formatearPrecio(parseFloat(el.dataset.usd));
  });
}

function actualizarCotizacionSoporte() {
  const seleccionados = obtenerServiciosSeleccionados();
  const listaResumen = document.getElementById("resumenServicios");
  const totalEl = document.getElementById("totalEstimado");

  if (!seleccionados.length) {
    listaResumen.innerHTML = "<li>Selecciona uno o más servicios para ver el estimado.</li>";
    totalEl.textContent = formatearPrecio(0);
    return;
  }

  let totalUSD = 0;
  listaResumen.innerHTML = seleccionados
    .map((s) => {
      totalUSD += s.precioUSD;
      return `<li class="d-flex justify-content-between mb-1"><span>${s.nombre}</span><strong class="text-white">${formatearPrecio(s.precioUSD)}</strong></li>`;
    })
    .join("");

  totalEl.textContent = formatearPrecio(totalUSD);
}

function inicializarSelectorPcsCompra() {
  const selectPc = document.getElementById("selectPcCompra");
  if (!selectPc) return;

  const pcs = catalogoItems.filter((item) => item.categoria === "pc");
  selectPc.innerHTML =
    `<option value="">Ninguna (solo busco servicio técnico / mantenimiento)</option>` +
    pcs
      .map(
        (pc) =>
          `<option value="${pc.id}">${pc.titulo} (${pc.gama}) — ${formatearPrecio(pc.precioUSD)}</option>`
      )
      .join("");

  selectPc.addEventListener("change", () => {
    const tipoEquipo = document.getElementById("tipoEquipo");
    if (selectPc.value && tipoEquipo && !tipoEquipo.value) {
      tipoEquipo.value = "Compra de PC Armada";
    }
    actualizarCotizacionSoporte();
  });
}

function renderizarServiciosCheck() {
  const contenedor = document.getElementById("listaServiciosCheck");
  if (!contenedor) return;

  contenedor.innerHTML = serviciosSoporte
    .map(
      (srv) => `
      <div class="col-md-6">
        <div class="form-check p-3 rounded-3" style="background-color: var(--bg-dark); border: 1px solid var(--border-subtle);">
          <input class="form-check-input check-servicio ms-0 me-2" type="checkbox" value="${srv.id}" id="srv_${srv.id}">
          <label class="form-check-label small d-flex justify-content-between w-100" for="srv_${srv.id}">
            <span>${srv.nombre}</span>
            <strong class="text-mint precio-srv" data-usd="${srv.precioUSD}">${formatearPrecio(srv.precioUSD)}</strong>
          </label>
        </div>
      </div>
    `
    )
    .join("");

  document.querySelectorAll(".check-servicio").forEach((chk) => {
    chk.addEventListener("change", actualizarCotizacionSoporte);
  });
}

function aplicarSeleccionDesdeURL() {
  const params = new URLSearchParams(window.location.search);
  const itemId = params.get("item");
  if (!itemId) return;

  const itemCatalogo = catalogoItems.find((i) => i.id === itemId);
  if (!itemCatalogo) return;

  if (itemCatalogo.categoria === "pc") {
    const selectPc = document.getElementById("selectPcCompra");
    const tipoEquipo = document.getElementById("tipoEquipo");
    if (selectPc) selectPc.value = itemCatalogo.id;
    if (tipoEquipo) tipoEquipo.value = "Compra de PC Armada";
  } else {
    // Mapeo entre las tarjetas de servicio del catálogo y los checkboxes del formulario
    const mapaServicios = {
      "srv-preventivo": "limpieza",
      "srv-upgrade": "hardware",
      "srv-software": "formateo"
    };
    const idCheck = mapaServicios[itemCatalogo.id];
    if (idCheck) {
      const checkbox = document.getElementById(`srv_${idCheck}`);
      if (checkbox) checkbox.checked = true;
    }
  }

  actualizarCotizacionSoporte();
}

function actualizarPreciosCheckboxes() {
  document.querySelectorAll(".precio-srv").forEach((el) => {
    el.textContent = formatearPrecio(parseFloat(el.dataset.usd));
  });

  const selectPc = document.getElementById("selectPcCompra");
  if (selectPc) {
    const valorPrevio = selectPc.value;
    const pcs = catalogoItems.filter((item) => item.categoria === "pc");
    selectPc.innerHTML =
      `<option value="">Ninguna (solo busco servicio técnico / mantenimiento)</option>` +
      pcs
        .map(
          (pc) =>
            `<option value="${pc.id}">${pc.titulo} (${pc.gama}) — ${formatearPrecio(pc.precioUSD)}</option>`
        )
        .join("");
    selectPc.value = valorPrevio;
  }
}

function obtenerPcSeleccionada() {
  const selectPc = document.getElementById("selectPcCompra");
  if (!selectPc || !selectPc.value) return null;
  return catalogoItems.find((i) => i.id === selectPc.value) || null;
}

function obtenerServiciosSeleccionados() {
  const marcados = Array.from(document.querySelectorAll(".check-servicio:checked")).map((c) => c.value);
  return serviciosSoporte.filter((s) => marcados.includes(s.id));
}

function actualizarCotizacionSoporte() {
  const pcElegida = obtenerPcSeleccionada();
  const seleccionados = obtenerServiciosSeleccionados();
  const listaResumen = document.getElementById("resumenServicios");
  const totalEl = document.getElementById("totalEstimado");

  if (!pcElegida && !seleccionados.length) {
    listaResumen.innerHTML = "<li>Selecciona una PC armada o uno o más servicios para ver el estimado.</li>";
    totalEl.textContent = formatearPrecio(0);
    return;
  }

  let totalUSD = 0;
  let filasHTML = "";

  if (pcElegida) {
    totalUSD += pcElegida.precioUSD;
    filasHTML += `<li class="d-flex justify-content-between mb-2 pb-2 border-bottom" style="border-color: var(--border-subtle) !important;">
      <span><strong class="text-mint">Equipo:</strong> ${pcElegida.titulo}</span>
      <strong class="text-white">${formatearPrecio(pcElegida.precioUSD)}</strong>
    </li>`;
  }

  filasHTML += seleccionados
    .map((s) => {
      totalUSD += s.precioUSD;
      return `<li class="d-flex justify-content-between mb-1"><span>${s.nombre}</span><strong class="text-white">${formatearPrecio(s.precioUSD)}</strong></li>`;
    })
    .join("");

  listaResumen.innerHTML = filasHTML;
  totalEl.textContent = formatearPrecio(totalUSD);
}

function inicializarFormularioSoporte() {
  const form = document.getElementById("formSoporte");
  const alerta = document.getElementById("alertaFormulario");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alerta.classList.add("d-none");

    const nombre = document.getElementById("nombreCliente");
    const telefono = document.getElementById("telefonoCliente");
    const correo = document.getElementById("correoCliente");
    const equipo = document.getElementById("tipoEquipo");
    const detalle = document.getElementById("detalleProblema").value.trim();
    const pcElegida = obtenerPcSeleccionada();
    const seleccionados = obtenerServiciosSeleccionados();

    let valido = true;

    [nombre, telefono, correo, equipo].forEach((campo) => {
      if (!campo.checkValidity() || !campo.value.trim()) {
        campo.classList.add("is-invalid");
        campo.classList.remove("is-valid");
        valido = false;
      } else {
        campo.classList.remove("is-invalid");
        campo.classList.add("is-valid");
      }
    });

    if (!pcElegida && !seleccionados.length) {
      valido = false;
      alerta.className = "alert alert-danger";
      alerta.textContent = "Por favor, elige una PC armada para cotizar o marca al menos un servicio técnico.";
      alerta.classList.remove("d-none");
      return;
    }

    if (!valido) {
      alerta.className = "alert alert-danger";
      alerta.textContent = "Revisa los campos marcados en rojo antes de continuar.";
      alerta.classList.remove("d-none");
      return;
    }

    // Generamos Ticket y enlace de WhatsApp
    const codigo = `#CLPQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalUSD =
      (pcElegida ? pcElegida.precioUSD : 0) +
      seleccionados.reduce((acc, s) => acc + s.precioUSD, 0);

    const resumenItems = [
      pcElegida ? `PC Armada: ${pcElegida.titulo}` : null,
      seleccionados.length ? `Servicios: ${seleccionados.map((s) => s.nombre).join(", ")}` : null
    ]
      .filter(Boolean)
      .join(" | ");

    document.getElementById("ticketCodigo").textContent = codigo;
    document.getElementById("ticketResumen").innerHTML = `
      <p class="mb-1"><strong class="text-white">Cliente:</strong> ${nombre.value.trim()}</p>
      <p class="mb-1"><strong class="text-white">Modalidad:</strong> ${equipo.value}</p>
      ${pcElegida ? `<p class="mb-1"><strong class="text-white">Equipo elegido:</strong> <span class="text-mint">${pcElegida.titulo}</span></p>` : ""}
      ${seleccionados.length ? `<p class="mb-1"><strong class="text-white">Servicios:</strong> ${seleccionados.map((s) => s.nombre).join(", ")}</p>` : ""}
      <p class="mb-1"><strong class="text-white">Total estimado:</strong> <span class="text-mint fw-bold">${formatearPrecio(totalUSD)}</span></p>
      ${detalle ? `<p class="mb-0"><strong class="text-white">Notas:</strong> ${detalle}</p>` : ""}
    `;

    const mensajeWA = encodeURIComponent(
      `Hola CLPQ Tech, generé el ticket ${codigo}.\nCliente: ${nombre.value.trim()}\nModalidad: ${equipo.value}\n${resumenItems}\nEstimado: ${formatearPrecio(totalUSD)}${detalle ? `\nNotas: ${detalle}` : ""}`
    );
    document.getElementById("btnEnviarWhatsapp").href = `https://wa.me/59165178987?text=${mensajeWA}`;

    const modal = new bootstrap.Modal(document.getElementById("modalTicket"));
    modal.show();
  });
}