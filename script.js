"use strict";

document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. ESTADO COMPARTIDO DE CICLO URBANO
     ========================================================= */
  const state = {
    activeView: "recojo",
    activeVehicleId: "TR-01",
    selectedStopId: "P1",

    vehicles: [
      {
        id: "TR-01",
        type: "Triciclo eléctrico",
        capacityKg: 180,
        battery: 84,
        driver: "Mateo Quispe",
        status: "En ruta", // En ruta | Disponible | Averiado
        zone: "Sector Norte",
        issue: ""
      },
      {
        id: "FG-02",
        type: "Furgoneta ligera",
        capacityKg: 550,
        battery: 91,
        driver: "Sofía Herrera",
        status: "En ruta",
        zone: "Sector Centro",
        issue: ""
      },
      {
        id: "TR-03",
        type: "Triciclo eléctrico",
        capacityKg: 180,
        battery: 97,
        driver: "Sin asignar (Respaldo)",
        status: "Disponible",
        zone: "Base Centro de Acopio",
        issue: ""
      },
      {
        id: "FG-04",
        type: "Furgoneta ligera",
        capacityKg: 550,
        battery: 95,
        driver: "Sin asignar (Respaldo)",
        status: "Disponible",
        zone: "Base Centro de Acopio",
        issue: ""
      }
    ],

    equipment: [
      { id: "eq1", name: "Guantes anticorte nivel 5 (manipulación de vidrio/metal)", qty: "2 pares", checked: true },
      { id: "eq2", name: "Chaleco reflectante verde/rojo de alta visibilidad", qty: "1 unidad", checked: true },
      { id: "eq3", name: "Contenedores rígidos codificados por color", qty: "4 cajas", checked: true },
      { id: "eq4", name: "Báscula portátil digital y pinzas de agarre", qty: "1 kit", checked: false },
      { id: "eq5", name: "Botiquín básico y mascarilla antipolvo", qty: "1 kit", checked: false }
    ],

    mapCenter: { id: "CA", name: "Centro de Acopio Central", x: 92, y: 312 },

    routeStops: [
      {
        id: "P1",
        requestId: "SOL-201",
        label: "Punto 1 · Av. Los Cipreses 240",
        resident: "Familia Morales",
        material: "Plástico PET y envases",
        estKg: 14,
        x: 178,
        y: 122,
        status: "Pendiente", // Pendiente | Completado
        instructions: "Avanza al norte por Jr. Robles 2 cuadras y gira a la derecha en Av. Los Cipreses. Estaciona en zona verde."
      },
      {
        id: "P2",
        requestId: "SOL-202",
        label: "Punto 2 · Condominio Alameda 108",
        resident: "Elena Vargas",
        material: "Cartón y papel limpio",
        estKg: 22,
        x: 386,
        y: 122,
        status: "Pendiente",
        instructions: "Continúa recto por Av. Los Cipreses hasta el cruce con el pasaje peatonal. Ingreso habilitado por portería lateral."
      },
      {
        id: "P3",
        requestId: "SOL-203",
        label: "Punto 3 · Av. Parque Verde 510",
        resident: "Luis Mendoza",
        material: "Vidrio clasificado",
        estKg: 18,
        x: 520,
        y: 252,
        status: "Pendiente",
        instructions: "Desciende por la vía principal hacia Av. Parque Verde. Usa guantes anticorte y caja rígida para botellas."
      }
    ],

    vehicleCoords: { x: 132, y: 252 },

    incidents: [
      {
        id: "INC-101",
        type: "Calle bloqueada o tráfico",
        detail: "Mantenimiento de calzada en el tramo oeste de Jr. Robles.",
        solution: "Desvío sugerido: tomar pasaje paralelo por Av. Parque Verde (+3 min). Notificado a base.",
        time: "08:20",
        resolved: false
      }
    ],

    residentRequests: [
      {
        id: "SOL-201",
        address: "Av. Los Cipreses 240",
        material: "Plástico PET y envases",
        weight: 14,
        vehicleId: "TR-01",
        stage: 1, // 0: Programada, 1: En camino, 2: Recolectada, 3: En centro de acopio
        cancelled: false,
        createdAt: "Hoy, 07:45"
      },
      {
        id: "SOL-202",
        address: "Condominio Alameda 108",
        material: "Cartón y papel limpio",
        weight: 22,
        vehicleId: "TR-01",
        stage: 0,
        cancelled: false,
        createdAt: "Hoy, 08:05"
      },
      {
        id: "SOL-203",
        address: "Av. Parque Verde 510",
        material: "Vidrio clasificado",
        weight: 18,
        vehicleId: "FG-02",
        stage: 2,
        cancelled: false,
        createdAt: "Ayer, 17:30"
      },
      {
        id: "SOL-204",
        address: "Calle Los Sauces 88",
        material: "Aparatos electrónicos (RAEE)",
        weight: 9,
        vehicleId: "FG-02",
        stage: 3,
        cancelled: false,
        createdAt: "Ayer, 15:10"
      }
    ],

    materials: [
      { id: "LOT-401", date: "11/12/2026 08:15", category: "Plástico PET", weight: 64.5, vehicleId: "TR-01", quality: "Limpio / Apto" },
      { id: "LOT-402", date: "11/12/2026 08:30", category: "Cartón y Papel", weight: 112.0, vehicleId: "FG-02", quality: "Limpio / Apto" },
      { id: "LOT-403", date: "11/12/2026 08:42", category: "Vidrio", weight: 48.0, vehicleId: "TR-01", quality: "Limpio / Apto" },
      { id: "LOT-404", date: "11/12/2026 08:50", category: "Electrónicos (RAEE)", weight: 19.5, vehicleId: "FG-02", quality: "Requiere separación" }
    ],

    reportCode: ""
  };

  /* =========================================================
     2. UTILIDADES GENERALES, TOAST Y MODAL ACCESIBLE
     ========================================================= */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function currentTimeStr() {
    const now = new Date();
    return now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  }

  function currentDateTimeStr() {
    const now = new Date();
    const d = now.toLocaleDateString("es-PE");
    const t = now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    return `${d} ${t}`;
  }

  function showToast(text) {
    const region = document.getElementById("toast-region");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    region.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  // Modal reutilizable
  const modal = document.getElementById("confirm-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalContent = document.getElementById("modal-content");
  const modalActions = document.getElementById("modal-actions");
  const modalCloseBtn = document.getElementById("modal-close");
  let previousFocus = null;

  function openModal({ title, bodyHtml, confirmText, confirmClass = "btn-danger", onConfirm }) {
    previousFocus = document.activeElement;
    modalTitle.textContent = title;
    modalContent.innerHTML = bodyHtml;
    modalActions.innerHTML = `
      <button type="button" id="modal-cancel-btn" class="btn btn-ghost">Cancelar</button>
      <button type="button" id="modal-confirm-btn" class="btn ${confirmClass}">${escapeHtml(confirmText)}</button>
    `;
    modal.hidden = false;

    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);
    document.getElementById("modal-confirm-btn").addEventListener("click", () => {
      onConfirm();
      closeModal();
    });
    document.getElementById("modal-confirm-btn").focus();
  }

  function closeModal() {
    modal.hidden = true;
    modalContent.innerHTML = "";
    modalActions.innerHTML = "";
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* =========================================================
     3. NAVEGACIÓN ENTRE LAS 3 INTERFACES Y CABECERA
     ========================================================= */
  const navTabs = document.querySelectorAll(".nav-tab");
  const viewPanels = {
    recojo: document.getElementById("panel-recojo"),
    residentes: document.getElementById("panel-residentes"),
    admin: document.getElementById("panel-admin")
  };

  function switchView(viewName) {
    state.activeView = viewName;
    navTabs.forEach((tab) => {
      const isSelected = tab.dataset.view === viewName;
      tab.classList.toggle("active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });
    Object.entries(viewPanels).forEach(([key, panel]) => {
      panel.hidden = key !== viewName;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  function renderHeaderStatus() {
    const activeCount = state.vehicles.filter((v) => v.status !== "Averiado").length;
    const brokenCount = state.vehicles.filter((v) => v.status === "Averiado").length;

    document.getElementById("global-fleet-pill").textContent =
      `Flota operativa: ${activeCount}/${state.vehicles.length}`;

    const alertPill = document.getElementById("global-alert-pill");
    alertPill.hidden = brokenCount === 0;
    alertPill.textContent = `${brokenCount} ${brokenCount === 1 ? "vehículo averiado" : "vehículos averiados"}`;
  }

  /* =========================================================
     4. INTERFAZ 1: PERSONAL DE RECOJO
     ========================================================= */
  function getActiveVehicle() {
    return state.vehicles.find((v) => v.id === state.activeVehicleId) || state.vehicles[0];
  }

  function renderRecojoHeaderAndVehicle() {
    const unit = getActiveVehicle();
    document.getElementById("recojo-unit-name").textContent = `${unit.id} · ${unit.type}`;
    const statusEl = document.getElementById("recojo-unit-status");
    statusEl.textContent = `${unit.status} · Batería ${unit.battery}%`;
    statusEl.className = unit.status === "Averiado" ? "tag tag-red" : "tag";

    document.getElementById("driver-vehicle-details").innerHTML = `
      <strong>${escapeHtml(unit.id)} — ${escapeHtml(unit.type)}</strong>
      <p class="muted" style="margin-top:0.25rem;">
        Operador: ${escapeHtml(unit.driver)} · Capacidad: ${unit.capacityKg} kg · Batería: ${unit.battery}%
      </p>
      ${
        unit.status === "Averiado"
          ? `<p style="margin:0.4rem 0 0; color:var(--red-hover); font-weight:700;">Avería reportada: ${escapeHtml(unit.issue)}</p>`
          : ""
      }
    `;

    // Vehículos de respaldo disponibles
    const select = document.getElementById("driver-backup-select");
    const backups = state.vehicles.filter((v) => v.status === "Disponible");
    if (backups.length === 0) {
      select.innerHTML = `<option value="">Sin unidades de respaldo disponibles</option>`;
    } else {
      select.innerHTML = backups
        .map(
          (v) =>
            `<option value="${escapeHtml(v.id)}">${escapeHtml(v.id)} · ${escapeHtml(v.type)} (${v.capacityKg} kg · Bat. ${v.battery}%)</option>`
        )
        .join("");
    }
  }

  function renderEquipment() {
    const checkedCount = state.equipment.filter((e) => e.checked).length;
    document.getElementById("equipment-progress").textContent =
      `${checkedCount}/${state.equipment.length} verificado`;

    document.getElementById("equipment-list").innerHTML = state.equipment
      .map(
        (item) => `
          <li class="checklist-item">
            <label>
              <input type="checkbox" data-eq-id="${item.id}" ${item.checked ? "checked" : ""}>
              <span>${escapeHtml(item.name)}</span>
            </label>
            <span class="tag">${escapeHtml(item.qty)}</span>
          </li>
        `
      )
      .join("");
  }

  function renderMapAndDirections() {
    const routeLayer = document.getElementById("map-route-layer");
    const pointsLayer = document.getElementById("map-points-layer");
    const vehicleLayer = document.getElementById("map-vehicle-layer");

    const unit = getActiveVehicle();
    const targetStop =
      state.routeStops.find((s) => s.id === state.selectedStopId) ||
      state.routeStops.find((s) => s.status === "Pendiente") ||
      state.mapCenter;

    const targetX = targetStop.x;
    const targetY = targetStop.y;

    // Línea de dirección desde ubicación actual hacia el destino seleccionado
    routeLayer.innerHTML = `
      <line
        x1="${state.vehicleCoords.x}" y1="${state.vehicleCoords.y}"
        x2="${targetX}" y2="${targetY}"
        stroke="#15803D" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"
      />
    `;

    // Centro de acopio + puntos de recojo
    const centerSvg = `
      <g class="map-point-group" data-map-stop="CA" tabindex="0" role="button" aria-label="Centro de Acopio Central">
        <rect x="${state.mapCenter.x - 14}" y="${state.mapCenter.y - 14}" width="28" height="28" rx="6" fill="#14532D" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="${state.mapCenter.x}" y="${state.mapCenter.y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">CA</text>
        <text x="${state.mapCenter.x}" y="${state.mapCenter.y + 28}" text-anchor="middle" font-size="11" font-weight="700" fill="#14532D">Centro Acopio</text>
      </g>
    `;

    const stopsSvg = state.routeStops
      .map((stop, idx) => {
        const isSelected = state.selectedStopId === stop.id;
        const fill = stop.status === "Completado" ? "#94A3B8" : "#15803D";
        const stroke = isSelected ? "#C81E1E" : "#FFFFFF";
        return `
          <g class="map-point-group" data-map-stop="${stop.id}" tabindex="0" role="button" aria-label="${escapeHtml(stop.label)}">
            <circle cx="${stop.x}" cy="${stop.y}" r="${isSelected ? 15 : 12}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>
            <text x="${stop.x}" y="${stop.y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">${idx + 1}</text>
            <text x="${stop.x}" y="${stop.y - 18}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#102A1A">${escapeHtml(stop.id)} (${stop.estKg}kg)</text>
          </g>
        `;
      })
      .join("");

    pointsLayer.innerHTML = centerSvg + stopsSvg;

    // Marcador del vehículo actual
    vehicleLayer.innerHTML = `
      <g aria-label="Ubicación actual del vehículo ${escapeHtml(unit.id)}">
        <circle cx="${state.vehicleCoords.x}" cy="${state.vehicleCoords.y}" r="17" fill="rgba(200, 30, 30, 0.22)"/>
        <circle cx="${state.vehicleCoords.x}" cy="${state.vehicleCoords.y}" r="10" fill="#C81E1E" stroke="#FFFFFF" stroke-width="2.5"/>
        <text x="${state.vehicleCoords.x}" y="${state.vehicleCoords.y + 26}" text-anchor="middle" font-size="11" font-weight="800" fill="#991B1B">${escapeHtml(unit.id)}</text>
      </g>
    `;

    // Caja de indicaciones de a dónde ir
    const dirBox = document.getElementById("map-direction-box");
    if (state.selectedStopId === "CA") {
      dirBox.innerHTML = `
        <strong>Destino: ${escapeHtml(state.mapCenter.name)}</strong>
        <p class="muted" style="margin-top:0.3rem;">
          Dirígete hacia el suroeste por Av. Parque Verde hasta la rampa de descarga y pesaje del Centro de Acopio.
        </p>
        <span class="tag" style="margin-top:0.5rem;">Listo para descarga de lotes</span>
      `;
    } else {
      const stop = state.routeStops.find((s) => s.id === state.selectedStopId) || state.routeStops[0];
      dirBox.innerHTML = `
        <strong>${escapeHtml(stop.label)}</strong>
        <p class="muted" style="margin-top:0.25rem;">
          Residente: ${escapeHtml(stop.resident)} · ${escapeHtml(stop.material)} (${stop.estKg} kg aprox.)
        </p>
        <p style="margin:0.5rem 0; font-size:0.86rem;"><strong>Cómo llegar:</strong> ${escapeHtml(stop.instructions)}</p>
        <div class="btn-group">
          <span class="tag ${stop.status === "Completado" ? "" : "tag-red"}">${escapeHtml(stop.status)}</span>
          ${
            stop.status === "Pendiente"
              ? `<button type="button" class="btn btn-primary btn-sm" data-complete-stop="${stop.id}">Marcar punto recolectado</button>`
              : ""
          }
        </div>
      `;
    }

    // Lista rápida de paradas
    document.getElementById("map-stops-list").innerHTML = state.routeStops
      .map(
        (stop) => `
          <button type="button" class="stop-chip ${state.selectedStopId === stop.id ? "selected" : ""}" data-select-stop="${stop.id}">
            <span>${escapeHtml(stop.label)}</span>
            <span class="tag ${stop.status === "Completado" ? "" : "tag-red"}">${escapeHtml(stop.status)}</span>
          </button>
        `
      )
      .join("");
  }

  function renderIncidents() {
    const openCount = state.incidents.filter((i) => !i.resolved).length;
    document.getElementById("incidents-open-badge").textContent =
      `${openCount} ${openCount === 1 ? "activa" : "activas"}`;

    const listEl = document.getElementById("incidents-list");
    if (state.incidents.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No hay incidencias registradas en esta jornada.</div>`;
      return;
    }

    listEl.innerHTML = state.incidents
      .map(
        (inc) => `
          <article class="incident-card ${inc.resolved ? "resolved" : ""}">
            <div>
              <div class="btn-group" style="margin-bottom:0.3rem;">
                <span class="tag ${inc.resolved ? "" : "tag-red"}">${inc.resolved ? "Solventada" : "Activa"}</span>
                <strong>${escapeHtml(inc.type)}</strong>
                <span class="muted" style="margin:0;">(${escapeHtml(inc.time)})</span>
              </div>
              <p style="margin:0 0 0.35rem; font-size:0.9rem;">${escapeHtml(inc.detail)}</p>
              <p class="muted" style="margin:0;"><strong>Guía de solución:</strong> ${escapeHtml(inc.solution)}</p>
            </div>
            <button type="button" class="btn ${inc.resolved ? "btn-ghost" : "btn-primary"} btn-sm" data-toggle-inc="${inc.id}">
              ${inc.resolved ? "Reabrir" : "Marcar solventada"}
            </button>
          </article>
        `
      )
      .join("");
  }

  function getSuggestedSolution(type) {
    const map = {
      "Calle bloqueada o tráfico": "Activa ruta alterna por Av. Parque Verde y notifica demora estimada de 5 min.",
      "Material mal segregado o peligroso": "Usa guantes anticorte, separa en contenedor aislado y registra observación para el residente.",
      "Residente ausente en punto": "Registra evidencia de visita, deja aviso digital y continúa al siguiente punto.",
      "Exceso de volumen de carga": "Solicita apoyo de furgoneta ligera (FG-04) desde el módulo de cambio de vehículo."
    };
    return map[type] || "Coordina con la base del Centro de Acopio para reasignar la ruta.";
  }

  function completeRouteStop(stopId) {
    const stop = state.routeStops.find((s) => s.id === stopId);
    if (!stop || stop.status === "Completado") return;

    stop.status = "Completado";
    state.vehicleCoords = { x: stop.x, y: stop.y };

    // Sincronizar progreso con el módulo de Residentes
    const linkedReq = state.residentRequests.find((r) => r.id === stop.requestId);
    if (linkedReq && !linkedReq.cancelled) {
      linkedReq.stage = 2; // Recolectada
    }

    // Seleccionar siguiente punto pendiente o Centro de Acopio
    const nextPending = state.routeStops.find((s) => s.status === "Pendiente");
    state.selectedStopId = nextPending ? nextPending.id : "CA";

    showToast(`Recojo completado en ${stop.label}. Progreso del residente actualizado.`);
    renderAll();
  }

  /* =========================================================
     5. INTERFAZ 2: RESIDENTES
     ========================================================= */
  function renderResidentRequests() {
    const filter = document.getElementById("res-status-filter").value;
    const stages = ["Programada", "En camino", "Recolectada", "En centro de acopio"];

    const activeCount = state.residentRequests.filter((r) => !r.cancelled && r.stage < 3).length;
    document.getElementById("res-active-count").textContent = String(activeCount);

    const filtered = state.residentRequests.filter((r) => {
      if (filter === "Activas") return !r.cancelled && r.stage < 3;
      if (filter === "Completadas") return !r.cancelled && r.stage === 3;
      if (filter === "Anuladas") return r.cancelled;
      return true;
    });

    const container = document.getElementById("resident-requests-list");
    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No hay solicitudes en esta categoría.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((req) => {
        const progressPct = req.cancelled ? 100 : Math.round(((req.stage + 1) / stages.length) * 100);
        const canCancel = !req.cancelled && req.stage < 2;
        const canAdvance = !req.cancelled && req.stage < 3;

        return `
          <article class="request-card ${req.cancelled ? "cancelled" : ""}">
            <div class="req-top">
              <div>
                <h3>${escapeHtml(req.id)} · ${escapeHtml(req.material)} (${req.weight} kg)</h3>
                <p class="muted">${escapeHtml(req.address)} · Unidad asignada: ${escapeHtml(req.vehicleId)} · ${escapeHtml(req.createdAt)}</p>
              </div>
              <span class="tag ${req.cancelled ? "tag-red" : ""}">
                ${req.cancelled ? "Solicitud anulada" : `Etapa ${req.stage + 1}/4: ${stages[req.stage]}`}
              </span>
            </div>

            <div class="progress-bar-track" role="progressbar" aria-valuenow="${req.cancelled ? 0 : progressPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progreso de solicitud ${escapeHtml(req.id)}">
              <div class="progress-bar-fill ${req.cancelled ? "fill-red" : ""}" style="width:${req.cancelled ? 100 : progressPct}%"></div>
            </div>

            ${
              req.cancelled
                ? `<p style="margin:0; font-size:0.86rem; color:var(--red-hover); font-weight:700;">Esta solicitud fue anulada por el residente y retirada de la ruta activa.</p>`
                : `
                  <div class="stepper">
                    ${stages
                      .map((label, idx) => {
                        const cls = idx < req.stage ? "done" : idx === req.stage ? "current" : "";
                        return `<div class="step-box ${cls}">${idx + 1}. ${label}</div>`;
                      })
                      .join("")}
                  </div>
                `
            }

            <div class="btn-group">
              ${
                canAdvance
                  ? `<button type="button" class="btn btn-outline btn-sm" data-res-advance="${req.id}">Simular avance de etapa</button>`
                  : ""
              }
              ${
                canCancel
                  ? `<button type="button" class="btn btn-danger btn-sm" data-res-cancel="${req.id}">Anular solicitud</button>`
                  : !req.cancelled
                  ? `<span class="muted" style="margin:0;">Ya recolectada: no requiere anulación.</span>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* =========================================================
     6. INTERFAZ 3: ADMINISTRADORES DE CENTRO DE ACOPIO
     ========================================================= */
  function generateVerificationCode() {
    const totalKg = state.materials.reduce((acc, m) => acc + Number(m.weight), 0);
    const seed = Math.round(totalKg * 17 + state.materials.length * 91 + state.vehicles.length * 13);
    return `CU-${new Date().getFullYear()}-${String(seed).padStart(5, "0")}`;
  }

  function renderAdminKPIs() {
    const totalKg = state.materials.reduce((sum, m) => sum + Number(m.weight), 0);
    const cleanLots = state.materials.filter((m) => m.quality === "Limpio / Apto").length;
    const qualityPct = state.materials.length ? Math.round((cleanLots / state.materials.length) * 100) : 100;
    const brokenVehicles = state.vehicles.filter((v) => v.status === "Averiado").length;
    const openIncidents = state.incidents.filter((i) => !i.resolved).length;

    document.getElementById("admin-kpis").innerHTML = `
      <article class="kpi-card">
        <span class="kpi-label">Material total acopiado</span>
        <strong class="kpi-value">${totalKg.toFixed(1)} kg</strong>
      </article>
      <article class="kpi-card">
        <span class="kpi-label">Lotes limpios / aptos</span>
        <strong class="kpi-value">${qualityPct}%</strong>
      </article>
      <article class="kpi-card ${brokenVehicles > 0 ? "kpi-alert" : ""}">
        <span class="kpi-label">Vehículos con avería</span>
        <strong class="kpi-value">${brokenVehicles}</strong>
      </article>
      <article class="kpi-card ${openIncidents > 0 ? "kpi-alert" : ""}">
        <span class="kpi-label">Incidencias abiertas</span>
        <strong class="kpi-value">${openIncidents}</strong>
      </article>
    `;
  }

  function renderAdminFleet() {
    const backups = state.vehicles.filter((v) => v.status === "Disponible");

    document.getElementById("admin-fleet-grid").innerHTML = state.vehicles
      .map((v) => {
        const isBroken = v.status === "Averiado";
        return `
          <article class="fleet-card ${isBroken ? "broken" : ""}">
            <div class="req-top">
              <div>
                <h3 style="margin:0; font-size:1rem;">${escapeHtml(v.id)} · ${escapeHtml(v.type)}</h3>
                <p class="muted" style="margin:0.15rem 0 0;">${escapeHtml(v.driver)}</p>
              </div>
              <span class="tag ${isBroken ? "tag-red" : ""}">${escapeHtml(v.status)}</span>
            </div>
            <p class="muted" style="margin:0;">
              Zona: ${escapeHtml(v.zone)} · Capacidad: ${v.capacityKg} kg · Batería: ${v.battery}%
            </p>
            ${isBroken ? `<p style="margin:0; font-size:0.84rem; color:var(--red-hover); font-weight:700;">Falla: ${escapeHtml(v.issue)}</p>` : ""}
            <div class="btn-group">
              ${
                isBroken
                  ? `
                    <button type="button" class="btn btn-danger btn-sm" data-admin-reassign="${v.id}" ${backups.length === 0 ? "disabled" : ""}>
                      Reasignar respaldo
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" data-admin-repair="${v.id}">
                      Marcar reparado
                    </button>
                  `
                  : v.status === "En ruta"
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-admin-flag-broken="${v.id}">Simular avería</button>`
                  : `<span class="muted" style="margin:0;">Listo en base para relevo</span>`
              }
            </div>
          </article>
        `;
      })
      .join("");

    // Poblar selector de unidades en el formulario de registro de materiales
    const matVehicleSelect = document.getElementById("mat-vehicle");
    matVehicleSelect.innerHTML = state.vehicles
      .map((v) => `<option value="${escapeHtml(v.id)}">${escapeHtml(v.id)} (${escapeHtml(v.type)})</option>`)
      .join("");
  }

  function renderAdminMaterials() {
    const filter = document.getElementById("admin-mat-filter").value;
    const list = state.materials.filter((m) => filter === "Todos" || m.category === filter);

    document.getElementById("admin-mat-count").textContent =
      `${list.length} ${list.length === 1 ? "lote registrado" : "lotes registrados"}`;

    const tbody = document.getElementById("admin-materials-tbody");
    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No hay lotes para la categoría seleccionada.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (m) => `
          <tr>
            <td><strong>${escapeHtml(m.id)}</strong></td>
            <td>${escapeHtml(m.date)}</td>
            <td>${escapeHtml(m.category)}</td>
            <td>${Number(m.weight).toFixed(1)}</td>
            <td>${escapeHtml(m.vehicleId)}</td>
            <td><span class="tag ${m.quality.includes("Contaminado") ? "tag-red" : ""}">${escapeHtml(m.quality)}</span></td>
            <td class="no-print">
              <button type="button" class="btn btn-ghost btn-sm" data-delete-lot="${m.id}">Eliminar</button>
            </td>
          </tr>
        `
      )
      .join("");
  }

  function renderAdminReport() {
    state.reportCode = generateVerificationCode();
    document.getElementById("report-meta").textContent =
      `Emitido: ${currentDateTimeStr()} · Código de integridad: ${state.reportCode} · Fuente: Registro verificado en báscula local.`;

    // Agrupar por categoría
    const totalsByCat = {};
    let totalWeight = 0;
    state.materials.forEach((m) => {
      const w = Number(m.weight);
      totalWeight += w;
      totalsByCat[m.category] = (totalsByCat[m.category] || 0) + w;
    });

    const catRows = Object.entries(totalsByCat)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, kg]) => {
        const pct = totalWeight ? Math.round((kg / totalWeight) * 100) : 0;
        return `<li><span>${escapeHtml(cat)}</span><strong>${kg.toFixed(1)} kg (${pct}%)</strong></li>`;
      })
      .join("");

    const completedReq = state.residentRequests.filter((r) => !r.cancelled && r.stage >= 2).length;
    const cancelledReq = state.residentRequests.filter((r) => r.cancelled).length;
    const operationalUnits = state.vehicles.filter((v) => v.status !== "Averiado").length;

    document.getElementById("report-summary-body").innerHTML = `
      <div class="report-block">
        <h3>Desglose de materiales acopiados</h3>
        <ul class="report-list">
          ${catRows || "<li><span>Sin registros</span><strong>0 kg</strong></li>"}
          <li style="border-bottom:none; padding-top:0.4rem;">
            <strong>TOTAL VERIFICADO</strong>
            <strong style="color:var(--green-dark);">${totalWeight.toFixed(1)} kg</strong>
          </li>
        </ul>
      </div>

      <div class="report-block">
        <h3>Indicadores de operación y trazabilidad</h3>
        <ul class="report-list">
          <li><span>Lotes registrados en sistema</span><strong>${state.materials.length}</strong></li>
          <li><span>Flota operativa disponible</span><strong>${operationalUnits} / ${state.vehicles.length}</strong></li>
          <li><span>Solicitudes recolectadas / completadas</span><strong>${completedReq}</strong></li>
          <li><span>Solicitudes anuladas por residentes</span><strong>${cancelledReq}</strong></li>
          <li><span>Incidencias solventadas</span><strong>${state.incidents.filter((i) => i.resolved).length} / ${state.incidents.length}</strong></li>
        </ul>
      </div>
    `;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* =========================================================
     7. ACCIONES COMPARTIDAS DE REASIGNACIÓN DE VEHÍCULOS
     ========================================================= */
  function swapVehicle(brokenId, backupId, reason) {
    const broken = state.vehicles.find((v) => v.id === brokenId);
    const backup = state.vehicles.find((v) => v.id === backupId);
    if (!broken || !backup || backup.status !== "Disponible") {
      showToast("No hay un vehículo de respaldo válido disponible.");
      return;
    }

    const driverName = broken.driver;
    const routeZone = broken.zone;

    broken.status = "Averiado";
    broken.issue = reason || "Avería mecánica reportada en ruta";
    broken.driver = "En taller / Revisión";

    backup.status = "En ruta";
    backup.driver = driverName.includes("Sin asignar") ? "Operador de relevo" : driverName;
    backup.zone = routeZone;
    backup.issue = "";

    if (state.activeVehicleId === broken.id) {
      state.activeVehicleId = backup.id;
    }

    // Actualizar solicitudes activas que tenían la unidad averiada
    state.residentRequests.forEach((req) => {
      if (!req.cancelled && req.stage < 2 && req.vehicleId === broken.id) {
        req.vehicleId = backup.id;
      }
    });

    showToast(`Unidad ${broken.id} marcada como averiada. Reasignado ${backup.id} a la ruta.`);
    renderAll();
  }

  /* =========================================================
     8. EVENTOS DE LAS TRES INTERFACES
     ========================================================= */

  // --- Eventos Interfaz 1 (Personal de recojo) ---
  document.getElementById("equipment-list").addEventListener("change", (e) => {
    const chk = e.target.closest("[data-eq-id]");
    if (!chk) return;
    const item = state.equipment.find((eq) => eq.id === chk.dataset.eqId);
    if (item) {
      item.checked = chk.checked;
      renderEquipment();
    }
  });

  document.getElementById("panel-recojo").addEventListener("click", (e) => {
    const mapPoint = e.target.closest("[data-map-stop]");
    if (mapPoint) {
      state.selectedStopId = mapPoint.dataset.mapStop;
      renderMapAndDirections();
      return;
    }

    const selectStopBtn = e.target.closest("[data-select-stop]");
    if (selectStopBtn) {
      state.selectedStopId = selectStopBtn.dataset.selectStop;
      renderMapAndDirections();
      return;
    }

    const completeBtn = e.target.closest("[data-complete-stop]");
    if (completeBtn) {
      completeRouteStop(completeBtn.dataset.completeStop);
      return;
    }

    const toggleIncBtn = e.target.closest("[data-toggle-inc]");
    if (toggleIncBtn) {
      const inc = state.incidents.find((i) => i.id === toggleIncBtn.dataset.toggleInc);
      if (inc) {
        inc.resolved = !inc.resolved;
        showToast(inc.resolved ? "Incidencia marcada como solventada." : "Incidencia reabierta.");
        renderAll();
      }
    }
  });

  document.getElementById("btn-advance-route").addEventListener("click", () => {
    const next = state.routeStops.find((s) => s.status === "Pendiente");
    if (!next) {
      state.vehicleCoords = { x: state.mapCenter.x, y: state.mapCenter.y };
      state.selectedStopId = "CA";
      showToast("Todos los puntos fueron completados. Vehículo llegó al Centro de Acopio.");
      renderMapAndDirections();
      return;
    }
    completeRouteStop(next.id);
  });

  document.getElementById("btn-return-center").addEventListener("click", () => {
    state.selectedStopId = "CA";
    state.vehicleCoords = { x: state.mapCenter.x, y: state.mapCenter.y };
    showToast("Ruta dirigida al Centro de Acopio Central para descarga.");
    renderMapAndDirections();
  });

  document.getElementById("driver-swap-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const backupId = document.getElementById("driver-backup-select").value;
    const reason = document.getElementById("driver-breakdown-reason").value;
    if (!backupId) {
      showToast("No hay unidades de respaldo disponibles en este momento.");
      return;
    }
    swapVehicle(state.activeVehicleId, backupId, reason);
  });

  document.getElementById("incident-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("inc-type").value;
    const detailInput = document.getElementById("inc-detail");
    const detail = detailInput.value.trim();
    if (!detail) return;

    state.incidents.unshift({
      id: `INC-${Math.floor(200 + Math.random() * 700)}`,
      type,
      detail,
      solution: getSuggestedSolution(type),
      time: currentTimeStr(),
      resolved: false
    });
    detailInput.value = "";
    showToast("Incidencia registrada con recomendación de solución.");
    renderAll();
  });

  // --- Eventos Interfaz 2 (Residentes) ---
  document.getElementById("resident-request-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const addrEl = document.getElementById("res-address");
    const matEl = document.getElementById("res-material");
    const weightEl = document.getElementById("res-weight");

    const address = addrEl.value.trim();
    const weight = Number(weightEl.value);
    if (!address || weight <= 0) return;

    const newId = `SOL-${205 + state.residentRequests.length}`;
    state.residentRequests.unshift({
      id: newId,
      address,
      material: matEl.value,
      weight,
      vehicleId: state.activeVehicleId,
      stage: 0,
      cancelled: false,
      createdAt: `Hoy, ${currentTimeStr()}`
    });

    addrEl.value = "";
    weightEl.value = "8";
    showToast(`Solicitud ${newId} programada correctamente.`);
    renderAll();
  });

  document.getElementById("res-status-filter").addEventListener("change", renderResidentRequests);

  document.getElementById("resident-requests-list").addEventListener("click", (e) => {
    const advBtn = e.target.closest("[data-res-advance]");
    if (advBtn) {
      const req = state.residentRequests.find((r) => r.id === advBtn.dataset.resAdvance);
      if (req && !req.cancelled && req.stage < 3) {
        req.stage += 1;
        showToast(`Solicitud ${req.id} actualizada a nueva etapa.`);
        renderAll();
      }
      return;
    }

    const cancelBtn = e.target.closest("[data-res-cancel]");
    if (cancelBtn) {
      const req = state.residentRequests.find((r) => r.id === cancelBtn.dataset.resCancel);
      if (!req) return;

      openModal({
        title: `Anular solicitud ${req.id}`,
        bodyHtml: `
          <p style="margin-top:0;">¿Confirmas que deseas anular el recojo programado en <strong>${escapeHtml(req.address)}</strong> (${escapeHtml(req.material)})?</p>
          <p class="muted" style="margin-bottom:0;">Esta acción liberará la parada de la ruta asignada y no se puede deshacer.</p>
        `,
        confirmText: "Sí, anular solicitud",
        confirmClass: "btn-danger",
        onConfirm: () => {
          req.cancelled = true;
          showToast(`Solicitud ${req.id} anulada correctamente.`);
          renderAll();
        }
      });
    }
  });

  // --- Eventos Interfaz 3 (Administradores de centro de acopio) ---
  document.getElementById("material-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const category = document.getElementById("mat-category").value;
    const weightEl = document.getElementById("mat-weight");
    const vehicleId = document.getElementById("mat-vehicle").value;
    const quality = document.getElementById("mat-quality").value;

    const weight = Number(weightEl.value);
    if (!weight || weight <= 0) return;

    const lotId = `LOT-${405 + state.materials.length}`;
    state.materials.unshift({
      id: lotId,
      date: currentDateTimeStr(),
      category,
      weight,
      vehicleId,
      quality
    });

    weightEl.value = "";
    showToast(`Lote ${lotId} (${weight.toFixed(1)} kg de ${category}) registrado.`);
    renderAll();
  });

  document.getElementById("admin-mat-filter").addEventListener("change", renderAdminMaterials);

  document.getElementById("panel-admin").addEventListener("click", (e) => {
    const deleteBtn = e.target.closest("[data-delete-lot]");
    if (deleteBtn) {
      const lotId = deleteBtn.dataset.deleteLot;
      openModal({
        title: `Eliminar lote ${lotId}`,
        bodyHtml: `<p style="margin:0;">¿Deseas retirar el registro <strong>${escapeHtml(lotId)}</strong> de la tabla del centro de acopio?</p>`,
        confirmText: "Eliminar registro",
        confirmClass: "btn-danger",
        onConfirm: () => {
          state.materials = state.materials.filter((m) => m.id !== lotId);
          showToast(`Registro ${lotId} eliminado.`);
          renderAll();
        }
      });
      return;
    }

    const flagBtn = e.target.closest("[data-admin-flag-broken]");
    if (flagBtn) {
      const unit = state.vehicles.find((v) => v.id === flagBtn.dataset.adminFlagBroken);
      if (unit) {
        unit.status = "Averiado";
        unit.issue = "Alerta de telemetría: revisión requerida";
        showToast(`Unidad ${unit.id} marcada con avería. Reasigna un vehículo de respaldo.`);
        renderAll();
      }
      return;
    }

    const repairBtn = e.target.closest("[data-admin-repair]");
    if (repairBtn) {
      const unit = state.vehicles.find((v) => v.id === repairBtn.dataset.adminRepair);
      if (unit) {
        unit.status = "Disponible";
        unit.issue = "";
        unit.driver = "Sin asignar (Respaldo)";
        unit.zone = "Base Centro de Acopio";
        showToast(`Unidad ${unit.id} reparada y disponible como respaldo.`);
        renderAll();
      }
      return;
    }

    const reassignBtn = e.target.closest("[data-admin-reassign]");
    if (reassignBtn) {
      const brokenId = reassignBtn.dataset.adminReassign;
      const backups = state.vehicles.filter((v) => v.status === "Disponible");
      if (backups.length === 0) {
        showToast("No quedan unidades de respaldo disponibles.");
        return;
      }

      openModal({
        title: `Reasignar respaldo para ${brokenId}`,
        bodyHtml: `
          <div class="field">
            <label for="modal-backup-choice">Selecciona vehículo de respaldo</label>
            <select id="modal-backup-choice">
              ${backups
                .map(
                  (b) =>
                    `<option value="${escapeHtml(b.id)}">${escapeHtml(b.id)} · ${escapeHtml(b.type)} (${b.capacityKg} kg)</option>`
                )
                .join("")}
            </select>
          </div>
        `,
        confirmText: "Confirmar reasignación",
        confirmClass: "btn-primary",
        onConfirm: () => {
          const chosen = document.getElementById("modal-backup-choice").value;
          const broken = state.vehicles.find((v) => v.id === brokenId);
          swapVehicle(brokenId, chosen, broken ? broken.issue : "Avería operativa");
        }
      });
    }
  });

  // --- Emisión y descarga de reportes ---
  document.getElementById("btn-refresh-report").addEventListener("click", () => {
    renderAdminReport();
    showToast(`Reporte verificado actualizado (${state.reportCode}).`);
  });

  document.getElementById("btn-print-report").addEventListener("click", () => {
    switchView("admin");
    window.print();
  });

  document.getElementById("btn-download-csv").addEventListener("click", () => {
    const header = "Codigo_Lote,Fecha_Hora,Categoria,Peso_kg,Vehiculo,Calidad\n";
    const rows = state.materials
      .map(
        (m) =>
          `"${m.id}","${m.date}","${m.category}",${Number(m.weight).toFixed(1)},"${m.vehicleId}","${m.quality}"`
      )
      .join("\n");
    downloadFile(`ciclo_urbano_reporte_${state.reportCode}.csv`, "\uFEFF" + header + rows, "text/csv;charset=utf-8;");
    showToast("Reporte CSV descargado localmente.");
  });

  document.getElementById("btn-download-txt").addEventListener("click", () => {
    const totalKg = state.materials.reduce((s, m) => s + Number(m.weight), 0);
    const lines = [
      "==============================================",
      "CICLO URBANO - REPORTE CONSOLIDADO DE ACOPIO",
      "==============================================",
      `Fecha de emisión: ${currentDateTimeStr()}`,
      `Código de verificación: ${state.reportCode}`,
      `Total de lotes registrados: ${state.materials.length}`,
      `Peso total acopiado: ${totalKg.toFixed(1)} kg`,
      "",
      "DETALLE DE LOTES:",
      ...state.materials.map(
        (m) => `- ${m.id} | ${m.date} | ${m.category} | ${Number(m.weight).toFixed(1)} kg | Unidad ${m.vehicleId} | ${m.quality}`
      ),
      "",
      "ESTADO DE FLOTA:",
      ...state.vehicles.map((v) => `- ${v.id} (${v.type}): ${v.status} | Zona: ${v.zone}`)
    ].join("\n");

    downloadFile(`ciclo_urbano_resumen_${state.reportCode}.txt`, lines, "text/plain;charset=utf-8;");
    showToast("Resumen de reporte (.txt) descargado.");
  });

  /* =========================================================
     9. RENDERIZADO GLOBAL INICIAL
     ========================================================= */
  function renderAll() {
    renderHeaderStatus();

    renderRecojoHeaderAndVehicle();
    renderEquipment();
    renderMapAndDirections();
    renderIncidents();

    renderResidentRequests();

    renderAdminKPIs();
    renderAdminFleet();
    renderAdminMaterials();
    renderAdminReport();
  }

  renderAll();
});