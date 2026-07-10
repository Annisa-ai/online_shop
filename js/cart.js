// Cart management
window.getCart = function() {
    const user = getCurrentUser();
    if (!user) return [];
    const carts = JSON.parse(localStorage.getItem("annisa_carts") || "{}");
    return carts[user.id] || [];
};

window.saveCart = function(cart) {
    const user = getCurrentUser();
    if (!user) return;
    const carts = JSON.parse(localStorage.getItem("annisa_carts") || "{}");
    carts[user.id] = cart;
    localStorage.setItem("annisa_carts", JSON.stringify(carts));
};

window.addToCart = async function(productId, quantity = 1) {
    const user = getCurrentUser();
    if (!user) {
        showToast("Silakan login terlebih dahulu", "error");
        showAuthModal();
        return;
    }
    
    const products = await getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const cart = getCart();
    const existing = cart.find(item => item.product.id === product.id);
    
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ product: { ...product }, quantity: quantity });
    }
    
    saveCart(cart);
    showToast("Ditambahkan ke keranjang", "success");
    updateCartCountDisplay();
    if (window.currentPage === "cart" && window.renderCartPageContent) {
        window.renderCartPageContent();
    }
};

window.updateCartItem = function(productId, newQty) {
    let cart = getCart();
    
    if (newQty <= 0) {
        cart = cart.filter(item => item.product.id !== productId);
    } else {
        const idx = cart.findIndex(i => i.product.id === productId);
        if (idx !== -1) cart[idx].quantity = newQty;
    }
    
    saveCart(cart);
    if (window.currentPage === "cart" && window.renderCartPageContent) {
        window.renderCartPageContent();
    }
    updateCartCountDisplay();
    showToast("Keranjang diperbarui", "success");
};

window.clearCart = function() {
    saveCart([]);
    if (window.currentPage === "cart" && window.renderCartPageContent) {
        window.renderCartPageContent();
    }
    updateCartCountDisplay();
    showToast("Keranjang dikosongkan", "success");
};

window.getCartTotal = function() {
    const cart = getCart();
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
};

window.getCartCount = function() {
    const cart = getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
};

window.updateCartCountDisplay = function() {
    const cartCount = getCartCount();
    const cartBadges = document.querySelectorAll(".cart-count-badge");
    cartBadges.forEach(badge => {
        if (cartCount > 0) {
            badge.textContent = cartCount;
            badge.classList.remove("hidden");
        } else {
            badge.classList.add("hidden");
        }
    });
};