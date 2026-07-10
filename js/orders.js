// Order history
window.normalizeOrderStatus = function(status) {
    const value = (status || "pending").toString().toLowerCase();
    if (value === "completed" || value === "done") return "delivered";
    return value;
};

window.normalizeOrderForView = function(order) {
    const items = Array.isArray(order.items) ? order.items : [];
    const normalizedItems = items.map((item) => {
        const quantity = Number(item.quantity || 1);
        const price = Number(item.price || 0);
        const subtotal = Number(item.subtotal ?? price * quantity);
        return {
            name: item.product_name || item.name || "Produk",
            quantity,
            subtotal
        };
    });

    const total = Number(order.total_amount ?? order.total ?? normalizedItems.reduce((sum, item) => sum + item.subtotal, 0));
    const paymentMethod = (order.payment_method || order.paymentMethod || "transfer").toString().toLowerCase();

    return {
        id: order.id,
        date: order.created_at || order.date || new Date().toISOString(),
        customer: {
            name: order.customer_name || order.customer?.name || "-",
            address: order.shipping_address || order.customer?.address || "-",
            phone: order.customer_phone || order.customer?.phone || "-"
        },
        items: normalizedItems,
        total,
        payment_method: paymentMethod,
        status: window.normalizeOrderStatus(order.status || order.order_status)
    };
};

window.getOrders = async function() {
    const user = getCurrentUser();
    if (!user) return [];

    try {
        const response = await fetch("http://localhost:3000/api/orders");
        if (!response.ok) throw new Error("Gagal mengambil data pesanan");

        const result = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
            throw new Error("Format data pesanan tidak valid");
        }

        const userEmail = (user.email || "").toLowerCase();
        return (result.data || [])
            .filter((order) => (order.customer_email || "").toLowerCase() === userEmail)
            .map(window.normalizeOrderForView);
    } catch (err) {
        const orders = JSON.parse(localStorage.getItem("annisa_orders") || "{}");
        return (orders[user.id] || []).map(window.normalizeOrderForView);
    }
};

window.getOrderStatusMeta = function(status) {
    const value = window.normalizeOrderStatus(status);
    const map = {
        pending: { label: "Pesanan Dibuat", badge: "bg-amber-100 text-amber-700 border border-amber-200" },
        processing: { label: "Diproses", badge: "bg-violet-100 text-violet-700 border border-violet-200" },
        shipped: { label: "Dikirim", badge: "bg-sky-100 text-sky-700 border border-sky-200" },
        delivered: { label: "Selesai", badge: "bg-emerald-100 text-emerald-700 border border-emerald-200" },
        cancelled: { label: "Pesanan Dibatalkan", badge: "bg-rose-100 text-rose-700 border border-rose-200" }
    };

    return map[value] || map.pending;
};

window.getOrderProgressSteps = function(order) {
    const status = window.normalizeOrderStatus(order.status);
    if (status === "cancelled") return [];

    const steps = [
        { label: "Pesanan Dibuat", key: "pending" },
        { label: "Diproses", key: "processing" },
        { label: "Dikirim", key: "shipped" },
        { label: "Selesai", key: "delivered" }
    ];

    let activeIndex = 0;
    if (status === "processing") activeIndex = 1;
    if (status === "shipped") activeIndex = 2;
    if (status === "delivered") activeIndex = 3;

    return steps.map((step, index) => {
        let state = "upcoming";
        if (index < activeIndex) state = "done";
        else if (index === activeIndex) state = "active";
        return { ...step, state };
    });
};

window.toggleOrderDetail = function(orderId) {
    const panel = document.getElementById(`order-detail-${orderId}`);
    const button = document.querySelector(`[data-order-toggle="${orderId}"]`);
    if (!panel || !button) return;

    const isHidden = panel.classList.contains("hidden");
    document.querySelectorAll("[data-order-detail]").forEach((el) => el.classList.add("hidden"));
    document.querySelectorAll("[data-order-toggle]").forEach((el) => {
        el.innerHTML = `<i class="fas fa-chevron-down mr-2"></i> Detail Pesanan`;
    });

    if (isHidden) {
        panel.classList.remove("hidden");
        button.innerHTML = `<i class="fas fa-chevron-up mr-2"></i> Tutup Detail`;
    }
};

