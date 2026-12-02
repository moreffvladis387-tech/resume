const products = new Map(
  [...document.querySelectorAll(".product")].map((card) => [
    card.dataset.sku,
    {
      name: card.querySelector("h3").textContent,
      price: Number(card.dataset.price),
      description: card.dataset.detail,
      image: card.querySelector("img"),
      card,
    },
  ]),
);
const filters = document.querySelector(".catalog-filters");
const filterButtons = [...filters.querySelectorAll("button")];
const filterResult = document.querySelector("[data-filter-result]");

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    let visible = 0;
    for (const option of filterButtons) option.setAttribute("aria-pressed", String(option === button));
    for (const { card } of products.values()) {
      card.hidden = button.dataset.filter !== "all" && card.dataset.type !== button.dataset.filter;
      if (!card.hidden) visible += 1;
    }
    filterResult.textContent = `${button.textContent}. Найдено светильников: ${visible}.`;
  });
}
filters.hidden = false;

const productDialog = document.querySelector("#product-dialog");
const cartDialog = document.querySelector("#cart-dialog");
if (typeof productDialog.showModal === "function") {
  const cart = new Map();
  const openCart = document.querySelector("[data-open-cart]");
  const cartItems = cartDialog.querySelector("[data-cart-items]");
  const cartTotal = cartDialog.querySelector("[data-cart-total]");
  const count = document.querySelector("[data-cart-count]");
  const status = document.querySelector("[data-cart-status]");
  const rubles = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
  let activeProduct = "";
  let productOpener = null;

  function updateCount() {
    count.textContent = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  }

  function renderCart() {
    cartItems.replaceChildren();
    cartTotal.hidden = cart.size === 0;
    if (!cart.size) {
      cartItems.textContent = "Корзина пока пуста.";
      return;
    }
    let total = 0;
    for (const [sku, quantity] of cart) {
      const { name, price } = products.get(sku);
      const row = document.createElement("div");
      row.className = "cart-line";
      const label = document.createElement("p");
      label.textContent = `${name} · ${quantity} шт. · ${rubles.format(price * quantity)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Убрать одну";
      remove.setAttribute("aria-label", `Убрать один светильник «${name}»`);
      remove.addEventListener("click", () => {
        if (quantity > 1) cart.set(sku, quantity - 1);
        else cart.delete(sku);
        updateCount();
        renderCart();
        (cartItems.querySelector("button") ?? cartDialog.querySelector("[data-close]")).focus();
      });
      row.append(label, remove);
      cartItems.append(row);
      total += price * quantity;
    }
    cartTotal.textContent = `Итого: ${rubles.format(total)}`;
  }

  for (const button of document.querySelectorAll("[data-product]")) {
    button.hidden = false;
    button.addEventListener("click", () => {
      activeProduct = button.dataset.product;
      productOpener = button;
      const product = products.get(activeProduct);
      productDialog.querySelector("#product-name").textContent = product.name;
      productDialog.querySelector("[data-product-description]").textContent = product.description;
      productDialog.querySelector("[data-product-price]").textContent = rubles.format(product.price);
      const image = productDialog.querySelector("[data-product-image]");
      image.src = product.image.src;
      image.alt = product.image.alt;
      productDialog.showModal();
    });
  }
  productDialog.querySelector("[data-add]").addEventListener("click", () => {
    cart.set(activeProduct, (cart.get(activeProduct) ?? 0) + 1);
    updateCount();
    status.textContent = `Светильник «${products.get(activeProduct).name}» в корзине.`;
    productDialog.close();
  });
  productDialog.addEventListener("close", () => productOpener?.focus());

  openCart.hidden = false;
  openCart.addEventListener("click", () => {
    renderCart();
    cartDialog.showModal();
  });
  cartDialog.addEventListener("close", () => openCart.focus());
  for (const dialog of [productDialog, cartDialog]) {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  }
}
