/* Consultorio Odontológico Alba — interacciones */
(function () {
  "use strict";

  var WHATSAPP = "573000000000";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Encabezado al hacer scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menú en celular ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu-principal");
  var toggleLabel = toggle.querySelector(".sr-only");
  var desktop = window.matchMedia("(min-width: 960px)");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggleLabel.textContent = open ? "Cerrar menú" : "Abrir menú";
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", function (e) {
    if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(e.target)) setMenu(false);
  });

  desktop.addEventListener("change", function () { setMenu(false); });

  /* ---------- Aparición al hacer scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    // Pequeño escalonado entre elementos hermanos
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.classList.contains("reveal");
      });
      var i = siblings.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 280) + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Acordeón de preguntas ---------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll(".faq-trigger"));

  function setPanel(btn, open) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.hidden = false;
      // Forzar reflujo para que la transición arranque desde 0
      void panel.offsetHeight;
      panel.classList.add("is-open");
    } else {
      panel.classList.remove("is-open");
      if (reduceMotion) {
        panel.hidden = true;
      } else {
        var done = function (ev) {
          if (ev && ev.target !== panel) return;
          if (btn.getAttribute("aria-expanded") === "false") panel.hidden = true;
          panel.removeEventListener("transitionend", done);
        };
        panel.addEventListener("transitionend", done);
        setTimeout(done, 450);
      }
    }
  }

  triggers.forEach(function (btn, index) {
    btn.addEventListener("click", function () {
      var willOpen = btn.getAttribute("aria-expanded") !== "true";
      triggers.forEach(function (other) {
        if (other !== btn && other.getAttribute("aria-expanded") === "true") setPanel(other, false);
      });
      setPanel(btn, willOpen);
    });

    btn.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowDown") next = triggers[(index + 1) % triggers.length];
      else if (e.key === "ArrowUp") next = triggers[(index - 1 + triggers.length) % triggers.length];
      else if (e.key === "Home") next = triggers[0];
      else if (e.key === "End") next = triggers[triggers.length - 1];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    });
  });

  /* ---------- Horario de hoy ---------- */
  var now = new Date();
  var day = now.getDay();
  var minutes = now.getHours() * 60 + now.getMinutes();
  var rows = document.querySelectorAll(".hours-table tr[data-days]");
  rows.forEach(function (row) {
    if (row.getAttribute("data-days").split(",").indexOf(String(day)) !== -1) {
      row.classList.add("is-today");
      var tag = document.createElement("span");
      tag.className = "today-tag";
      tag.textContent = "Hoy";
      row.querySelector("th").appendChild(tag);
    }
  });

  var estado = document.getElementById("hoy-estado");
  var close = day === 0 ? 0 : day === 6 ? 12 * 60 : 18 * 60;
  if (close && minutes >= 8 * 60 && minutes < close) {
    estado.textContent = "Abierto ahora · hoy atendemos hasta las " + (day === 6 ? "12:00 m." : "6:00 p. m.");
    estado.classList.add("is-open");
  } else if (close && minutes < 8 * 60) {
    estado.textContent = "Hoy abrimos a las 8:00 a. m.";
  } else {
    estado.textContent = day === 6 || day === 0
      ? "Cerrado ahora · abrimos el lunes a las 8:00 a. m."
      : "Cerrado ahora · abrimos mañana a las 8:00 a. m.";
  }

  /* ---------- Año del pie ---------- */
  document.getElementById("anio").textContent = String(now.getFullYear());

  /* ---------- Formulario ---------- */
  var form = document.getElementById("form-cita");
  var nombre = form.elements.nombre;
  var telefono = form.elements.telefono;
  var servicio = form.elements.servicio;
  var fecha = form.elements.fecha;
  var comentario = form.elements.comentario;
  var franjaBox = form.querySelector(".choices");
  var status = document.getElementById("form-status");
  var count = document.getElementById("comentario-count");

  function isoDate(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + dd;
  }
  fecha.min = isoDate(now);
  var max = new Date(now);
  max.setMonth(max.getMonth() + 6);
  fecha.max = isoDate(max);

  comentario.addEventListener("input", function () {
    count.textContent = String(comentario.value.length);
  });

  // Los enlaces "Valoración inicial" preseleccionan el servicio
  document.querySelectorAll("[data-servicio]").forEach(function (link) {
    link.addEventListener("click", function () {
      servicio.value = link.getAttribute("data-servicio");
      clearError(servicio);
    });
  });

  function showError(field, message) {
    var err = document.getElementById(field.name + "-error");
    err.textContent = message;
    if (field === franjaBox) {
      franjaBox.classList.add("is-invalid");
    } else {
      field.setAttribute("aria-invalid", "true");
    }
  }

  function clearError(field) {
    var name = field === franjaBox ? "franja" : field.name;
    document.getElementById(name + "-error").textContent = "";
    if (field === franjaBox) franjaBox.classList.remove("is-invalid");
    else field.removeAttribute("aria-invalid");
  }
  franjaBox.name = "franja";

  function parseDate(value) {
    var p = value.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function validate() {
    var errors = [];
    var digits = telefono.value.replace(/\D/g, "");
    var nameVal = nombre.value.trim();
    var franja = form.querySelector('input[name="franja"]:checked');

    [nombre, telefono, servicio, fecha].forEach(clearError);
    clearError(franjaBox);

    if (nameVal.length < 3) {
      showError(nombre, "Escribe tu nombre completo.");
      errors.push(nombre);
    } else if (!/^[A-Za-zÀ-ÿñÑ' .-]+$/.test(nameVal)) {
      showError(nombre, "Usa solo letras y espacios en tu nombre.");
      errors.push(nombre);
    }

    if (!digits) {
      showError(telefono, "Escribe un número de celular para confirmarte la cita.");
      errors.push(telefono);
    } else if (!/^3\d{9}$/.test(digits)) {
      showError(telefono, "El celular debe tener 10 dígitos y empezar por 3. Ejemplo: 300 000 0000.");
      errors.push(telefono);
    }

    if (!servicio.value) {
      showError(servicio, "Elige el servicio que te interesa.");
      errors.push(servicio);
    }

    if (!fecha.value) {
      showError(fecha, "Elige una fecha preferida.");
      errors.push(fecha);
    } else {
      var chosen = parseDate(fecha.value);
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (chosen < today) {
        showError(fecha, "Elige una fecha a partir de hoy.");
        errors.push(fecha);
      } else if (chosen > parseDate(fecha.max)) {
        showError(fecha, "Elige una fecha dentro de los próximos seis meses.");
        errors.push(fecha);
      } else if (chosen.getDay() === 0) {
        showError(fecha, "Los domingos no atendemos. Elige otro día.");
        errors.push(fecha);
      }
    }

    if (!franja) {
      showError(franjaBox, "Elige si prefieres la mañana o la tarde.");
      errors.push(form.querySelector('input[name="franja"]'));
    } else if (franja.value === "Tarde" && fecha.value && parseDate(fecha.value).getDay() === 6) {
      showError(franjaBox, "Los sábados atendemos solo en la mañana.");
      errors.push(franja);
    }

    return errors;
  }

  function formatDate(value) {
    return parseDate(value).toLocaleDateString("es-CO", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "";
    var errors = validate();
    if (errors.length) {
      errors[0].focus();
      return;
    }

    var franja = form.querySelector('input[name="franja"]:checked').value;
    var lines = [
      "Hola, quiero agendar una cita en el Consultorio Alba.",
      "",
      "Nombre: " + nombre.value.trim(),
      "Teléfono: " + telefono.value.replace(/\D/g, ""),
      "Servicio: " + servicio.value,
      "Fecha preferida: " + formatDate(fecha.value),
      "Franja: " + franja
    ];
    if (comentario.value.trim()) lines.push("Comentario: " + comentario.value.trim());

    var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
    var win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
    status.textContent = "Abrimos WhatsApp con tu solicitud. Envía el mensaje para que podamos confirmarte la hora.";
  });

  // Limpiar errores al corregir
  [nombre, telefono, servicio, fecha].forEach(function (field) {
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") clearError(field);
    });
  });
  form.querySelectorAll('input[name="franja"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(franjaBox); });
  });
})();
