/* ==========================================================================
   AquaPure Smart Bio-Filter — Interactive Experience & Data Visualizations
   Team: HYDROINNOVATORS | SDG 6 – Clean Water and Sanitation
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Navigation Scroll State, Progress Bar, Mobile Menu, Back-to-Top
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    if (navbar) navbar.classList.toggle('scrolled', scrollY > 40);
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (backToTop) backToTop.classList.toggle('show', scrollY > 480);

    // Scroll spy for nav active state
    let currentId = '';
    const offset = 150;
    for (const sec of sections) {
      if (scrollY >= sec.offsetTop - offset) {
        currentId = sec.id;
      }
    }
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.innerHTML = isOpen
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.innerHTML =
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      });
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal & Animated Counters / Charts
     ------------------------------------------------------------------------ */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const formatComma = el.dataset.comma === 'true';

    const render = (val) => {
      let numStr = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
      if (formatComma) {
        const parts = numStr.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        numStr = parts.join('.');
      }
      el.textContent = `${prefix}${numStr}${suffix}`;
    };

    if (prefersReduced || isNaN(target)) {
      render(target);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      render(target * eased);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        render(target);
      }
    }

    requestAnimationFrame(tick);
  }

  function animateBar(el) {
    const pct = el.dataset.width;
    if (pct) {
      el.style.width = `${pct}%`;
    }
  }

  function animateDonut(el) {
    const pct = parseFloat(el.dataset.percent || '0');
    const radius = 60;
    const circumference = 2 * Math.PI * radius; // ~377
    const offset = circumference * (1 - pct / 100);
    el.style.strokeDasharray = String(circumference);
    el.style.strokeDashoffset = String(offset);
  }

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

    const metricObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (entry.target.matches('[data-counter]')) animateCounter(entry.target);
          if (entry.target.matches('.bar-fill')) animateBar(entry.target);
          if (entry.target.matches('.donut-progress')) animateDonut(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    document.querySelectorAll('[data-counter], .bar-fill, .donut-progress').forEach(el => {
      metricObs.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    document.querySelectorAll('[data-counter]').forEach(animateCounter);
    document.querySelectorAll('.bar-fill').forEach(animateBar);
    document.querySelectorAll('.donut-progress').forEach(animateDonut);
  }

  /* ------------------------------------------------------------------------
     3. How It Works — Interactive Process & Animated Flow Diagram
     ------------------------------------------------------------------------ */
  const flowStatusBanner = document.getElementById('flowStatusBanner');
  const flowStatusText = document.getElementById('flowStatusText');
  const flowValveLabel = document.getElementById('flowValveLabel');
  const btnSafeMode = document.getElementById('btnSafeMode');
  const btnUnsafeMode = document.getElementById('btnUnsafeMode');
  const outletPipeDash = document.getElementById('outletPipeDash');
  const outletPipeBase = document.getElementById('outletPipeBase');
  const valveBodyRect = document.getElementById('valveBodyRect');
  const valveBadgeText = document.getElementById('valveBadgeText');
  const outputNodeRect = document.getElementById('outputNodeRect');
  const outputNodeSub = document.getElementById('outputNodeSub');
  const sensorStatusDot = document.getElementById('sensorStatusDot');
  const alertPulseLine = document.getElementById('alertPulseLine');

  const stepCards = Array.from(document.querySelectorAll('.step-card'));
  const flowNodes = Array.from(document.querySelectorAll('.flow-node'));

  const stepDescriptions = {
    1: 'Stage 1 — Intake: Raw borewell water affected by suspended particles and runoff enters the three-chamber filtration line.',
    2: 'Stage 2 — Bio-Filtration: Water passes naturally through Moringa seed powder and activated coconut biochar chambers.',
    3: 'Stage 3 — Sensor Array: Inline TDS, pH, and turbidity sensors continuously sample water quality for the ESP32 controller.',
    4: 'Stage 4 — Threshold Check: The ESP32 compares live sensor readings against predefined safety thresholds in real time.',
    5: 'Stage 5 — Valve Open (Safe): Only when all required quality conditions are met does the solenoid valve open for output.',
    6: 'Stage 6 — Auto-Shutoff (Unsafe): If readings fall outside thresholds, the valve closes automatically to block unsafe discharge.'
  };

  let currentFlowMode = 'safe';

  function setActiveStep(stepNum) {
    stepCards.forEach(card => {
      card.classList.toggle('active', card.dataset.step === String(stepNum));
    });
    flowNodes.forEach(node => {
      node.classList.toggle('is-active', node.dataset.step === String(stepNum));
    });
    if (flowStatusText && stepDescriptions[stepNum]) {
      flowStatusText.textContent = stepDescriptions[stepNum];
    }
  }

  function setFlowMode(mode) {
    currentFlowMode = mode;
    const isSafe = mode === 'safe';

    if (btnSafeMode) btnSafeMode.classList.toggle('active-safe', isSafe);
    if (btnUnsafeMode) btnUnsafeMode.classList.toggle('active-unsafe', !isSafe);

    if (flowStatusBanner) flowStatusBanner.classList.toggle('is-unsafe', !isSafe);

    if (outletPipeDash) {
      outletPipeDash.classList.toggle('stopped', !isSafe);
      outletPipeDash.setAttribute('stroke', isSafe ? '#6ee7b7' : '#f87171');
    }
    if (outletPipeBase) {
      outletPipeBase.setAttribute('stroke', isSafe ? 'rgba(16,185,129,0.45)' : 'rgba(239,68,68,0.45)');
    }
    if (valveBodyRect) {
      valveBodyRect.setAttribute('fill', isSafe ? '#065f46' : '#7f1d1d');
      valveBodyRect.setAttribute('stroke', isSafe ? '#34d399' : '#f87171');
    }
    if (valveBadgeText) {
      valveBadgeText.textContent = isSafe ? 'VALVE OPEN' : 'SHUTOFF';
      valveBadgeText.setAttribute('fill', isSafe ? '#a7f3d0' : '#fecaca');
    }
    if (outputNodeRect) {
      outputNodeRect.setAttribute('stroke', isSafe ? '#34d399' : '#f87171');
    }
    if (outputNodeSub) {
      outputNodeSub.textContent = isSafe ? 'Filtered Output Active' : 'Flow Blocked Safely';
      outputNodeSub.setAttribute('fill', isSafe ? '#a7f3d0' : '#fca5a5');
    }
    if (sensorStatusDot) {
      sensorStatusDot.setAttribute('fill', isSafe ? '#34d399' : '#ef4444');
    }
    if (alertPulseLine) {
      alertPulseLine.setAttribute('stroke', isSafe ? '#22c7e0' : '#f87171');
    }
    if (flowValveLabel) {
      flowValveLabel.textContent = isSafe ? 'SOLENOID: OPEN' : 'SOLENOID: CLOSED';
    }

    setActiveStep(isSafe ? 5 : 6);
  }

  if (btnSafeMode) btnSafeMode.addEventListener('click', () => setFlowMode('safe'));
  if (btnUnsafeMode) btnUnsafeMode.addEventListener('click', () => setFlowMode('unsafe'));

  stepCards.forEach(card => {
    card.addEventListener('click', () => {
      const s = parseInt(card.dataset.step, 10);
      if (s === 6 && currentFlowMode === 'safe') {
        setFlowMode('unsafe');
      } else if (s === 5 && currentFlowMode === 'unsafe') {
        setFlowMode('safe');
      } else {
        setActiveStep(s);
      }
    });
  });

  flowNodes.forEach(node => {
    node.addEventListener('click', () => {
      const s = parseInt(node.dataset.step, 10);
      if (s === 6 && currentFlowMode === 'safe') {
        setFlowMode('unsafe');
      } else if (s === 5 && currentFlowMode === 'unsafe') {
        setFlowMode('safe');
      } else {
        setActiveStep(s);
      }
    });
  });

  setFlowMode('safe');

  /* ------------------------------------------------------------------------
     4. Interactive Threshold Logic Simulator (Illustrative Demo Only)
     ------------------------------------------------------------------------ */
  const simTurbidity = document.getElementById('simTurbidity');
  const simPh = document.getElementById('simPh');
  const simTds = document.getElementById('simTds');
  const simTurbVal = document.getElementById('simTurbVal');
  const simPhVal = document.getElementById('simPhVal');
  const simTdsVal = document.getElementById('simTdsVal');
  const simResultBox = document.getElementById('simResultBox');
  const simValveIndicator = document.getElementById('simValveIndicator');
  const simValveState = document.getElementById('simValveState');
  const simReason = document.getElementById('simReason');

  function evaluateSimulator() {
    if (!simTurbidity || !simPh || !simTds) return;
    const turb = parseFloat(simTurbidity.value);
    const ph = parseFloat(simPh.value);
    const tds = parseInt(simTds.value, 10);

    simTurbVal.textContent = `${turb.toFixed(2)} NTU`;
    simPhVal.textContent = ph.toFixed(1);
    simTdsVal.textContent = `${tds} ppm`;

    const issues = [];
    if (turb >= 1.0) issues.push(`turbidity (${turb.toFixed(2)} NTU >= 1.0 NTU limit)`);
    if (ph < 6.5 || ph > 8.5) issues.push(`pH (${ph.toFixed(1)} outside 6.5–8.5 range)`);
    if (tds > 500) issues.push(`illustrative TDS cutoff (${tds} ppm > 500 ppm demo threshold)`);

    const isSafe = issues.length === 0;
    if (simResultBox) simResultBox.classList.toggle('valve-closed', !isSafe);

    if (isSafe) {
      simValveIndicator.textContent = 'LOGIC OUTPUT: PASS';
      simValveState.textContent = 'Valve Open — Flow Permitted';
      simReason.textContent =
        'All illustrative conditions are within range. In the prototype, the ESP32 keeps the solenoid valve open for output.';
    } else {
      simValveIndicator.textContent = 'LOGIC OUTPUT: AUTO-SHUTOFF';
      simValveState.textContent = 'Valve Closed — Output Blocked';
      simReason.textContent = `Threshold alert triggered by: ${issues.join(', ')}. Target shutoff response is under 2 sec (observed prototype: 1.4 sec).`;
    }
  }

  [simTurbidity, simPh, simTds].forEach(el => {
    if (el) el.addEventListener('input', evaluateSimulator);
  });
  evaluateSimulator();

  /* ------------------------------------------------------------------------
     5. Hardware & Technology Category Filter
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const hwCards = Array.from(document.querySelectorAll('.hw-card'));

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.toggle('active', b === btn));
      hwCards.forEach(card => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Contact / Feedback Form Handler (Local Preview)
     ------------------------------------------------------------------------ */
  const feedbackForm = document.getElementById('feedbackForm');
  const formFeedbackMsg = document.getElementById('formFeedbackMsg');

  if (feedbackForm && formFeedbackMsg) {
    feedbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('fbName');
      const userName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'there';

      formFeedbackMsg.textContent = `Thank you, ${userName}! Your feedback note for AquaPure Smart Bio-Filter has been captured in this preview interface. (No external server transmission is configured.)`;
      formFeedbackMsg.classList.add('show');
      feedbackForm.reset();
    });
  }
})();
