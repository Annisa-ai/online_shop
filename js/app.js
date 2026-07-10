// Main application controller
window.currentPage = "home";

window.setPage = function(page) {
    currentPage = page;
    renderApp();
};

window.showAuthModal = function() {
    showModal("Login ke Annisa Cosmetics", `
        <div class="space-y-4">
            <div id="auth-tabs" class="flex gap-2 mb-4 bg-pink-50 p-1 rounded-full">
                <button id="auth-login-tab" class="flex-1 py-2 rounded-full text-sm font-medium bg-white text-pink-700 shadow">Login</button>
                <button id="auth-register-tab" class="flex-1 py-2 rounded-full text-sm font-medium">Register</button>
            </div>
            <div id="auth-login-form">
                <input type="email" id="modal-login-email" placeholder="Email" class="w-full border border-pink-200 rounded-xl px-4 py-2.5 mb-3">
                <input type="password" id="modal-login-password" placeholder="Password" class="w-full border border-pink-200 rounded-xl px-4 py-2.5 mb-3">
                <button id="modal-do-login" class="w-full btn-primary py-2.5 rounded-xl">Masuk</button>
            </div>
            <div id="auth-register-form" class="hidden">
                <input type="text" id="modal-reg-name" placeholder="Nama Lengkap" class="w-full border border-pink-200 rounded-xl px-4 py-2.5 mb-3">
                <input type="email" id="modal-reg-email" placeholder="Email" class="w-full border border-pink-200 rounded-xl px-4 py-2.5 mb-3">
                <input type="password" id="modal-reg-password" placeholder="Password (min 6)" class="w-full border border-pink-200 rounded-xl px-4 py-2.5 mb-3">
                <button id="modal-do-register" class="w-full bg-pink-400 hover:bg-pink-500 text-white py-2.5 rounded-xl font-medium transition">Daftar</button>
            </div>
        </div>
    `);
    
    const loginTab = document.getElementById("auth-login-tab");
    const registerTab = document.getElementById("auth-register-tab");
    const loginForm = document.getElementById("auth-login-form");
    const registerForm = document.getElementById("auth-register-form");
    
    if (loginTab && registerTab) {
        loginTab.onclick = () => {
            loginForm.classList.remove("hidden");
            registerForm.classList.add("hidden");
            loginTab.classList.add("bg-white", "text-pink-700", "shadow");
            registerTab.classList.remove("bg-white", "text-pink-700", "shadow");
        };
        registerTab.onclick = () => {
            registerForm.classList.remove("hidden");
            loginForm.classList.add("hidden");
            registerTab.classList.add("bg-white", "text-pink-700", "shadow");
            loginTab.classList.remove("bg-white", "text-pink-700", "shadow");
        };
    }
    
    document.getElementById("modal-do-login")?.addEventListener("click", () => {
        const email = document.getElementById("modal-login-email").value;
        const pwd = document.getElementById("modal-login-password").value;
        if (login(email, pwd)) {
            document.querySelector(".modal-overlay")?.remove();
            renderApp();
        }
    });
    
    document.getElementById("modal-do-register")?.addEventListener("click", () => {
        const name = document.getElementById("modal-reg-name").value;
        const email = document.getElementById("modal-reg-email").value;
        const pwd = document.getElementById("modal-reg-password").value;
        if (name && email && pwd) {
            if (register(email, pwd, name)) {
                document.querySelector(".modal-overlay")?.remove();
                renderApp();
            }
        } else {
            showToast("Lengkapi semua data", "error");
        }
    });
};