window.renderHistoryPage = async function() {
    const user = getCurrentUser();

    if (!user) {
        return `
            <div class="bg-white rounded-[28px] shadow-sm border border-pink-100 p-12 text-center">
                <i class="fas fa-clock text-pink-200 text-5xl mb-3"></i>
                <p class="text-gray-600">Silakan login untuk melihat riwayat pesanan</p>
                <button onclick="showAuthModal()" class="mt-4 btn-primary">Login Sekarang</button>
            </div>
        `;
    }

    const orders = await getOrders();

    if (orders.length === 0) {
        return `
            <div class="bg-white rounded-[28px] shadow-sm border border-pink-100 p-12 text-center">
                <i class="fas fa-receipt text-pink-200 text-5xl"></i>
                <p class="text-gray-500 mt-2">Belum ada riwayat transaksi</p>
                <button onclick="setPage('products')" class="mt-4 btn-primary">Mulai Belanja</button>
            </div>
        `;
    }

    return `
        <div class="space-y-5">
            ${orders.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status);
                const steps = getOrderProgressSteps(order);

                return `
                    <div class="bg-white rounded-[28px] border border-pink-100 shadow-sm overflow-hidden">
                        <div class="p-5 md:p-6 border-b border-pink-100">
                            <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                                <div>
                                    <p class="text-xs uppercase tracking-[0.25em] text-pink-400 font-semibold">Nomor Pesanan</p>
                                    <h3 class="text-lg font-semibold text-gray-800 mt-1">#${order.id}</h3>
                                    <p class="text-sm text-gray-500 mt-1">
                                        <i class="fas fa-calendar-alt mr-2 text-pink-400"></i>
                                        ${new Date(order.date).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                                    </p>
                                </div>
                                <span class="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${statusMeta.badge}">
                                    ${statusMeta.label}
                                </span>
                            </div>

                            <div class="mt-5 grid md:grid-cols-4 gap-3 text-sm">
                                <div class="rounded-2xl bg-pink-50/70 p-3">
                                    <p class="text-[11px] uppercase tracking-[0.2em] text-pink-400">Produk</p>
                                    <p class="font-semibold text-gray-700 mt-1">${order.items.length} item</p>
                                </div>
                                <div class="rounded-2xl bg-pink-50/70 p-3">
                                    <p class="text-[11px] uppercase tracking-[0.2em] text-pink-400">Total</p>
                                    <p class="font-semibold text-gray-700 mt-1">${formatRupiah(order.total)}</p>
                                </div>
                                <div class="rounded-2xl bg-pink-50/70 p-3">
                                    <p class="text-[11px] uppercase tracking-[0.2em] text-pink-400">Pembayaran</p>
                                    <p class="font-semibold text-gray-700 mt-1">${order.payment_method === "cod" ? "COD" : "Transfer"}</p>
                                </div>
                                <div class="rounded-2xl bg-pink-50/70 p-3">
                                    <p class="text-[11px] uppercase tracking-[0.2em] text-pink-400">Status</p>
                                    <p class="font-semibold text-gray-700 mt-1">${statusMeta.label}</p>
                                </div>
                            </div>

                            ${order.status === "cancelled" ? `
                                <div class="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                    Pesanan dibatalkan dan tidak akan dilanjutkan ke tahap pengiriman.
                                </div>
                            ` : `
                                <div class="mt-5">
                                    <div class="grid gap-3 md:grid-cols-${steps.length}">
                                        ${steps.map((step, index) => {
                                            let dotClass = "bg-gray-100 text-gray-400 border-gray-200";
                                            let textClass = "text-gray-400";
                                            let lineClass = "bg-gray-200";

                                            if (step.state === "done") {
                                                dotClass = "bg-emerald-500 text-white border-emerald-500";
                                                textClass = "text-emerald-600";
                                                lineClass = "bg-emerald-300";
                                            } else if (step.state === "active") {
                                                dotClass = "bg-pink-500 text-white border-pink-500";
                                                textClass = "text-pink-600";
                                                lineClass = "bg-pink-300";
                                            }

                                            return `
                                                <div class="relative">
                                                    <div class="flex items-center gap-2">
                                                        <div class="w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold ${dotClass}">
                                                            ${step.state === "done" ? "<i class='fas fa-check text-[10px]'></i>" : index + 1}
                                                        </div>
                                                        <div class="flex-1 h-0.5 ${index < steps.length - 1 ? lineClass : "hidden"}"></div>
                                                    </div>
                                                    <p class="text-[11px] font-semibold mt-2 ${textClass}">${step.label}</p>
                                                </div>
                                            `;
                                        }).join("")}
                                    </div>
                                </div>
                            `}
                        </div>

                        <div class="p-5 md:p-6 flex flex-wrap items-center justify-between gap-3">
                            <div class="text-sm text-gray-500">
                                <i class="fas fa-map-marker-alt mr-2 text-pink-400"></i>
                                ${order.customer.address}
                            </div>
                            <button
                                type="button"
                                data-order-toggle="${order.id}"
                                onclick="toggleOrderDetail('${order.id}')"
                                class="inline-flex items-center rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-medium text-pink-600 hover:bg-pink-50"
                            >
                                <i class="fas fa-chevron-down mr-2"></i> Detail Pesanan
                            </button>
                        </div>

                        <div id="order-detail-${order.id}" class="hidden border-t border-pink-100 bg-pink-50/40 p-5 md:p-6" data-order-detail>
                            <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-4">
                                <div class="rounded-2xl bg-white border border-pink-100 p-4">
                                    <p class="text-sm font-semibold text-gray-700 mb-3">Produk yang dipesan</p>
                                    <div class="space-y-2">
                                        ${order.items.map((item) => `
                                            <div class="flex items-center justify-between text-sm text-gray-600">
                                                <span>${item.name} <span class="text-gray-400">x${item.quantity}</span></span>
                                                <span class="font-medium text-gray-700">${formatRupiah(item.subtotal)}</span>
                                            </div>
                                        `).join("")}
                                    </div>
                                </div>
                                <div class="space-y-3">
                                    <div class="rounded-2xl bg-white border border-pink-100 p-4">
                                        <p class="text-sm font-semibold text-gray-700 mb-3">Ringkasan Pembayaran</p>
                                        <div class="space-y-2 text-sm text-gray-600">
                                            <div class="flex justify-between">
                                                <span>Total Pembayaran</span>
                                                <span class="font-semibold text-gray-800">${formatRupiah(order.total)}</span>
                                            </div>
                                            <div class="flex justify-between">
                                                <span>Metode Pembayaran</span>
                                                <span class="font-semibold text-gray-800">${order.payment_method === "cod" ? "Cash On Delivery (COD)" : "Transfer Bank (VA)"}</span>
                                            </div>
                                            <div class="flex justify-between">
                                                <span>Status Pesanan</span>
                                                <span class="font-semibold text-gray-800">${statusMeta.label}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="rounded-2xl bg-white border border-pink-100 p-4">
                                        <p class="text-sm font-semibold text-gray-700 mb-2">Data Pelanggan</p>
                                        <p class="text-sm text-gray-600">${order.customer.name}</p>
                                        <p class="text-sm text-gray-600">${order.customer.phone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;
};