/* Páginas de clube: galeria ampliada (abre a foto grande, setas e Esc). Sem a página de clube, não faz nada. */
(() => {
  const links = [...document.querySelectorAll("[data-cl-foto]")];
  if (!links.length) return;
  const lb = document.createElement("div");
  lb.className = "cl-lb"; lb.hidden = true;
  lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Foto ampliada");
  lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="cl-lb-x" aria-label="Fechar">×</button><button type="button" class="cl-lb-p" aria-label="Foto anterior">‹</button><button type="button" class="cl-lb-n" aria-label="Próxima foto">›</button>';
  document.body.appendChild(lb);
  const im = lb.querySelector("img"), cap = lb.querySelector("figcaption");
  let i = 0, volta = null;
  const show = n => {
    i = (n + links.length) % links.length;
    const a = links[i], alt = a.querySelector("img")?.alt || "";
    im.src = a.href; im.alt = alt; cap.textContent = alt;
  };
  const open = n => { volta = document.activeElement; show(n); lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".cl-lb-x").focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; volta?.focus(); };
  links.forEach((a, n) => a.addEventListener("click", e => { e.preventDefault(); open(n); }));
  lb.addEventListener("click", e => {
    if (e.target === lb || e.target.closest(".cl-lb-x")) close();
    else if (e.target.closest(".cl-lb-p")) show(i - 1);
    else if (e.target.closest(".cl-lb-n")) show(i + 1);
  });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
})();
