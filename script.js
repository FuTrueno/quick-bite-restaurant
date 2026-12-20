/* ==========================================================================
   Quick Bite Restaurant — Interactive Ordering System
   Modular vanilla JavaScript for:
   - Dynamic menu rendering from menuData
   - Customer form validation & menu unlocking (Part A)
   - Radio selection, quantity controls & live subtotal (Part B)
   - Bill calculation with discount & delivery rules (Part C)
   - Dynamic Bootstrap 5 Order Review Modal & confirmation state (Part D)
   ========================================================================== */

"use strict";

/* ---------- 1. Menu Data (Single Source of Truth) ---------- */
const menuData = [
  {
    id: "burger",
    category: "Burger",
    options: [
      { name: "Zinger", price: 450 },
      { name: "Beef", price: 550 },
      { name: "Chicken", price: 350 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "pizza",
    category: "Pizza",
    options: [
      { name: "Small", price: 600 },
      { name: "Medium", price: 950 },
      { name: "Large", price: 1400 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "fries",
    category: "Fries",
    options: [
      { name: "Regular", price: 150 },
      { name: "Loaded", price: 350 },
      { name: "Cheese", price: 300 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "beverage",
    category: "Beverage",
    options: [
      { name: "Pepsi", price: 100 },
      { name: "Juice", price: 200 },
      { name: "Shake", price: 300 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "dessert",
    category: "Dessert",
    options: [
      { name: "Ice Cream", price: 250 },
      { name: "Brownie", price: 300 },
      { name: "Cake", price: 350 },
      { name: "None", price: 0 }
    ]
  },
  {
    id: "sauce",
    category: "Sauce",
    options: [
      { name: "Garlic", price: 50 },
      { name: "Mayo", price: 40 },
      { name: "BBQ", price: 60 },
      { name: "None", price: 0 }
    ]
  }
];

/* ---------- 2. Application State ---------- */
let isMenuUnlocked = false;
let reviewModalInstance = null;

/* ---------- 3. DOM References ---------- */
const customerForm = document.getElementById("customerForm");
const customerNameInput = document.getElementById("customerName");
const contactNumberInput = document.getElementById("contactNumber");
const orderTypeSelect = document.getElementById("orderType");
const customerStatus = document.getElementById("customerStatus");

const menuSection = document.getElementById("menuSection");
const menuFieldset = document.getElementById("menuFieldset");
const menuLockNotice = document.getElementById("menuLockNotice");
const menuContainer = document.getElementById("menuContainer");
const menuStatus = document.getElementById("menuStatus");
const orderAlert = document.getElementById("orderAlert");

const mealCountInput = document.getElementById("mealCount");
const decreaseMealsBtn = document.getElementById("decreaseMeals");
const increaseMealsBtn = document.getElementById("increaseMeals");

const liveSubtotalEl = document.getElementById("liveSubtotal");
const liveMetaTextEl = document.getElementById("liveMetaText");
const liveDiscountBadgeEl = document.getElementById("liveDiscountBadge");

const placeOrderBtn = document.getElementById("placeOrderBtn");
const resetOrderBtn = document.getElementById("resetOrderBtn");
const barPlaceOrderBtn = document.getElementById("barPlaceOrderBtn");
const barResetBtn = document.getElementById("barResetBtn");

const orderReviewModalEl = document.getElementById("orderReviewModal");
const modalReviewView = document.getElementById("modalReviewView");
const modalConfirmView = document.getElementById("modalConfirmView");
const modalEyebrow = document.getElementById("modalEyebrow");
const orderReviewModalLabel = document.getElementById("orderReviewModalLabel");

const confirmOrderBtn = document.getElementById("confirmOrderBtn");
const newOrderBtn = document.getElementById("newOrderBtn");

/* ---------- 4. Formatting Helper ---------- */
function formatCurrency(amount) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

/* ---------- 5. Part B: Dynamic Menu Rendering ---------- */
function renderMenu() {
  menuContainer.innerHTML = "";

  for (let i = 0; i < menuData.length; i++) {
    const group = menuData[i];

    const card = document.createElement("article");
    card.className = "menu-category-card";
    card.dataset.categoryId = group.id;

    // Header row: Category name + live chosen item readout
    const header = document.createElement("div");
    header.className = "menu-category-header";

    const title = document.createElement("h3");
    title.className = "menu-category-title";
    title.textContent = group.category;

    const selectedReadout = document.createElement("span");
    selectedReadout.className = "menu-category-selected";
    selectedReadout.id = `selected-${group.id}`;
    selectedReadout.textContent = "None selected";

    header.appendChild(title);
    header.appendChild(selectedReadout);

    // Radio options grid
    const optionsGrid = document.createElement("div");
    optionsGrid.className = "options-grid";
    optionsGrid.setAttribute("role", "radiogroup");
    optionsGrid.setAttribute("aria-label", `${group.category} options`);

    for (let j = 0; j < group.options.length; j++) {
      const option = group.options[j];
      const inputId = `${group.id}-${option.name.toLowerCase().replace(/\s+/g, "-")}`;
      const isNone = option.name === "None";

      const wrapper = document.createElement("div");
      wrapper.className = "radio-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.className = "radio-option-input";
      radio.name = `category-${group.id}`;
      radio.id = inputId;
      radio.value = option.name;
      radio.dataset.price = String(option.price);
      radio.dataset.category = group.category;
      if (isNone) {
        radio.checked = true; // Default every category to None
      }

      const label = document.createElement("label");
      label.className = isNone ? "radio-option-label is-none" : "radio-option-label";
      label.setAttribute("for", inputId);

      const leading = document.createElement("span");
      leading.className = "option-leading";

      const dot = document.createElement("span");
      dot.className = "radio-dot";
      dot.setAttribute("aria-hidden", "true");

      const nameSpan = document.createElement("span");
      nameSpan.className = "option-name";
      nameSpan.textContent = option.name;

      leading.appendChild(dot);
      leading.appendChild(nameSpan);

      const priceSpan = document.createElement("span");
      priceSpan.className = "option-price";
      priceSpan.textContent = option.price === 0 ? "Rs. 0" : option.price.toLocaleString("en-PK");

      label.appendChild(leading);
      label.appendChild(priceSpan);

      wrapper.appendChild(radio);
      wrapper.appendChild(label);
      optionsGrid.appendChild(wrapper);
    }

    card.appendChild(header);
    card.appendChild(optionsGrid);
    menuContainer.appendChild(card);
  }
}

/* ---------- 6. Read Current Selections & Meal Count ---------- */
function getSelectedItems() {
  const selected = [];

  for (let i = 0; i < menuData.length; i++) {
    const group = menuData[i];
    const checkedRadio = document.querySelector(`input[name="category-${group.id}"]:checked`);

    if (checkedRadio) {
      const price = Number(checkedRadio.dataset.price);
      const itemName = checkedRadio.value;
      selected.push({
        id: group.id,
        category: group.category,
        item: itemName,
        price: price
      });
    }
  }

  return selected;
}

function getMealCount() {
  const parsed = parseInt(mealCountInput.value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return 1;
  if (parsed > 10) return 10;
  return parsed;
}

function clampMealCountInput() {
  const clamped = getMealCount();
  mealCountInput.value = String(clamped);
  decreaseMealsBtn.disabled = !isMenuUnlocked || clamped <= 1;
  increaseMealsBtn.disabled = !isMenuUnlocked || clamped >= 10;
  return clamped;
}

/* ---------- 7. Part C: Modular Bill Calculation Functions ---------- */

/**
 * Calculates Subtotal = (Sum of selected unit prices) × Number of meals.
 */
function calculateSubtotal(selectedItems, mealCount) {
  let perMealSum = 0;

  for (let i = 0; i < selectedItems.length; i++) {
    perMealSum += selectedItems[i].price;
  }

  return perMealSum * mealCount;
}

/**
 * Determines discount rate and amount from subtotal:
 * - Below Rs. 2,000 → 0%
 * - Rs. 2,000 to below Rs. 4,000 → 10%
 * - Rs. 4,000 or above → 15%
 */
function calculateDiscount(subtotal) {
  let rate = 0;

  if (subtotal >= 4000) {
    rate = 0.15;
  } else if (subtotal >= 2000) {
    rate = 0.10;
  } else {
    rate = 0;
  }

  const amount = Math.round(subtotal * rate);
  return {
    rate: rate,
    percent: Math.round(rate * 100),
    amount: amount
  };
}

/**
 * Calculates delivery fee:
 * - Home Delivery → Rs. 200
 * - Dine-in or Takeaway → Rs. 0
 */
function calculateDelivery(orderType) {
  if (orderType === "Home Delivery") {
    return 200;
  }
  return 0;
}

/**
 * Calculates final payable bill:
 * Final Payable = Subtotal − Discount + Delivery Charges.
 */
function calculateFinalBill(subtotal, discountAmount, deliveryCharge) {
  return subtotal - discountAmount + deliveryCharge;
}

/* ---------- 8. Inline Alert Helpers ---------- */
function showAlert(message) {
  orderAlert.textContent = message;
  orderAlert.classList.remove("d-none");
}

function hideAlert() {
  orderAlert.textContent = "";
  orderAlert.classList.add("d-none");
}

/* ---------- 9. Live Subtotal & UI Sync ---------- */
function updateLiveSubtotal() {
  const selectedItems = getSelectedItems();
  const mealCount = getMealCount();
  const subtotal = calculateSubtotal(selectedItems, mealCount);
  const discount = calculateDiscount(subtotal);

  // Count non-None items and update each category's header readout
  let chosenCount = 0;
  for (let i = 0; i < selectedItems.length; i++) {
    const entry = selectedItems[i];
    const readout = document.getElementById(`selected-${entry.id}`);
    if (entry.item !== "None") {
      chosenCount++;
      if (readout) {
        readout.textContent = `${entry.item} (${formatCurrency(entry.price)})`;
        readout.classList.add("has-selection");
      }
    } else if (readout) {
      readout.textContent = "None selected";
      readout.classList.remove("has-selection");
    }
  }

  liveSubtotalEl.textContent = formatCurrency(subtotal);
  const itemLabel = chosenCount === 1 ? "item" : "items";
  const mealLabel = mealCount === 1 ? "meal" : "meals";
  liveMetaTextEl.textContent = `${chosenCount} ${itemLabel} selected · ${mealCount} ${mealLabel}`;

  if (discount.percent > 0) {
    liveDiscountBadgeEl.textContent = `${discount.percent}% discount unlocked`;
    liveDiscountBadgeEl.classList.remove("d-none");
  } else {
    liveDiscountBadgeEl.classList.add("d-none");
  }

  if (chosenCount > 0) {
    hideAlert();
  }
}

/* ---------- 10. Part A: Customer Validation & Unlocking ---------- */
function validateCustomerField(field) {
  const value = field.value.trim();
  let isValid = false;

  if (field === customerNameInput) {
    isValid = value.length >= 2;
  } else if (field === contactNumberInput) {
    // Strip spaces, dashes, plus signs to verify at least 7 digits exist
    const digitsOnly = value.replace(/\D/g, "");
    isValid = digitsOnly.length >= 7;
  } else if (field === orderTypeSelect) {
    isValid = value !== "";
  }

  if (isValid) {
    field.classList.remove("is-invalid");
    field.classList.add("is-valid");
  } else {
    field.classList.remove("is-valid");
    field.classList.add("is-invalid");
  }

  return isValid;
}

function validateCustomerForm() {
  const nameOk = validateCustomerField(customerNameInput);
  const phoneOk = validateCustomerField(contactNumberInput);
  const typeOk = validateCustomerField(orderTypeSelect);

  return nameOk && phoneOk && typeOk;
}

function setMenuUnlocked(unlocked) {
  isMenuUnlocked = unlocked;
  menuFieldset.disabled = !unlocked;
  barPlaceOrderBtn.disabled = !unlocked;
  barResetBtn.disabled = !unlocked;

  if (unlocked) {
    menuSection.classList.remove("menu-locked");
    menuLockNotice.classList.add("d-none");
    customerStatus.textContent = "Details saved · You can update them anytime.";
    customerStatus.classList.add("is-ready");
    menuStatus.textContent = "Select your items below. Subtotal updates live.";
  } else {
    menuSection.classList.add("menu-locked");
    menuLockNotice.classList.remove("d-none");
    customerStatus.textContent = "Fill in your details to unlock the menu.";
    customerStatus.classList.remove("is-ready");
    menuStatus.textContent = "Choose one option per category. Defaults to None.";
  }

  clampMealCountInput();
}

function handleStartOrder(event) {
  event.preventDefault();

  if (!validateCustomerForm()) {
    // Focus the first invalid field for smooth keyboard UX
    const firstInvalid = customerForm.querySelector(".is-invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  setMenuUnlocked(true);
  updateLiveSubtotal();
  menuSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- 11. Part D: Populate & Open Order Review Modal ---------- */
function populateOrderModal(billDetails) {
  // Switch back to review view in case a previous order was confirmed
  modalReviewView.classList.remove("d-none");
  modalConfirmView.classList.add("d-none");
  modalEyebrow.textContent = "Quick Bite Restaurant";
  orderReviewModalLabel.textContent = "Order Summary";

  // Populate customer header fields
  document.getElementById("modalCustomerName").textContent = billDetails.customerName;
  document.getElementById("modalContactNumber").textContent = billDetails.contactNumber;
  document.getElementById("modalOrderType").textContent = billDetails.orderType;
  document.getElementById("modalMealCount").textContent = String(billDetails.mealCount);

  // Build selected item rows dynamically
  const tbody = document.getElementById("modalItemsBody");
  tbody.innerHTML = "";

  let rowNumber = 1;
  for (let i = 0; i < billDetails.selectedItems.length; i++) {
    const entry = billDetails.selectedItems[i];
    if (entry.item === "None") continue;

    const lineTotal = entry.price * billDetails.mealCount;
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="col-index tabular-nums">${rowNumber}</td>
      <td>${entry.category}</td>
      <td>${entry.item}</td>
      <td class="text-end tabular-nums">${entry.price.toLocaleString("en-PK")}</td>
      <td class="text-end tabular-nums">${lineTotal.toLocaleString("en-PK")}</td>
    `;

    tbody.appendChild(tr);
    rowNumber++;
  }

  // Populate totals footer
  document.getElementById("modalSubtotal").textContent = billDetails.subtotal.toLocaleString("en-PK");
  document.getElementById("modalDiscountLabel").textContent = `Discount (${billDetails.discount.percent}%)`;

  const discountEl = document.getElementById("modalDiscountAmount");
  discountEl.textContent =
    billDetails.discount.amount > 0
      ? `−${billDetails.discount.amount.toLocaleString("en-PK")}`
      : "0";

  document.getElementById("modalDeliveryCharges").textContent = billDetails.delivery.toLocaleString("en-PK");
  document.getElementById("modalFinalTotal").textContent = formatCurrency(billDetails.finalTotal);

  // Pre-fill confirmation view fields
  document.getElementById("confirmCustomerName").textContent = billDetails.customerName;
  document.getElementById("confirmFinalAmount").textContent = formatCurrency(billDetails.finalTotal);
  document.getElementById("confirmOrderType").textContent = billDetails.orderType;
}

function handlePlaceOrder() {
  // Ensure customer details remain valid
  if (!validateCustomerForm()) {
    setMenuUnlocked(false);
    customerForm.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const selectedItems = getSelectedItems();
  const mealCount = clampMealCountInput();

  // Check if at least one non-None item was chosen
  let hasSelection = false;
  for (let i = 0; i < selectedItems.length; i++) {
    if (selectedItems[i].item !== "None") {
      hasSelection = true;
      break;
    }
  }

  if (!hasSelection) {
    showAlert("Please select at least one item from the menu before placing your order.");
    orderAlert.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  hideAlert();

  const orderType = orderTypeSelect.value;
  const subtotal = calculateSubtotal(selectedItems, mealCount);
  const discount = calculateDiscount(subtotal);
  const delivery = calculateDelivery(orderType);
  const finalTotal = calculateFinalBill(subtotal, discount.amount, delivery);

  populateOrderModal({
    customerName: customerNameInput.value.trim(),
    contactNumber: contactNumberInput.value.trim(),
    orderType: orderType,
    mealCount: mealCount,
    selectedItems: selectedItems,
    subtotal: subtotal,
    discount: discount,
    delivery: delivery,
    finalTotal: finalTotal
  });

  if (!reviewModalInstance) {
    reviewModalInstance = new bootstrap.Modal(orderReviewModalEl);
  }
  reviewModalInstance.show();
}

function handleConfirmOrder() {
  // Generate a readable order reference code (e.g., QB-4829)
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  document.getElementById("confirmOrderRef").textContent = `QB-${randomCode}`;

  modalEyebrow.textContent = "Thank You";
  orderReviewModalLabel.textContent = "Order Confirmed";
  modalReviewView.classList.add("d-none");
  modalConfirmView.classList.remove("d-none");
}

/* ---------- 12. Reset Functionality ---------- */
function resetMenuSelections() {
  for (let i = 0; i < menuData.length; i++) {
    const group = menuData[i];
    const noneRadio = document.getElementById(`${group.id}-none`);
    if (noneRadio) {
      noneRadio.checked = true;
    }
  }
  mealCountInput.value = "1";
  clampMealCountInput();
  hideAlert();
  updateLiveSubtotal();
}

function resetEverything() {
  customerForm.reset();
  const fields = [customerNameInput, contactNumberInput, orderTypeSelect];
  for (let i = 0; i < fields.length; i++) {
    fields[i].classList.remove("is-invalid", "is-valid");
  }

  resetMenuSelections();
  setMenuUnlocked(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- 13. Event Listeners ---------- */
function bindEvents() {
  // Part A: Customer form submission & live field clearing
  customerForm.addEventListener("submit", handleStartOrder);

  [customerNameInput, contactNumberInput, orderTypeSelect].forEach(function (field) {
    field.addEventListener("input", function () {
      if (field.classList.contains("is-invalid") || field.classList.contains("is-valid")) {
        validateCustomerField(field);
      }
    });
    field.addEventListener("change", function () {
      if (field.classList.contains("is-invalid") || field.classList.contains("is-valid")) {
        validateCustomerField(field);
      }
    });
  });

  // Part B: Menu radio changes (event delegation on #menuContainer)
  menuContainer.addEventListener("change", function (event) {
    if (event.target.matches('input[type="radio"]')) {
      updateLiveSubtotal();
    }
  });

  // Meal count input and stepper buttons
  mealCountInput.addEventListener("input", function () {
    updateLiveSubtotal();
  });

  mealCountInput.addEventListener("change", function () {
    clampMealCountInput();
    updateLiveSubtotal();
  });

  decreaseMealsBtn.addEventListener("click", function () {
    const current = getMealCount();
    if (current > 1) {
      mealCountInput.value = String(current - 1);
      clampMealCountInput();
      updateLiveSubtotal();
    }
  });

  increaseMealsBtn.addEventListener("click", function () {
    const current = getMealCount();
    if (current < 10) {
      mealCountInput.value = String(current + 1);
      clampMealCountInput();
      updateLiveSubtotal();
    }
  });

  // Place Order & Reset buttons (both inline and sticky subtotal bar)
  placeOrderBtn.addEventListener("click", handlePlaceOrder);
  barPlaceOrderBtn.addEventListener("click", handlePlaceOrder);

  resetOrderBtn.addEventListener("click", resetEverything);
  barResetBtn.addEventListener("click", resetEverything);

  // Part D: Modal confirmation & start new order
  confirmOrderBtn.addEventListener("click", handleConfirmOrder);
  newOrderBtn.addEventListener("click", resetEverything);
}

/* ---------- 14. App Initialization ---------- */
function init() {
  renderMenu();
  bindEvents();
  setMenuUnlocked(false);
  updateLiveSubtotal();
}

document.addEventListener("DOMContentLoaded", init);
