// Utility functions
window.showToast = function(message, type = "info") {
    let toastDiv = document.getElementById("global-toast");
    if (!toastDiv) {
        const container = document.createElement("div");
        container.id = "global-toast";
        container.className = "fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50";
        document.body.appendChild(container);
        toastDiv = container;
    }
    
    const toast = document.createElement("div");
    let bgClass = "bg-pink-600";
    if (type === "success") bgClass = "bg-emerald-600";
    else if (type === "error") bgClass = "bg-rose-600";
    
    toast.className = `${bgClass} text-white px-5 py-3 rounded-2xl shadow-lg text-sm font-medium flex items-center gap-2 mb-2`;
    const icon = type === "success" ? "fa-check-circle" : "fa-info-circle";
    toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
    toastDiv.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 300);
    }, 2500);
};

window.generateTransactionId = function() {
    return "TRX" + Date.now() + "-" + Math.floor(Math.random() * 1000);
};

window.formatRupiah = function(amount) {
    return "Rp " + amount.toLocaleString("id-ID");
};

// Default image for products without image
window.DEFAULT_PRODUCT_IMAGE = "https://placehold.co/300x300/fce7f3/ec489a?text=Annisa";

window.resolveImageUrl = function(image) {
    if (!image) return window.DEFAULT_PRODUCT_IMAGE;
    if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image;
    if (image.startsWith("/")) return `http://localhost:3000${image}`;
    if (image.startsWith("uploads/")) return `http://localhost:3000/${image}`;
    return image;
};

// Map API product to frontend format
window.mapApiProduct = function(product) {
    return {
        id: String(product.id), // convert to string for frontend compatibility
        name: product.name,
        category: product.category_name || "Umum",
        price: parseFloat(product.price),
        image: window.resolveImageUrl(product.image),
        rating: 4.5 + Math.random() * 0.5, // rating random 4.5-5.0
        stock: product.stock,
        description: product.description || "Produk berkualitas dari Annisa Cosmetics",
    };
};

window.getProducts = async function() {
    if (window.cachedProducts) return window.cachedProducts;
    
    // Try loading from API first
    try {
        const response = await fetch("http://localhost:3000/api/products");
        if (response.ok) {
            const result = await response.json();
            if (result.success && Array.isArray(result.data)) {
                window.cachedProducts = result.data.map(window.mapApiProduct);
                console.log("Products loaded from API:", window.cachedProducts.length);
                return window.cachedProducts;
            } else {
                throw new Error("Invalid API response");
            }
        } else {
            throw new Error("API not reachable");
        }
    } catch (error) {
        console.warn("API unavailable, loading from local JSON:", error.message);
    }
    
    // Fallback: load from local data/products.json
    try {
        const response = await fetch("data/products.json");
        if (response.ok) {
            const result = await response.json();
            if (result && Array.isArray(result.products)) {
                window.cachedProducts = result.products.map(p => ({
                    id: String(p.id),
                    name: p.name,
                    category: p.category || "Umum",
                    price: parseFloat(p.price),
                    image: window.resolveImageUrl(p.image),
                    rating: p.rating || 4.5,
                    stock: p.stock || 0,
                    description: p.description || "Produk berkualitas dari Annisa Cosmetics",
                }));
                console.log("Products loaded from local JSON:", window.cachedProducts.length);
                return window.cachedProducts;
            }
        }
    } catch (error) {
        console.error("Failed to load local products:", error.message);
    }
    
    showToast("Gagal memuat produk", "error");
    return [];
};

window.showModal = function(title, content) {
    const modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-semibold text-gray-800">${title}</h3>
                <button onclick="this.closest('.modal-overlay').remove()" class="text-gray-400 hover:text-gray-600 text-xl">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div>${content}</div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.remove();
    });
};