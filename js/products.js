// Products display and filtering
window.searchKeyword = "";
window.filterCategory = "all";

window.getFilteredProducts = async function() {
    let products = await getProducts();
    
    if (searchKeyword.trim() !== "") {
        products = products.filter(p => 
            p.name.toLowerCase().includes(searchKeyword.toLowerCase())
        );
    }
    
    if (filterCategory !== "all") {
        products = products.filter(p => p.category === filterCategory);
    }
    
    return products;
};

window.renderProductGrid = async function() {
    const products = await getFilteredProducts();
    const user = getCurrentUser();
    
    if (!products || products.length === 0) {
        return `
            <div class="col-span-full text-center py-16 bg-white/40 rounded-3xl">
                <i class="fas fa-search text-pink-300 text-4xl mb-3"></i>
                <p class="text-pink-400">Tidak ada produk yang cocok</p>
            </div>
        `;
    }
    
    // Ambil status wishlist jika user login
    let wishlistMap = {};
    if (user) {
        wishlistMap = await getWishlistStatusMap(user.email);
    }
    
    return products.map(product => {
        const isWishlisted = wishlistMap[product.id] || false;
        const heartIcon = isWishlisted ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
        
        return `
        <div class="card-product card-hover cursor-pointer" onclick="showProductDetail('${product.id}')">
            <div class="relative h-48 bg-pink-50 flex items-center justify-center p-4 overflow-hidden">
                <img src="${product.image}" alt="${product.name}" class="h-36 w-36 object-cover rounded-lg" 
                     onerror="this.src='https://placehold.co/300x300/fce7f3/ec489a?text=Annisa'">
                <!-- Wishlist Heart Button -->
                <button onclick="event.stopPropagation(); handleWishlistClick('${product.id}')" 
                    class="wishlist-heart ${isWishlisted ? 'active' : ''} absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-base transition-all hover:scale-110" 
                    data-product-id="${product.id}">
                    ${heartIcon}
                </button>
            </div>
            <div class="p-4">
                <div class="flex justify-between items-start">
                    <div>
                        <h3 class="font-semibold text-gray-800 text-sm">${product.name}</h3>
                        <p class="text-xs text-pink-400 mt-1">${product.category}</p>
                    </div>
                    <div class="flex items-center gap-1 text-amber-400 text-sm">
                        <i class="fas fa-star text-xs"></i>
                        <span class="text-gray-600">${product.rating}</span>
                    </div>
                </div>
                <div class="mt-3 flex justify-between items-center">
                    <span class="text-pink-600 font-bold text-base">${formatRupiah(product.price)}</span>
                    <button onclick="event.stopPropagation(); addToCart('${product.id}', 1)" 
                        class="w-9 h-9 rounded-full bg-pink-500 hover:bg-pink-600 text-white shadow flex items-center justify-center text-lg font-bold transition-all hover:scale-110">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `}).join("");
};

window.showProductDetail = async function(productId) {
    const products = await getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    showModal(product.name, `
        <div class="space-y-4">
            <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded-xl" 
                 onerror="this.src='https://placehold.co/400x400/fce7f3/ec489a?text=Annisa'">
            <p class="text-gray-600">${product.description || "Produk berkualitas dari Annisa Cosmetics"}</p>
            <div class="flex justify-between items-center">
                <div>
                    <span class="text-sm text-gray-500">Kategori</span>
                    <p class="font-medium">${product.category}</p>
                </div>
                <div>
                    <span class="text-sm text-gray-500">Rating</span>
                    <p class="font-medium"><i class="fas fa-star text-amber-400"></i> ${product.rating}</p>
                </div>
                <div>
                    <span class="text-sm text-gray-500">Stok</span>
                    <p class="font-medium">${product.stock} pcs</p>
                </div>
            </div>
            <div class="flex justify-between items-center pt-4 border-t">
                <span class="text-2xl font-bold text-pink-600">${formatRupiah(product.price)}</span>
                <button onclick="addToCart('${product.id}', 1); document.querySelector('.modal-overlay')?.remove()" class="btn-primary">
                    <i class="fas fa-cart-plus mr-2"></i> Tambah ke Keranjang
                </button>
            </div>
        </div>
    `);
};

window.getAllCategories = async function() {
    const products = await getProducts();
    const categories = ["all", ...new Set(products.map(p => p.category))];
    return categories;
};