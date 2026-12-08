/* Kesarwani Juice & Fruit Plaza - website interactions */

const menuToggle =
    document.getElementById("menu-toggle") ||
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("nav-links") ||
    document.querySelector(".nav-links");

if (menuToggle !== null && navLinks !== null) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("show");
    });
}

/* Cart is saved in the browser so it remains available between pages. */
let cart = [];

if (localStorage.getItem("kesarwaniCart") !== null) {
    cart = JSON.parse(localStorage.getItem("kesarwaniCart"));
}

function saveCart() {
    localStorage.setItem("kesarwaniCart", JSON.stringify(cart));
}

function getCartCount() {
    let count = 0;
    for (let i = 0; i < cart.length; i++) {
        count += Number(cart[i].quantity);
    }
    return count;
}

function updateCartCount() {
    const countElements = document.getElementsByClassName("cart-count");
    for (let i = 0; i < countElements.length; i++) {
        countElements[i].textContent = getCartCount();
    }
}

function getCartTotal() {
    let total = 0;
    for (let i = 0; i < cart.length; i++) {
        total += Number(cart[i].price) * Number(cart[i].quantity);
    }
    return total;
}

/* Add the chosen product size to the cart. */
const addButtons = document.getElementsByClassName("add-to-cart");

for (let i = 0; i < addButtons.length; i++) {
    addButtons[i].addEventListener("click", function () {
        const productName = this.getAttribute("data-name");
        let productSize = this.getAttribute("data-size");
        let productPrice = this.getAttribute("data-price");

        // Menu cards provide small/large prices; ask the customer which size they want.
        if (productPrice === null) {
            const smallPrice = this.getAttribute("data-small-price");
            const largePrice = this.getAttribute("data-large-price");

            if (smallPrice !== null && largePrice !== null) {
                const sizeChoice = window.prompt(
                    "Choose size for " + productName + ":\\nEnter S for Small (₹" +
                    smallPrice + ") or L for Large (₹" + largePrice + ").",
                    "S"
                );

                if (sizeChoice === null) {
                    return;
                }

                const normalizedChoice = sizeChoice.trim().toLowerCase();
                if (normalizedChoice === "s" || normalizedChoice === "small" || normalizedChoice === "1") {
                    productSize = "Small";
                    productPrice = smallPrice;
                } else if (normalizedChoice === "l" || normalizedChoice === "large" || normalizedChoice === "2") {
                    productSize = "Large";
                    productPrice = largePrice;
                } else {
                    alert("Please enter S for Small or L for Large.");
                    return;
                }
            }
        }

        if (productName !== null && productSize !== null && productPrice !== null) {
            let found = false;

            for (let j = 0; j < cart.length; j++) {
                if (cart[j].name === productName && cart[j].size === productSize) {
                    cart[j].quantity += 1;
                    found = true;
                    break;
                }
            }

            if (found === false) {
                cart.push({
                    name: productName,
                    size: productSize,
                    price: Number(productPrice),
                    quantity: 1
                });
            }

            saveCart();
            updateCartCount();
            alert(productName + " (" + productSize + ") added to your cart.");
        }
    });
}

/* Render the cart page. */
const cartItems = document.getElementById("cart-items");
const emptyCart = document.getElementById("empty-cart");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");

function renderCart() {
    if (cartItems === null) {
        return;
    }

    cartItems.innerHTML = "";
    const total = getCartTotal();

    if (cart.length === 0) {
        if (emptyCart !== null) {
            emptyCart.classList.remove("is-hidden");
        }
        if (checkoutButton !== null) {
            checkoutButton.classList.add("is-hidden");
        }
    } else {
        if (emptyCart !== null) {
            emptyCart.classList.add("is-hidden");
        }
        if (checkoutButton !== null) {
            checkoutButton.classList.remove("is-hidden");
        }

        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            const itemBox = document.createElement("div");
            itemBox.className = "cart-item";

            const details = document.createElement("div");
            details.className = "cart-item-details";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const size = document.createElement("p");
            size.textContent = item.size + " • ₹" + item.price + " each";

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + item.quantity;

            const controls = document.createElement("div");
            controls.className = "cart-item-controls";

            const minusButton = document.createElement("button");
            minusButton.type = "button";
            minusButton.textContent = "−";
            minusButton.addEventListener("click", function () {
                changeQuantity(i, -1);
            });

            const plusButton = document.createElement("button");
            plusButton.type = "button";
            plusButton.textContent = "+";
            plusButton.addEventListener("click", function () {
                changeQuantity(i, 1);
            });

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.addEventListener("click", function () {
                cart.splice(i, 1);
                saveCart();
                updateCartCount();
                renderCart();
            });

            controls.append(minusButton);
            controls.append(plusButton);
            controls.append(removeButton);
            details.append(name);
            details.append(size);
            details.append(quantity);
            itemBox.append(details);
            itemBox.append(controls);
            cartItems.append(itemBox);
        }
    }

    if (cartSubtotal !== null) {
        cartSubtotal.textContent = "₹" + total;
    }
    if (cartTotal !== null) {
        cartTotal.textContent = "₹" + total;
    }
}

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    updateCartCount();
    renderCart();
}

