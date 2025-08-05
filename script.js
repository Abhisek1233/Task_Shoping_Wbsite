const products = [
  {
    id: 1,
    name: "Sunburst Tracksuit",
    price: 150.0,
    image: "productImg/one.jpg",
  },
  {
    id: 2,
    name: "Urban Sportswear Combo",
    price: 150.0,
    image: "productImg/two.jpg",
  },
  {
    id: 3,
    name: "Oversized Knit & Coat",
    price: 150.0,
    image: "productImg/three.jpg",
  },
  {
    id: 4,
    name: "Premium Denim Set",
    price: 150.0,
    image: "productImg/four.jpg",
  },
  {
    id: 5,
    name: "Athletic Wear Bundle",
    price: 150.0,
    image: "productImg/five.jpg",
  },
  {
    id: 6,
    name: "Casual Street Style",
    price: 150.0,
    image: "productImg/six.jpg",
  },
];

// State management
let selectedProducts = [];
const DISCOUNT_THRESHOLD = 3;
const DISCOUNT_RATE = 0.3;

// DOM elements
const productsGrid = document.getElementById("productsGrid");
const progressFill = document.getElementById("progressFill");
const selectedProductsContainer = document.getElementById("selectedProducts");
const skeletonContainer = document.getElementById("skeletonContainer");
const actualProducts = document.getElementById("actualProducts");
const pricingSection = document.getElementById("pricingSection");
const discountRow = document.getElementById("discountRow");
const discountElement = document.getElementById("discount");
const totalElement = document.getElementById("total");
const addBundleBtn = document.getElementById("addBundleBtn");

// Initialize the application
function init() {
  renderProducts();
  updateUI();
}

// Render product cards
function renderProducts() {
  productsGrid.innerHTML = products
    .map(
      (product) => `
                <div class="product-card" data-product-id="${product.id}">
                    <div class="product-image">
                        <img src="${product.image}" alt="${
        product.name
      }" onerror="this.style.display='none'; this.parentNode.innerHTML='📦';">
                    </div>
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">$${product.price.toFixed(
                      2
                    )}</div>
                  <button class="add-to-bundle-btn" onclick="toggleProduct(${
                    product.id
                  })">
    <span class="btn-label">Add to Bundle</span>
    <span class="btn-icon">+</span>
</button>


                </div>
            `
    )
    .join("");
}

// Toggle product selection
function toggleProduct(productId) {
  const product = products.find((p) => p.id === productId);
  const productIndex = selectedProducts.findIndex((p) => p.id === productId);
  const productCard = document.querySelector(
    `[data-product-id="${productId}"]`
  );
  const button = productCard.querySelector(".add-to-bundle-btn");
  const buttonLabel = button.querySelector(".btn-label");
  const buttonIcon = button.querySelector(".btn-icon");

  if (productIndex === -1) {
    // Add product to selected list with quantity 1
    selectedProducts.push({ ...product, quantity: 1 });

    // Update button to show "Added to Bundle"
    buttonLabel.textContent = "Added to Bundle";
    buttonIcon.textContent = "✓";
    button.classList.add("added");
  } else {
    // Remove product from selected list
    selectedProducts.splice(productIndex, 1);

    // Update button to show "Add to Bundle"
    buttonLabel.textContent = "Add to Bundle";
    buttonIcon.textContent = "+";
    button.classList.remove("added");
  }

  updateUI();
}

function updateQuantity(productId, change) {
  const productIndex = selectedProducts.findIndex((p) => p.id === productId);
  if (productIndex !== -1) {
    selectedProducts[productIndex].quantity = Math.max(
      1,
      selectedProducts[productIndex].quantity + change
    );

    // Update only the quantity input value on the UI
    const product = selectedProducts[productIndex];
    const quantityInput = document.querySelector(
      `[data-product-id="${product.id}"] .quantity-input`
    );
    if (quantityInput) {
      quantityInput.value = product.quantity;
    }

    // Now call updateUI to reflect price updates
    updateUI(); // <-- This was missing
  }
}

// Remove product from bundle
function removeProduct(productId) {
  const productIndex = selectedProducts.findIndex((p) => p.id === productId);
  if (productIndex !== -1) {
    selectedProducts.splice(productIndex, 1);

    // Restore the product card button state
    const productCard = document.querySelector(
      `[data-product-id="${productId}"]`
    );
    const button = productCard.querySelector(".add-to-bundle-btn");
    const buttonLabel = button.querySelector(".btn-label");
    const buttonIcon = button.querySelector(".btn-icon");

    buttonLabel.textContent = "Add to Bundle";
    buttonIcon.textContent = "+";
    button.classList.remove("added");
    productCard.classList.remove("selected");

    updateUI();
  }
}

