(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector(".menu-btn");
  var navPanel = document.getElementById("nav-panel");

  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    if (!menuBtn || !navPanel) return;
    navPanel.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  if (menuBtn && navPanel) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      navPanel.classList.toggle("is-open", !open);
      document.body.classList.toggle("nav-open", !open);
    });
    navPanel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  var jumpLinks = Array.prototype.slice.call(document.querySelectorAll(".jump-nav a"));
  var sectionLinks = {};
  jumpLinks.forEach(function (link) {
    var id = link.getAttribute("href").replace("#", "");
    sectionLinks[id] = link;
  });

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var active = sectionLinks[entry.target.id];
        if (!active) return;
        jumpLinks.forEach(function (link) { link.classList.remove("is-active"); });
        active.classList.add("is-active");
      });
    }, { rootMargin: "-38% 0px -55% 0px", threshold: 0 });
    document.querySelectorAll("main section[id]").forEach(function (section) {
      if (sectionLinks[section.id]) spy.observe(section);
    });

    var reveals = document.querySelectorAll(".reveal");
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    reveals.forEach(function (el) { revealer.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  var form = document.querySelector(".booking-form");
  if (!form) return;

  var card = document.getElementById("booking-card");
  var success = document.querySelector(".form-success");
  var successSummary = document.getElementById("success-summary");
  var waSend = document.getElementById("wa-send");
  var editBtn = document.getElementById("edit-request");
  var status = form.querySelector(".form-status");
  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var serviceSelect = document.getElementById("service");
  var dateInput = document.getElementById("date");
  var timeSelect = document.getElementById("time");
  var notesInput = document.getElementById("notes");

  var business = form.getAttribute("data-business") || "";
  var waNumber = form.getAttribute("data-wa") || "";
  var openTime = form.getAttribute("data-open") || "09:00";
  var closeTime = form.getAttribute("data-close") || "18:00";
  var closedDays = (form.getAttribute("data-closed") || "").split(",").filter(function (v) { return v !== ""; }).map(Number);
  var closedLabel = form.getAttribute("data-closed-label") || "";

  function pad(value) { return String(value).padStart(2, "0"); }

  function todayISO() {
    var now = new Date();
    return now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  }

  function toMinutes(value) {
    var parts = value.split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }

  function addOptions() {
    var start = toMinutes(openTime);
    var end = toMinutes(closeTime);
    for (var m = start; m < end; m += 30) {
      var hour = Math.floor(m / 60);
      var minute = m % 60;
      var label = pad(hour) + ":" + pad(minute);
      var option = document.createElement("option");
      option.value = label;
      option.textContent = label;
      timeSelect.appendChild(option);
    }
  }

  addOptions();
  dateInput.min = todayISO();

  function fieldOf(input) { return input.closest(".field"); }

  function setError(input, message) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    var error = field.querySelector(".field-error");
    if (error && message) error.textContent = message;
  }

  function clearError(input) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
  }

  [nameInput, phoneInput, serviceSelect, dateInput, timeSelect, notesInput].forEach(function (input) {
    if (!input) return;
    input.addEventListener("input", function () { clearError(input); });
    input.addEventListener("change", function () {
      clearError(input);
      if (input === dateInput && dateInput.value && isClosed(dateInput.value)) {
        setError(dateInput, "We're closed on that day. " + closedLabel + ".");
      }
    });
  });

  function isClosed(value) {
    if (!value) return false;
    var parts = value.split("-");
    var day = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay();
    return closedDays.indexOf(day) !== -1;
  }

  function dateLabel(value) {
    var parts = value.split("-");
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function validate() {
    var errors = [];
    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var digits = phone.replace(/\D/g, "");
    var service = serviceSelect.value;
    var date = dateInput.value;
    var time = timeSelect.value;

    if (name.length < 2) {
      setError(nameInput, name ? "Please use at least two characters for your name." : "Please enter your name.");
      errors.push(nameInput);
    }
    if (digits.length < 7 || !/^[+\d][\d\s().-]{5,}$/.test(phone)) {
      setError(phoneInput, "Please enter a phone number we can reach you on.");
      errors.push(phoneInput);
    }
    if (!service) {
      setError(serviceSelect, "Please choose a service.");
      errors.push(serviceSelect);
    }
    if (!date) {
      setError(dateInput, "Please choose a preferred date.");
      errors.push(dateInput);
    } else if (date < todayISO()) {
      setError(dateInput, "Please choose today or a future date.");
      errors.push(dateInput);
    } else if (isClosed(date)) {
      setError(dateInput, "We're closed on that day. " + closedLabel + ".");
      errors.push(dateInput);
    }
    if (!time) {
      setError(timeSelect, "Please choose a preferred time.");
      errors.push(timeSelect);
    } else if (date === todayISO()) {
      var now = new Date();
      var nowMinutes = now.getHours() * 60 + now.getMinutes();
      if (toMinutes(time) <= nowMinutes + 30) {
        setError(timeSelect, "That time has passed. Please choose a later slot today or another day.");
        errors.push(timeSelect);
      }
    }
    return errors;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("error");

    var errors = validate();
    if (errors.length) {
      status.textContent = "Please check the highlighted fields.";
      status.classList.add("error");
      errors[0].focus({ preventScroll: false });
      return;
    }

    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var service = serviceSelect.value;
    var date = dateInput.value;
    var time = timeSelect.value;
    var notes = notesInput.value.trim();
    var readableDate = dateLabel(date);
    var message = "Hello " + business + ", I'd like to book " + service + " for " + name + " on " + readableDate + " at " + time + ". My phone number is " + phone + "." + (notes ? " Note: " + notes : "");

    waSend.href = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message);

    successSummary.innerHTML = "";
    var strong = document.createElement("strong");
    strong.textContent = service + " · " + readableDate + " at " + time;
    var line = document.createElement("span");
    line.textContent = name + " · " + phone;
    successSummary.appendChild(strong);
    successSummary.appendChild(line);

    card.classList.add("is-sent");
    success.focus({ preventScroll: true });
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  editBtn.addEventListener("click", function () {
    card.classList.remove("is-sent");
    status.textContent = "";
    status.classList.remove("error");
    nameInput.focus({ preventScroll: false });
  });

  document.querySelectorAll("[data-book-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      var value = link.getAttribute("data-book-service");
      if (!value) return;
      serviceSelect.value = value;
      clearError(serviceSelect);
      setTimeout(function () {
        serviceSelect.focus({ preventScroll: true });
      }, 500);
    });
  });
})();