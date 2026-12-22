// ALTAVIÑA — "El descenso": scroll escenificado con GSAP + ScrollTrigger.
// La sección es sticky (el pin lo da el CSS); ScrollTrigger sólo lee el
// progreso y conmuta las tres cotas. GSAP se inyecta sólo si la sección
// existe y el usuario no pidió movimiento reducido. Sin GSAP: versión
// estática apilada (.is-static), misma lectura, sin pin.

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`no cargó ${src}`));
    document.head.append(s);
  });
}

async function loadGsap() {
  if (!window.gsap || !window.ScrollTrigger) {
    await loadScript("vendor/gsap/gsap.min.js");
    await loadScript("vendor/gsap/ScrollTrigger.min.js");
  }
  if (!window.gsap || !window.ScrollTrigger) throw new Error("GSAP no disponible");
  return { gsap: window.gsap, ScrollTrigger: window.ScrollTrigger };
}

export function initDescent() {
  const sec = document.querySelector("[data-descent]");
  if (!sec) return;
  const steps = [...sec.querySelectorAll("[data-descent-step]")];
  const num = sec.querySelector("[data-descent-num]");
  const fill = sec.querySelector("[data-descent-rail]");
  if (!steps.length) return;

  // Con movimiento reducido (o en móvil, donde el CSS apila los tres pasos) no
  // hay pin ni scrub: no se inyecta GSAP.
  if (window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 900px)").matches) return;

  const fmt = new Intl.NumberFormat("es-AR");
  let current = 0;
  let gsapRef = null;

  const setStep = (index) => {
    if (index === current) return;
    current = index;
    steps.forEach((step, i) => step.classList.toggle("is-active", i === index));
    sec.dataset.step = String(index);
    if (num) {
      num.textContent = fmt.format(Number(steps[index].dataset.altitude));
      if (gsapRef) {
        gsapRef.fromTo(
          num,
          { yPercent: 16, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out", overwrite: true }
        );
      }
    }
  };

  loadGsap()
    .then(({ gsap, ScrollTrigger }) => {
      gsapRef = gsap;
      gsap.registerPlugin(ScrollTrigger);
      sec.dataset.step = "0";

      const apply = (progress) => {
        const p = Math.min(1, Math.max(0, progress));
        if (fill) gsap.set(fill, { scaleX: p });
        setStep(Math.min(steps.length - 1, Math.floor(p * steps.length)));
      };

      ScrollTrigger.create({
        trigger: sec,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onLeave: () => apply(1),
        onLeaveBack: () => apply(0),
      });

      // si GSAP llegó tarde y el usuario ya está dentro de la sección
      const rect = sec.getBoundingClientRect();
      const span = sec.offsetHeight - window.innerHeight;
      if (span > 0 && rect.top <= 0 && rect.bottom > 0) apply(-rect.top / span);
    })
    .catch((error) => {
      console.warn("[altavina] descenso sin GSAP:", error);
      sec.classList.add("is-static");
    });
}