// Update UI based on current state
function updateUI() {
  updateProgress();
  updateSelectedProducts();
  updatePricing();
  updateCTAButton();
}

// Update progress bar
function updateProgress() {
  const count = selectedProducts.length;
  const percentage = Math.min((count / DISCOUNT_THRESHOLD) * 100, 100);
  progressFill.style.width = `${percentage}%`;
}

// Update selected products display
function updateSelectedProducts() {
  if (selectedProducts.length === 0) {
    skeletonContainer.style.display = "block";
    actualProducts.style.display = "none";
    return;
  }

  skeletonContainer.style.display = "none";
  actualProducts.style.display = "block";

  actualProducts.innerHTML = selectedProducts
    .map(
      (product) => `
                <div class="selected-product">
  <div class="selected-product-image">
    <img src="${product.image}" alt="${
        product.name
      }" onerror="this.style.display='none'; this.parentNode.innerHTML='📦';">
  </div>
  <div class="selected-product-info">
    <div class="selected-product-name">${product.name}</div>
    <div class="selected-product-price">$${product.price.toFixed(2)}</div>
    <div class="contr">
        <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateQuantity(${
              product.id
            }, -1)">−</button>
            <input type="text" class="quantity-input" value="${
              product.quantity
            }" readonly>
            <button class="quantity-btn" onclick="updateQuantity(${
              product.id
            }, 1)">+</button>
        </div>
   
    <button class="remove-btn" onclick="removeProduct(${product.id})">
    <img src="productImg/delete.jpg" alt="Delete" class="delete-icon" style="width: 30px; height: 30px; " />
    </button>
        </div>
     </div>
</div>

            `
    )
    .join("");
}

// Update pricing calculations
function updatePricing() {
  const subtotal = selectedProducts.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );
  const hasDiscount = selectedProducts.length >= DISCOUNT_THRESHOLD;
  const discountAmount = hasDiscount ? subtotal * DISCOUNT_RATE : 0;
  const total = subtotal - discountAmount;

  if (hasDiscount) {
    discountRow.style.display = "flex";
    discountElement.textContent = `- $${discountAmount.toFixed(2)} (30%)`;
  } else {
    discountRow.style.display = "none";
  }

  totalElement.textContent = `$${total.toFixed(2)}`;
}

// Update CTA button state
function updateCTAButton() {
  const isActive = selectedProducts.length >= DISCOUNT_THRESHOLD;
  const buttonText = addBundleBtn.querySelector("span:first-child");

  if (isActive) {
    if (bundleAdded) {
      addBundleBtn.classList.add("success");
      addBundleBtn.classList.remove("active");
      buttonText.textContent = "Added to Cart";
      addBundleBtn.querySelector(".btn-arrow").textContent = "✓";
    } else {
      addBundleBtn.classList.remove("success");
      addBundleBtn.classList.add("active");
      buttonText.textContent = `Add ${selectedProducts.length} Items to Cart`;
      addBundleBtn.querySelector(".btn-arrow").textContent = "›";
    }
  } else {
    // Not enough products, show default
    addBundleBtn.classList.remove("active", "success");
    const remaining = DISCOUNT_THRESHOLD - selectedProducts.length;
    buttonText.textContent = `Add ${remaining} Items to Proceed`;
    addBundleBtn.querySelector(".btn-arrow").textContent = "›";
    bundleAdded = false;
  }
}

let bundleAdded = false;

addBundleBtn.addEventListener("click", function () {
  const isActive = selectedProducts.length >= DISCOUNT_THRESHOLD;

  if (!isActive) return;

  if (!bundleAdded) {
    const subtotal = selectedProducts.reduce(
      (sum, product) => sum + product.price * product.quantity,
      0
    );
    const discountAmount = subtotal * DISCOUNT_RATE;
    const total = subtotal - discountAmount;

    const bundleData = {
      products: selectedProducts,
      subtotal: subtotal,
      discount: discountAmount,
      total: total,
      timestamp: new Date().toISOString(),
    };

    console.log("Bundle added to cart:", bundleData);
    bundleAdded = true;
  } else {
    console.log("Bundle removed from cart");
    bundleAdded = false;
  }

  updateCTAButton();
});

document.addEventListener("DOMContentLoaded", init);