window.renderHeroSection = function() {
    return `
        <div class="hero-section rounded-3xl mb-12 overflow-hidden">
            <div class="px-6 py-12 md:py-16">
                <div class="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div class="flex-1 text-center md:text-left">
                        <h1 class="text-4xl md:text-5xl font-light text-pink-700 mb-4">Annisa Cosmetics</h1>
                        <p class="text-gray-600 text-lg mb-6">Temukan kecantikan sejati dengan produk kosmetik berkualitas tinggi dari Annisa. Dirancang untuk membuat Anda tampil sempurna setiap hari.</p>
                        <div class="flex gap-4 justify-center md:justify-start">
                            <button onclick="setPage('products')" class="btn-primary flex items-center gap-2">
                                <i class="fas fa-shopping-bag"></i> Belanja Sekarang
                            </button>
                            <button onclick="showAuthModal()" class="btn-outline flex items-center gap-2">
                                <i class="fas fa-user"></i> Login / Daftar
                            </button>
                        </div>
                    </div>
                    <div class="flex-1 flex justify-center">
                        <div class="relative">
                            <div class="w-64 h-64 md:w-80 md:h-80 bg-gradient-to-br from-pink-200 to-pink-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-female text-pink-400 text-7xl"></i>
                            </div>
                            <div class="absolute -top-4 -right-4 bg-white rounded-full p-3 shadow-lg">
                                <i class="fas fa-heart text-pink-500 text-2xl"></i>
                            </div>
                            <div class="absolute -bottom-4 -left-4 bg-white rounded-full p-3 shadow-lg">
                                <i class="fas fa-star text-amber-400 text-2xl"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
};

window.renderKeunggulanSection = function() {
    return `
        <div class="mb-12">
            <h2 class="text-2xl md:text-3xl font-light text-pink-800 text-center mb-8">Keunggulan Kami</h2>
            <div class="w-16 h-0.5 bg-pink-300 mx-auto mb-8"></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div class="bg-white rounded-2xl p-6 text-center border border-pink-100 card-hover hover:shadow-lg">
                    <div class="w-14 h-14 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-certificate text-pink-500 text-2xl"></i>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Kualitas Produk</h3>
                    <p class="text-sm text-gray-500">Produk kosmetik berkualitas tinggi dengan bahan-bahan terbaik dan aman digunakan.</p>
                </div>
                <div class="bg-white rounded-2xl p-6 text-center border border-pink-100 card-hover hover:shadow-lg">
                    <div class="w-14 h-14 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-truck text-pink-500 text-2xl"></i>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Pengiriman Cepat</h3>
                    <p class="text-sm text-gray-500">Proses pengiriman yang cepat dan tepat waktu ke seluruh Indonesia.</p>
                </div>
                <div class="bg-white rounded-2xl p-6 text-center border border-pink-100 card-hover hover:shadow-lg">
                    <div class="w-14 h-14 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-tag text-pink-500 text-2xl"></i>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Harga Terbaik</h3>
                    <p class="text-sm text-gray-500">Harga kompetitif dengan penawaran dan diskon spesial setiap minggunya.</p>
                </div>
                <div class="bg-white rounded-2xl p-6 text-center border border-pink-100 card-hover hover:shadow-lg">
                    <div class="w-14 h-14 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-headset text-pink-500 text-2xl"></i>
                    </div>
                    <h3 class="font-semibold text-gray-800 mb-2">Pelayanan Terpercaya</h3>
                    <p class="text-sm text-gray-500">Tim customer service siap membantu Anda 24/7 dengan ramah dan profesional.</p>
                </div>
            </div>
        </div>
    `;
};

window.renderFooter = function() {
    return `
        <footer class="bg-white border-t border-pink-100 mt-12">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <!-- Logo & Description -->
                    <div class="md:col-span-1">
                        <div class="text-2xl font-light tracking-wide text-pink-700 mb-3 cursor-pointer" onclick="setPage('home')">
                            Annisa <span class="text-xs font-normal text-pink-400">Cosmetics</span>
                        </div>
                        <p class="text-sm text-gray-500">Temukan kecantikan sejati dengan produk kosmetik berkualitas tinggi dari Annisa.</p>
                    </div>
                    <!-- Navigation -->
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-3">Navigasi</h4>
                        <ul class="space-y-2 text-sm text-gray-500">
                            <li><button onclick="setPage('home')" class="hover:text-pink-600 transition">Home</button></li>
                            <li><button onclick="setPage('products')" class="hover:text-pink-600 transition">Produk</button></li>
                            <li><button onclick="setPage('cart')" class="hover:text-pink-600 transition">Keranjang</button></li>
                            <li><button onclick="setPage('wishlist')" class="hover:text-pink-600 transition">Favorit</button></li>
                        </ul>
                    </div>
                    <!-- Contact -->
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-3">Kontak</h4>
                        <ul class="space-y-2 text-sm text-gray-500">
                            <li class="flex items-center gap-2"><i class="fas fa-phone text-pink-400 w-4"></i> +62 812-3456-7890</li>
                            <li class="flex items-center gap-2"><i class="fas fa-envelope text-pink-400 w-4"></i> info@annisa-cosmetics.com</li>
                            <li class="flex items-center gap-2"><i class="fas fa-map-marker-alt text-pink-400 w-4"></i> Jakarta, Indonesia</li>
                        </ul>
                    </div>
                    <!-- Social Media -->
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-3">Ikuti Kami</h4>
                        <div class="flex gap-3">
                            <a href="#" class="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 hover:bg-pink-100 transition">
                                <i class="fab fa-instagram"></i>
                            </a>
                            <a href="#" class="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 hover:bg-pink-100 transition">
                                <i class="fab fa-facebook-f"></i>
                            </a>
                            <a href="#" class="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 hover:bg-pink-100 transition">
                                <i class="fab fa-twitter"></i>
                            </a>
                            <a href="#" class="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 hover:bg-pink-100 transition">
                                <i class="fab fa-youtube"></i>
                            </a>
                        </div>
                    </div>
                </div>
                <div class="border-t border-pink-100 mt-8 pt-6 text-center text-sm text-gray-400">
                    &copy; ${new Date().getFullYear()} Annisa Cosmetics. All rights reserved.
                </div>
            </div>
        </footer>
    `;
};

window.renderNavbar = function() {
    const user = getCurrentUser();
    const cartCount = getCartCount();
    
    return `
        <nav class="bg-white/80 backdrop-blur-md sticky top-0 z-40 rounded-2xl shadow-sm border border-pink-100 px-5 py-3 mb-7 flex flex-wrap items-center justify-between">
            <!-- Left: Logo -->
            <div onclick="setPage('home')" class="text-2xl font-light tracking-wide text-pink-700 cursor-pointer order-1">
                Annisa <span class="text-xs font-normal text-pink-400">Cosmetics</span>
            </div>
            <!-- Center: Home & Produk -->
            <div class="flex gap-1 sm:gap-3 items-center order-3 sm:order-2 w-full sm:w-auto mt-3 sm:mt-0 justify-center">
                <button onclick="setPage('home')" class="px-4 py-1.5 rounded-full text-sm ${currentPage === 'home' ? 'bg-pink-100 text-pink-700 font-medium shadow-sm' : 'text-gray-600 hover:bg-pink-50'}">
                    <i class="fas fa-home mr-1"></i> Home
                </button>
                <button onclick="setPage('products')" class="px-4 py-1.5 rounded-full text-sm ${currentPage === 'products' ? 'bg-pink-100 text-pink-700 font-medium shadow-sm' : 'text-gray-600 hover:bg-pink-50'}">
                    <i class="fas fa-store mr-1"></i> Produk
                </button>
            </div>
            <!-- Right: Cart, Favorit, User -->
            <div class="flex gap-1 sm:gap-3 items-center flex-wrap order-2 sm:order-3">
                <button onclick="setPage('cart')" class="relative px-3 py-1.5 rounded-full text-sm ${currentPage === 'cart' ? 'bg-pink-100 text-pink-700' : 'text-gray-600 hover:bg-pink-50'}">
                    <i class="fas fa-shopping-bag mr-1"></i> Cart
                    <span class="cart-count-badge absolute -top-1 -right-1 bg-pink-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center ${cartCount > 0 ? '' : 'hidden'}">${cartCount}</span>
                </button>
                <button onclick="setPage('wishlist')" class="px-3 py-1.5 rounded-full text-sm ${currentPage === 'wishlist' ? 'bg-pink-100 text-pink-700' : 'text-gray-600 hover:bg-pink-50'}">
                    <i class="fas fa-heart mr-1"></i> Favorit
                </button>
                ${user ? `
                    <div class="relative group">
                        <button class="px-3 py-1.5 rounded-full text-sm text-gray-600 hover:bg-pink-50 flex items-center gap-2">
                            <i class="fas fa-user-circle"></i> ${user.fullname.split(' ')[0]}
                            <i class="fas fa-chevron-down text-xs"></i>
                        </button>
                        <div class="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-pink-100 hidden group-hover:block z-50">
                            <div class="p-3 border-b border-pink-100">
                                <p class="text-sm font-medium">${user.fullname}</p>
                                <p class="text-xs text-gray-500">${user.email}</p>
                            </div>
                            <button onclick="setPage('history')" class="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-pink-50 flex items-center gap-2">
                                <i class="fas fa-clock text-pink-400 w-4"></i> Riwayat Pesanan
                            </button>
                            <button onclick="logout()" class="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-pink-50 rounded-b-xl flex items-center gap-2 border-t border-pink-50">
                                <i class="fas fa-sign-out-alt w-4"></i> Logout
                            </button>
                        </div>
                    </div>
                ` : `
                    <button onclick="showAuthModal()" class="px-3 py-1.5 rounded-full text-sm bg-pink-500 text-white hover:bg-pink-600">
                        <i class="fas fa-user mr-1"></i> Login
                    </button>
                `}
            </div>
        </nav>
    `;
};

window.renderMainContent = async function() {
    if (currentPage === "home") {
        return `
            ${renderHeroSection()}
            <!-- Featured Products Section -->
            <div class="mb-6">
                <h2 class="text-2xl md:text-3xl font-light text-pink-800">Produk Unggulan</h2>
                <div class="w-16 h-0.5 bg-pink-300 mt-1 mb-6"></div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12" id="products-grid">
                <div class="col-span-full text-center py-12">
                    <div class="spinner"></div>
                    <p class="text-gray-500 mt-2">Memuat produk...</p>
                </div>
            </div>
            ${renderKeunggulanSection()}
            ${renderFooter()}
        `;
    } else if (currentPage === "products") {
        const categories = await getAllCategories();
        
        return `
            <div class="mb-6">
                <h2 class="text-2xl md:text-3xl font-light text-pink-800">Katalog Produk</h2>
                <div class="w-16 h-0.5 bg-pink-300 mt-1 mb-6"></div>
            </div>
            <div class="mb-6 flex flex-col sm:flex-row gap-3 justify-between items-center">
                <div class="relative w-full sm:w-72">
                    <i class="fas fa-search absolute left-3 top-3 text-pink-300"></i>
                    <input type="text" id="search-input" placeholder="Cari produk..." class="pl-10 pr-4 py-2 w-full border border-pink-200 rounded-full" value="${searchKeyword}">
                </div>
                <div class="flex gap-2 flex-wrap">
                    <select id="category-filter" class="border border-pink-200 rounded-full px-4 py-2 bg-white text-sm">
                        ${categories.map(cat => `<option value="${cat}" ${filterCategory === cat ? "selected" : ""}>${cat === "all" ? "Semua Kategori" : cat}</option>`).join("")}
                    </select>
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="products-grid">
                <div class="col-span-full text-center py-12">
                    <div class="spinner"></div>
                    <p class="text-gray-500 mt-2">Memuat produk...</p>
                </div>
            </div>
            ${renderFooter()}
        `;
    } else if (currentPage === "cart") {
        return `<div id="cart-container"></div>${renderFooter()}`;
    } else if (currentPage === "checkout") {
        return renderCheckoutPage();
    } else if (currentPage === "wishlist") {
        return renderWishlistPage();
    } else if (currentPage === "history") {
        return await renderHistoryPage();
    }
    return "";
};

window.loadProductsGrid = async function() {
    const grid = document.getElementById("products-grid");
    if (grid) {
        grid.innerHTML = await renderProductGrid();
    }
};

window.renderApp = async function() {
    const root = document.getElementById("app");
    
    const navbar = renderNavbar();
    const pageTitle = currentPage !== "home" && currentPage !== "products" ? `
        <div class="mb-6">
            <h2 class="text-2xl md:text-3xl font-light text-pink-800">${currentPage === "cart" ? "Keranjang Belanja" : currentPage === "checkout" ? "Checkout" : currentPage === "wishlist" ? "Produk Favorit" : "Riwayat Pesanan"}</h2>
            <div class="w-16 h-0.5 bg-pink-300 mt-1"></div>
        </div>
    ` : "";
    
    root.innerHTML = `
        ${navbar}
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            ${pageTitle}
            <div id="dynamic-content" class="mb-8">
                <div class="text-center py-12">
                    <div class="spinner"></div>
                    <p class="text-gray-500 mt-2">Memuat...</p>
                </div>
            </div>
        </div>
    `;
    
    const dynamicContent = document.getElementById("dynamic-content");
    if (dynamicContent) {
        dynamicContent.innerHTML = await renderMainContent();
    }
    
    if (currentPage === "home" || currentPage === "products") {
        const searchInput = document.getElementById("search-input");
        const categorySelect = document.getElementById("category-filter");
        
        if (searchInput) {
            searchInput.addEventListener("input", (e) => {
                searchKeyword = e.target.value;
                loadProductsGrid();
            });
        }
        
        if (categorySelect) {
            categorySelect.addEventListener("change", (e) => {
                filterCategory = e.target.value;
                loadProductsGrid();
            });
        }
        
        await loadProductsGrid();
    } else if (currentPage === "cart") {
        await renderCartPageContent();
    }
    
    updateCartCountDisplay();
};

// Initialize app
renderApp();