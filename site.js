function setupFilters() {
  const filters = document.querySelector(".filters");
  if (!filters) return;

  const buttons = [...filters.querySelectorAll("button")];
  const cards = [...document.querySelectorAll("[data-category]")];
  const status = document.querySelector("[data-filter-status]");

  filters.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
      }

      let shown = 0;
      for (const card of cards) {
        card.hidden = filter !== "all" && !card.dataset.category.split(" ").includes(filter);
        if (!card.hidden) shown += 1;
      }

      status.textContent = `${button.textContent}. Показано работ: ${shown}.`;
    });
  }
}

function setupImageViewer() {
  const gallery = document.querySelector(".project-gallery");
  const dialog = document.querySelector(".lightbox");
  if (!gallery || !dialog || typeof dialog.showModal !== "function") return;

  const imageArea = dialog.querySelector(".lightbox-image");
  const caption = dialog.querySelector(".lightbox-caption");
  const closeButton = dialog.querySelector("[data-close]");
  let opener = null;

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest(".zoom-link");
    if (!link || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    event.preventDefault();
    opener = link;
    const preview = link.querySelector("img");
    const image = new Image();
    image.alt = preview.alt;
    image.src = link.href;
    caption.textContent = preview.alt;
    imageArea.replaceChildren(image);
    dialog.showModal();
    dialog.scrollTop = 0;
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const boundary = dialog.getBoundingClientRect();
      const { clientX, clientY } = event;
      if (clientX < boundary.left || clientX > boundary.right || clientY < boundary.top || clientY > boundary.bottom) {
        dialog.close();
      }
    }
  });
  dialog.addEventListener("close", () => {
    imageArea.replaceChildren();
    opener?.focus();
    opener = null;
  });
}

setupFilters();
setupImageViewer();
