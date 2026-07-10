// Checkout logic
window.selectedPayment = "transfer";

window.selectPayment = function(method) {
    window.selectedPayment = method;
    
    const transferInfo = document.getElementById("payment-transfer-info");
    const codInfo = document.getElementById("payment-cod-info");
    const transferRadio = document.getElementById("payment-transfer-radio");
    const codRadio = document.getElementById("payment-cod-radio");
    
    if (transferRadio) transferRadio.checked = (method === "transfer");
    if (codRadio) codRadio.checked = (method === "cod");
    
    if (transferInfo) {
        transferInfo.classList.toggle("hidden", method !== "transfer");
    }
    if (codInfo) {
        codInfo.classList.toggle("hidden", method !== "cod");
    }
};

window.saveOrder = function(order) {
    const user = getCurrentUser();
    if (!user) return false;
    
    const orders = JSON.parse(localStorage.getItem("annisa_orders") || "{}");
    const userOrders = orders[user.id] || [];
    userOrders.unshift(order);
    orders[user.id] = userOrders;
    localStorage.setItem("annisa_orders", JSON.stringify(orders));
    return true;
};

window.normalizeProductId = function(productId) {
    if (productId === null || productId === undefined || productId === "") return null;
    const rawValue = String(productId).trim();
    if (!rawValue) return null;
    const match = rawValue.match(/\d+/);
    if (match) return Number(match[0]);
    const numericValue = Number(rawValue);
    return Number.isFinite(numericValue) ? numericValue : null;
};

window.processCheckout = async function(formData) {
    const user = getCurrentUser();
    if (!user) {
        showToast("Silakan login terlebih dahulu", "error");
        return false;
    }
    
    const cart = getCart();
    
    if (cart.length === 0) {
        showToast("Keranjang kosong", "error");
        return false;
    }
    
    const totalAmount = getCartTotal();
    
    // Prepare request body for API
    const requestBody = {
        customer_name: formData.name,
        customer_email: user.email,
        customer_phone: formData.phone,
        shipping_address: formData.address,
        payment_method: formData.payment_method || "transfer",
        items: cart.map(item => ({
            product_id: window.normalizeProductId(item.product.id),
            product_name: item.product.name,
            price: Number(item.product.price) || 0,
            stock: Number(item.product.stock) || 0,
            quantity: item.quantity
        }))
    };

    try {
        const response = await fetch("http://localhost:3000/api/checkout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestBody)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Gagal checkout");
        }

        // Save order locally for history display
        const transaction = {
            id: generateTransactionId(),
            date: new Date().toISOString(),
            customer: {
                name: formData.name,
                address: formData.address,
                phone: formData.phone
            },
            items: cart.map(item => ({
                id: item.product.id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                subtotal: item.product.price * item.quantity
            })),
            total: totalAmount,
            payment_method: formData.payment_method || "transfer",
            status: "Completed"
        };
        
        saveOrder(transaction);
        clearCart();
        showToast("Checkout berhasil! Terima kasih", "success");

        // Open WhatsApp link if available
        if (result.data && result.data.whatsapp_link) {
            window.open(result.data.whatsapp_link, "_blank");
        }

        return true;
    } catch (error) {
        console.error("Checkout error:", error.message);
        showToast(error.message || "Gagal melakukan checkout", "error");
        return false;
    }
};