/* Render checkout summary and delivery/pickup details. */
const checkoutItems = document.getElementById("checkout-items");
const checkoutSubtotal = document.getElementById("checkout-subtotal");
const checkoutTotal = document.getElementById("checkout-total");

function renderCheckout() {
    if (checkoutItems === null) {
        return;
    }

    checkoutItems.innerHTML = "";
    let total = getCartTotal();

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "checkout-empty";
        emptyMessage.textContent = "Your cart is empty. Please add products first.";
        checkoutItems.append(emptyMessage);
    } else {
        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            const row = document.createElement("div");
            row.className = "checkout-item";

            const itemText = document.createElement("span");
            itemText.textContent = item.name + " (" + item.size + ") × " + item.quantity;

            const itemPrice = document.createElement("strong");
            itemPrice.textContent = "₹" + (Number(item.price) * Number(item.quantity));

            row.append(itemText);
            row.append(itemPrice);
            checkoutItems.append(row);
        }
    }

    if (checkoutSubtotal !== null) {
        checkoutSubtotal.textContent = "₹" + total;
    }
    if (checkoutTotal !== null) {
        checkoutTotal.textContent = "₹" + total;
    }
}

const homeDelivery = document.getElementById("home-delivery");
const selfPickup = document.getElementById("self-pickup");
const deliveryAddressSection = document.getElementById("delivery-address-section");
const pickupInformation = document.getElementById("pickup-information");

if (homeDelivery !== null && selfPickup !== null) {
    homeDelivery.addEventListener("change", function () {
        if (deliveryAddressSection !== null) {
            deliveryAddressSection.classList.remove("is-hidden");
        }
        if (pickupInformation !== null) {
            pickupInformation.classList.remove("is-visible");
        }
    });

    selfPickup.addEventListener("change", function () {
        if (deliveryAddressSection !== null) {
            deliveryAddressSection.classList.add("is-hidden");
        }
        if (pickupInformation !== null) {
            pickupInformation.classList.add("is-visible");
        }
    });
}

/* WhatsApp number must be confirmed by the shop before this feature is used. */
const whatsappOrderButton = document.getElementById("whatsapp-order-button");

if (whatsappOrderButton !== null) {
    whatsappOrderButton.addEventListener("click", function () {
        const customerName = document.getElementById("customer-name").value.trim();
        const customerMobile = document.getElementById("customer-mobile").value.trim();
        const customerAddress = document.getElementById("customer-address").value.trim();
        const deliveryOption = document.querySelector('input[name="delivery-type"]:checked');
        const paymentOption = document.querySelector('input[name="payment-type"]:checked');

        if (cart.length === 0) {
            alert("Your cart is empty. Please add products first.");
            return;
        }
        if (customerName === "") {
            alert("Please enter your full name.");
            return;
        }
        if (customerMobile.length !== 10 || isNaN(Number(customerMobile))) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }
        if (deliveryOption === null) {
            alert("Please choose Home Delivery or Self-Pickup.");
            return;
        }
        if (deliveryOption.value === "Home Delivery" && customerAddress === "") {
            alert("Please enter your delivery address.");
            return;
        }
        if (paymentOption === null) {
            alert("Please select a payment preference.");
            return;
        }

        /* Replace this only after the owner confirms the shop's WhatsApp number. */
        const shopWhatsAppNumber = "91XXXXXXXXXX";
        if (shopWhatsAppNumber === "91XXXXXXXXXX") {
            alert("The shop's WhatsApp order number has not been confirmed yet.");
            return;
        }

        let message = "Namaste Kesarwani Juice & Fruit Plaza!%0A%0A";
        message += "I would like to place an order.%0A%0A";
        message += "CUSTOMER DETAILS%0A";
        message += "Name: " + encodeURIComponent(customerName) + "%0A";
        message += "Mobile: " + encodeURIComponent(customerMobile) + "%0A";
        message += "Order type: " + encodeURIComponent(deliveryOption.value) + "%0A";

        if (deliveryOption.value === "Home Delivery") {
            message += "Address: " + encodeURIComponent(customerAddress) + "%0A";
        }

        message += "%0AORDER DETAILS%0A";
        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            message += encodeURIComponent(item.name + " - " + item.size + " × " + item.quantity + " = ₹" + (item.price * item.quantity)) + "%0A";
        }

        message += "%0ASubtotal: " + encodeURIComponent("₹" + getCartTotal()) + "%0A";
        message += "Delivery charges: To be confirmed%0A";
        message += "Payment preference: " + encodeURIComponent(paymentOption.value) + "%0A%0A";
        message += "Please confirm availability, final charges and payment instructions.";

        window.location.href = "https://wa.me/" + shopWhatsAppNumber + "?text=" + message;
    });
}

updateCartCount();
renderCart();
renderCheckout();