// ARKON TEHNOLOGIJA — Glavna logika sajta

(function () {
  const projects = window.ARKON_PROJECTS || [];
  let activeFilter = "svi";
  let activeView = "grid";
  let currentProjectIndex = 0;
  let currentImageIndex = 0;

  // Elementi
  const navButtons = document.querySelectorAll("[data-nav]");
  const panels = document.querySelectorAll(".panel");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const viewButtons = document.querySelectorAll(".view-btn");
  const projectsContainer = document.getElementById("projects-container");

  // Modal elementi
  const modal = document.getElementById("project-modal");
  const modalCode = document.getElementById("modal-code");
  const modalTitle = document.getElementById("modal-title");
  const modalMainImg = document.getElementById("modal-main-img");
  const modalThumbs = document.getElementById("modal-thumbs");
  const modalCat = document.getElementById("modal-cat");
  const modalLoc = document.getElementById("modal-loc");
  const modalArea = document.getElementById("modal-area");
  const modalYear = document.getElementById("modal-year");
  const modalStatus = document.getElementById("modal-status");
  const modalSummary = document.getElementById("modal-summary");
  const modalDetails = document.getElementById("modal-details");

  // =========================================================================
  // 1. Navigacija između 5 sekcija (KONTAKT, PROIZVODI, USLUGE, PROJEKTI, ALATI)
  // =========================================================================
  function switchPanel(name, updateHash = true) {
    const valid = ["kontakt", "proizvodi", "usluge", "projekti", "alati"];
    const target = valid.includes(name) ? name : "projekti";

    panels.forEach((p) => p.classList.toggle("is-active", p.id === `panel-${target}`));
    document.querySelectorAll(".site-nav .nav-link").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.nav === target);
    });

    if (updateHash && window.location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      switchPanel(btn.dataset.nav);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "");
    if (hash) switchPanel(hash, false);
  });

  // =========================================================================
  // 2. Brojači i render 20 projekata (Grid + Lista)
  // =========================================================================
  function updateCounts() {
    const counts = {
      svi: projects.length,
      arhitektura: 0,
      dizajn: 0,
      inzinjering: 0,
      grafika: 0
    };
    projects.forEach((p) => {
      if (counts[p.category] !== undefined) counts[p.category]++;
    });
    Object.keys(counts).forEach((key) => {
      const el = document.getElementById(`count-${key}`);
      if (el) el.textContent = counts[key];
    });
  }

  function getFilteredProjects() {
    if (activeFilter === "svi") return projects;
    return projects.filter((p) => p.category === activeFilter);
  }

  function renderProjects() {
    const list = getFilteredProjects();
    projectsContainer.className = activeView === "grid" ? "projects-grid" : "projects-list";
    projectsContainer.innerHTML = "";

    list.forEach((project) => {
      const globalIndex = projects.findIndex((p) => p.id === project.id);

      if (activeView === "grid") {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "project-card";
        card.innerHTML = `
          <div class="project-thumb">
            <img src="${project.cover}" alt="${project.title}" loading="lazy" />
          </div>
          <div class="project-caption">
            <div class="project-caption-top">
              <span class="mono-num">${project.code}</span>
              <h3 class="project-title">${project.title}</h3>
            </div>
            <div class="project-caption-meta">
              <span>${project.categoryLabel} &middot; ${project.location}</span>
              <span class="project-year">${project.year}</span>
            </div>
          </div>
        `;
        card.addEventListener("click", () => openModal(globalIndex));
        projectsContainer.appendChild(card);
      } else {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "project-list-row";
        row.innerHTML = `
          <span class="mono-num">${project.code}</span>
          <img class="project-list-thumb" src="${project.cover}" alt="${project.title}" loading="lazy" />
          <span class="project-list-title">${project.title}</span>
          <span class="project-list-cell hide-sm">${project.categoryLabel}</span>
          <span class="project-list-cell hide-sm">${project.location}</span>
          <span class="project-list-mono hide-sm">${project.area}</span>
          <span class="project-list-mono">${project.year}</span>
        `;
        row.addEventListener("click", () => openModal(globalIndex));
        projectsContainer.appendChild(row);
      }
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderProjects();
    });
  });

  viewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeView = btn.dataset.view;
      viewButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderProjects();
    });
  });

  // =========================================================================
  // 3. Modal za detaljan prikaz projekta + galerija slika
  // =========================================================================
  function renderModalImage() {
    const project = projects[currentProjectIndex];
    const imgs = project.gallery && project.gallery.length ? project.gallery : [project.cover];
    modalMainImg.src = imgs[currentImageIndex];
    modalMainImg.alt = `${project.title} — prikaz ${currentImageIndex + 1}`;

    modalThumbs.innerHTML = "";
    imgs.forEach((src, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `modal-thumb-btn${idx === currentImageIndex ? " is-active" : ""}`;
      btn.innerHTML = `<img src="${src}" alt="Slika ${idx + 1}" />`;
      btn.addEventListener("click", () => {
        currentImageIndex = idx;
        renderModalImage();
      });
      modalThumbs.appendChild(btn);
    });
  }

  function openModal(index) {
    currentProjectIndex = (index + projects.length) % projects.length;
    currentImageIndex = 0;
    const project = projects[currentProjectIndex];

    modalCode.textContent = project.code;
    modalTitle.textContent = project.title;
    modalCat.textContent = project.categoryLabel;
    modalLoc.textContent = project.location;
    modalArea.textContent = project.area;
    modalYear.textContent = project.year;
    modalStatus.textContent = project.status;
    modalSummary.textContent = project.summary;
    modalDetails.textContent = project.details;

    renderModalImage();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.getElementById("modal-img-prev").addEventListener("click", () => {
    const imgs = projects[currentProjectIndex].gallery || [projects[currentProjectIndex].cover];
    currentImageIndex = (currentImageIndex - 1 + imgs.length) % imgs.length;
    renderModalImage();
  });

  document.getElementById("modal-img-next").addEventListener("click", () => {
    const imgs = projects[currentProjectIndex].gallery || [projects[currentProjectIndex].cover];
    currentImageIndex = (currentImageIndex + 1) % imgs.length;
    renderModalImage();
  });

  document.getElementById("modal-proj-prev").addEventListener("click", () => {
    openModal(currentProjectIndex - 1);
  });

  document.getElementById("modal-proj-next").addEventListener("click", () => {
    openModal(currentProjectIndex + 1);
  });

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") document.getElementById("modal-img-prev").click();
    if (e.key === "ArrowRight") document.getElementById("modal-img-next").click();
  });

  // =========================================================================
  // 4. Upit iz sekcije Proizvodi -> prelazi na Kontakt sa popunjenom temom
  // =========================================================================
  document.querySelectorAll("[data-inquire]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const subjectInput = document.getElementById("cf-subject");
      if (subjectInput) subjectInput.value = `Upit: ${btn.dataset.inquire}`;
      switchPanel("kontakt");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // =========================================================================
  // 5. Arhitektonski kalkulator u sekciji ALATI
  // =========================================================================
  const calcInputs = ["calc-parcela", "calc-osnova", "calc-etaze", "calc-visina"].map((id) =>
    document.getElementById(id)
  );

  function updateCalculator() {
    const parcela = Math.max(1, parseFloat(calcInputs[0].value) || 0);
    const osnova = Math.max(0, parseFloat(calcInputs[1].value) || 0);
    const etaze = Math.max(1, parseFloat(calcInputs[2].value) || 1);
    const visina = Math.max(2, parseFloat(calcInputs[3].value) || 3);

    const kz = osnova / parcela;
    const brgp = osnova * etaze;
    const ki = brgp / parcela;
    const neto = Math.round(brgp * 0.82);
    const vol = Math.round(brgp * visina);
    const free = Math.max(0, Math.round(parcela - osnova));

    document.getElementById("res-kz").textContent = `${kz.toFixed(2)} (${(kz * 100).toFixed(1)}%)`;
    document.getElementById("res-ki").textContent = ki.toFixed(2);
    document.getElementById("res-brgp").textContent = `${Math.round(brgp).toLocaleString("sr-RS")} m²`;
    document.getElementById("res-neto").textContent = `${neto.toLocaleString("sr-RS")} m²`;
    document.getElementById("res-vol").textContent = `${vol.toLocaleString("sr-RS")} m³`;
    document.getElementById("res-free").textContent = `${free.toLocaleString("sr-RS")} m²`;
  }

  calcInputs.forEach((input) => input && input.addEventListener("input", updateCalculator));

  // =========================================================================
  // 6. Kontakt forma (otvara mailto ili potvrđuje slanje)
  // =========================================================================
  const contactForm = document.getElementById("contact-form");
  const cfStatus = document.getElementById("cf-status");

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("cf-name").value.trim();
      const contact = document.getElementById("cf-contact").value.trim();
      const subject = document.getElementById("cf-subject").value.trim() || "Upit sa sajta ARKON TEHNOLOGIJA";
      const message = document.getElementById("cf-message").value.trim();

      const body = encodeURIComponent(`Ime: ${name}\nKontakt: ${contact}\n\n${message}`);
      window.location.href = `mailto:ranko.ivanovic83@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;
      cfStatus.textContent = "Otvara se vaš email klijent sa pripremljenom porukom.";
    });
  }

  // Inicijalizacija
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  updateCounts();
  renderProjects();
  updateCalculator();

  const initialHash = window.location.hash.replace("#", "");
  if (initialHash) switchPanel(initialHash, false);
})();