window.renderCartPageContent = async function() {
    const cart = getCart();
    const container = document.getElementById("cart-container");
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="bg-white rounded-3xl shadow-sm p-12 text-center">
                <i class="fas fa-shopping-bag text-pink-200 text-5xl mb-4"></i>
                <p class="text-gray-500">Keranjang belanja kosong</p>
                <button onclick="setPage('products')" class="mt-4 btn-primary">Belanja Sekarang</button>
            </div>
        `;
        return;
    }
    
    let subtotal = 0;
    const itemsHtml = cart.map(item => {
        const totalItem = item.product.price * item.quantity;
        subtotal += totalItem;
        return `
            <div class="flex flex-wrap md:flex-nowrap gap-4 items-center border-b border-pink-100 pb-4 mb-4">
                <div class="w-20 h-20 bg-pink-50 rounded-xl flex items-center justify-center">
                    <img src="${item.product.image}" class="max-h-16 object-cover rounded" 
                         onerror="this.src='https://placehold.co/100x100/fce7f3/ec489a?text=Product'">
                </div>
                <div class="flex-1 min-w-[150px]">
                    <h3 class="font-medium">${item.product.name}</h3>
                    <p class="text-pink-500 text-sm">${formatRupiah(item.product.price)}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="updateCartItem('${item.product.id}', ${item.quantity - 1})" class="qty-btn">
                        <i class="fas fa-minus text-xs"></i>
                    </button>
                    <span class="w-8 text-center font-medium">${item.quantity}</span>
                    <button onclick="updateCartItem('${item.product.id}', ${item.quantity + 1})" class="qty-btn">
                        <i class="fas fa-plus text-xs"></i>
                    </button>
                </div>
                <div class="w-28 text-right font-semibold">${formatRupiah(totalItem)}</div>
                <button onclick="updateCartItem('${item.product.id}', 0)" class="text-rose-400 hover:text-rose-600">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
    }).join("");
    
    container.innerHTML = `
        <div class="bg-white rounded-3xl shadow-sm p-6 md:p-8">
            <h2 class="text-2xl font-semibold text-gray-800 mb-5">Keranjang Belanja</h2>
            ${itemsHtml}
            <div class="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 border-t border-pink-200">
                <div class="text-lg font-bold text-gray-800">Total: <span class="text-pink-600">${formatRupiah(subtotal)}</span></div>
                <div class="flex gap-3 mt-3 sm:mt-0">
                    <button onclick="clearCart()" class="btn-outline">Kosongkan</button>
                    <button onclick="setPage('checkout')" class="btn-primary">Lanjut Checkout</button>
                </div>
            </div>
        </div>
    `;
};

window.renderCheckoutPage = function() {
    const user = getCurrentUser();
    if (!user) {
        return `
            <div class="bg-white rounded-3xl p-8 text-center">
                <i class="fas fa-lock text-pink-300 text-4xl mb-3"></i>
                <p class="text-gray-600">Silakan login terlebih dahulu untuk checkout</p>
                <button onclick="showAuthModal()" class="mt-4 btn-primary">Login Sekarang</button>
            </div>
        `;
    }
    
    const cart = getCart();
    
    if (cart.length === 0) {
        return `
            <div class="bg-white rounded-3xl p-8 text-center">
                <i class="fas fa-exclamation-circle text-pink-300 text-4xl"></i>
                <p class="mt-2">Keranjang kosong, tidak bisa checkout</p>
                <button onclick="setPage('products')" class="mt-3 text-pink-500 underline">Kembali belanja</button>
            </div>
        `;
    }
    
    const totalAll = getCartTotal();
    const payment = window.selectedPayment || "transfer";
    
    return `
        <div class="bg-white rounded-3xl shadow-sm p-6 md:p-8">
            <h2 class="text-2xl font-semibold text-gray-800 mb-6">Detail Checkout</h2>
            <div class="grid md:grid-cols-2 gap-8">
                <div>
                    <form id="checkout-form" onsubmit="event.preventDefault(); handleCheckoutSubmit()">
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Nama Lengkap</label>
                            <input type="text" id="checkout-name" value="${user.fullname}" required class="w-full border border-pink-200 rounded-xl px-4 py-2.5">
                        </div>
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">Alamat</label>
                            <textarea id="checkout-address" rows="2" required class="w-full border border-pink-200 rounded-xl px-4 py-2.5"></textarea>
                        </div>
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm font-medium mb-1">No. Handphone</label>
                            <input type="tel" id="checkout-phone" required class="w-full border border-pink-200 rounded-xl px-4 py-2.5">
                        </div>
                        
                        <!-- Metode Pembayaran -->
                        <div class="mb-5">
                            <label class="block text-gray-700 text-sm font-medium mb-3">Metode Pembayaran</label>
                            <div class="space-y-2">
                                <!-- Transfer Bank -->
                                <div class="border ${payment === 'transfer' ? 'border-pink-400 bg-pink-50' : 'border-pink-200'} rounded-xl transition-colors">
                                    <label class="flex items-center gap-3 p-3 cursor-pointer" onclick="selectPayment('transfer')">
                                        <input type="radio" id="payment-transfer-radio" name="payment" value="transfer" class="accent-pink-500" ${payment === 'transfer' ? 'checked' : ''}>
                                        <div>
                                            <span class="font-medium text-gray-700 text-sm">Transfer Bank</span>
                                            <p class="text-xs text-gray-400">Virtual Account - Bayar via transfer</p>
                                        </div>
                                    </label>
                                    <div id="payment-transfer-info" class="${payment === 'transfer' ? '' : 'hidden'} px-3 pb-3">
                                        <div class="ml-7 p-3 bg-blue-50 rounded-xl border border-blue-100 text-sm space-y-2">
                                            <div class="flex items-center gap-2 text-blue-800">
                                                <i class="fas fa-university"></i>
                                                <span class="font-medium">Bank Annisa</span>
                                            </div>
                                            <div class="bg-white rounded-lg p-2.5 border border-blue-100">
                                                <p class="text-xs text-gray-500">Nomor Virtual Account</p>
                                                <p class="text-lg font-mono font-bold text-blue-700 tracking-wider">8801 2345 6789</p>
                                            </div>
                                            <div class="text-xs text-gray-500 space-y-1">
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Lakukan transfer ke nomor VA di atas</p>
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Pembayaran akan diverifikasi secara otomatis</p>
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Simpan bukti transfer untuk referensi</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- COD -->
                                <div class="border ${payment === 'cod' ? 'border-pink-400 bg-pink-50' : 'border-pink-200'} rounded-xl transition-colors">
                                    <label class="flex items-center gap-3 p-3 cursor-pointer" onclick="selectPayment('cod')">
                                        <input type="radio" id="payment-cod-radio" name="payment" value="cod" class="accent-pink-500" ${payment === 'cod' ? 'checked' : ''}>
                                        <div>
                                            <span class="font-medium text-gray-700 text-sm">Cash On Delivery (COD)</span>
                                            <p class="text-xs text-gray-400">Bayar saat barang diterima</p>
                                        </div>
                                    </label>
                                    <div id="payment-cod-info" class="${payment === 'cod' ? '' : 'hidden'} px-3 pb-3">
                                        <div class="ml-7 p-3 bg-green-50 rounded-xl border border-green-100 text-sm">
                                            <div class="flex items-center gap-2 text-green-700 mb-1">
                                                <i class="fas fa-truck"></i>
                                                <span class="font-medium">Informasi COD</span>
                                            </div>
                                            <div class="text-xs text-gray-500 space-y-1">
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Pembayaran dilakukan saat barang diterima</p>
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Siapkan uang pas dengan total pesanan</p>
                                                <p><i class="fas fa-check-circle text-green-500 w-4"></i> Pesanan akan dikirim setelah dikonfirmasi</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <button type="submit" class="w-full btn-primary py-3 rounded-xl">Konfirmasi Pesanan</button>
                    </form>
                </div>
                <div class="bg-pink-50 p-5 rounded-2xl">
                    <h3 class="font-semibold text-gray-700 mb-3">Ringkasan Pesanan</h3>
                    ${cart.map(item => `
                        <div class="flex justify-between text-sm mb-2">
                            <span>${item.product.name} (x${item.quantity})</span>
                            <span>${formatRupiah(item.product.price * item.quantity)}</span>
                        </div>
                    `).join("")}
                    <hr class="my-3 border-pink-200">
                    <div class="flex justify-between font-bold text-gray-800">
                        <span>Total</span>
                        <span class="text-pink-600">${formatRupiah(totalAll)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
};

window.handleCheckoutSubmit = async function() {
    const name = document.getElementById("checkout-name").value.trim();
    const address = document.getElementById("checkout-address").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    
    if (!name || !address || !phone) {
        showToast("Semua field harus diisi", "error");
        return;
    }
    
    const paymentMethod = window.selectedPayment || "transfer";
    
    const success = await processCheckout({ name, address, phone, payment_method: paymentMethod });
    if (success) {
        setPage("history");
    }
};