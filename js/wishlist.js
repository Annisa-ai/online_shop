// Wishlist API functions
const WISHLIST_API = 'http://localhost:3000/api/wishlists';

window.getWishlist = async function(userEmail) {
  try {
    const res = await fetch(`${WISHLIST_API}?user_email=${encodeURIComponent(userEmail)}`);
    const result = await res.json();
    if (result.success) return result.data;
    return [];
  } catch (e) {
    console.error('Gagal mengambil wishlist:', e);
    return [];
  }
};

window.addToWishlist = async function(userEmail, productId) {
  try {
    const res = await fetch(WISHLIST_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_email: userEmail, product_id: productId }),
    });
    const result = await res.json();
    if (result.success) {
      showToast('Ditambahkan ke wishlist ❤️', 'success');
      // Update heart icons on the page
      updateHeartIcons(userEmail);
      return true;
    }
    return false;
  } catch (e) {
    console.error('Gagal menambah wishlist:', e);
    return false;
  }
};

window.removeFromWishlist = async function(userEmail, productId) {
  try {
    const res = await fetch(`${WISHLIST_API}/product/${productId}?user_email=${encodeURIComponent(userEmail)}`, {
      method: 'DELETE',
    });
    const result = await res.json();
    if (result.success) {
      showToast('Dihapus dari wishlist', 'info');
      updateHeartIcons(userEmail);
      return true;
    }
    return false;
  } catch (e) {
    console.error('Gagal menghapus wishlist:', e);
    return false;
  }
};

window.toggleWishlist = async function(userEmail, productId) {
  try {
    const res = await fetch(`${WISHLIST_API}/check?user_email=${encodeURIComponent(userEmail)}&product_id=${productId}`);
    const result = await res.json();
    if (result.success && result.data.is_wishlisted) {
      return await removeFromWishlist(userEmail, productId);
    } else {
      return await addToWishlist(userEmail, productId);
    }
  } catch (e) {
    console.error('Gagal toggle wishlist:', e);
    return false;
  }
};

window.checkWishlistStatus = async function(userEmail, productId) {
  try {
    const res = await fetch(`${WISHLIST_API}/check?user_email=${encodeURIComponent(userEmail)}&product_id=${productId}`);
    const result = await res.json();
    if (result.success) return result.data.is_wishlisted;
    return false;
  } catch (e) {
    return false;
  }
};

window.getWishlistStatusMap = async function(userEmail) {
  try {
    const items = await getWishlist(userEmail);
    const map = {};
    items.forEach(item => {
      map[String(item.product_id)] = true;
    });
    return map;
  } catch (e) {
    return {};
  }
};

window.handleWishlistClick = async function(productId) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Silakan login terlebih dahulu', 'error');
    showAuthModal();
    return;
  }
  await toggleWishlist(user.email, productId);
};

window.renderWishlistPage = async function() {
  const user = getCurrentUser();
  if (!user) {
    return `
      <div class="text-center py-16 bg-white/40 rounded-3xl">
        <i class="fas fa-heart text-pink-300 text-5xl mb-4"></i>
        <h3 class="text-xl font-medium text-gray-600 mb-2">Wishlist</h3>
        <p class="text-gray-500 mb-4">Silakan login untuk melihat wishlist Anda</p>
        <button onclick="showAuthModal()" class="btn-primary px-6 py-2 rounded-full">
          <i class="fas fa-user mr-2"></i> Login / Daftar
        </button>
      </div>
    `;
  }

  const items = await getWishlist(user.email);

  if (!items || items.length === 0) {
    return `
      <div class="text-center py-16 bg-white/40 rounded-3xl">
        <i class="fas fa-heart text-pink-300 text-5xl mb-4"></i>
        <h3 class="text-xl font-medium text-gray-600 mb-2">Wishlist Kosong</h3>
        <p class="text-gray-500 mb-4">Anda belum memiliki produk favorit</p>
        <button onclick="setPage('products')" class="btn-primary px-6 py-2 rounded-full">
          <i class="fas fa-store mr-2"></i> Mulai Belanja
        </button>
      </div>
    `;
  }

  const allProducts = await getProducts();
  const productMap = {};
  allProducts.forEach(p => { productMap[p.id] = p; });

  const productIds = items.map(i => i.product_id);

  // Cek juga produk yang sudah dihapus
  const validItems = items.filter(item => productMap[String(item.product_id)]);

  if (validItems.length === 0) {
    return `
      <div class="text-center py-16 bg-white/40 rounded-3xl">
        <i class="fas fa-heart text-pink-300 text-5xl mb-4"></i>
        <p class="text-gray-500">Produk favorit tidak tersedia</p>
      </div>
    `;
  }

  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      ${validItems.map(item => {
        const prod = productMap[String(item.product_id)];
        if (!prod) return '';
        return `
          <div class="card-product card-hover cursor-pointer" onclick="showProductDetail('${prod.id}')">
            <div class="relative h-48 bg-pink-50 flex items-center justify-center p-4 overflow-hidden">
              <img src="${prod.image}" alt="${prod.name}" class="h-36 w-36 object-cover rounded-lg"
                   onerror="this.src='https://placehold.co/300x300/fce7f3/ec489a?text=Annisa'">
              <button onclick="event.stopPropagation(); handleWishlistClick('${prod.id}')"
                  class="wishlist-heart active absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-base transition-all hover:scale-110"
                  data-product-id="${prod.id}">
                <i class="fas fa-heart"></i>
              </button>
            </div>
            <div class="p-4">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="font-semibold text-gray-800 text-sm">${prod.name}</h3>
                  <p class="text-xs text-pink-400 mt-1">${prod.category}</p>
                </div>
                <div class="flex items-center gap-1 text-amber-400 text-sm">
                  <i class="fas fa-star text-xs"></i>
                  <span class="text-gray-600">${prod.rating}</span>
                </div>
              </div>
              <div class="mt-3 flex justify-between items-center">
                <span class="text-pink-600 font-bold text-base">${formatRupiah(prod.price)}</span>
                <button onclick="event.stopPropagation(); addToCart('${prod.id}', 1)"
                    class="w-9 h-9 rounded-full bg-pink-500 hover:bg-pink-600 text-white shadow flex items-center justify-center text-lg font-bold transition-all hover:scale-110">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
};

// Timer-based debounce untuk update heart icons
let _heartUpdateTimer = null;
let _heartUpdateEmail = null;

window.updateHeartIcons = function(userEmail) {
  _heartUpdateEmail = userEmail;
  if (_heartUpdateTimer) clearTimeout(_heartUpdateTimer);
  _heartUpdateTimer = setTimeout(async () => {
    const email = _heartUpdateEmail;
    if (!email) return;
    const map = await getWishlistStatusMap(email);
    document.querySelectorAll('.wishlist-heart').forEach(btn => {
      const pid = btn.dataset.productId;
      if (map[pid]) {
        btn.classList.add('active');
        btn.innerHTML = '<i class="fas fa-heart"></i>';
      } else {
        btn.classList.remove('active');
        btn.innerHTML = '<i class="far fa-heart"></i>';
      }
    });
    _heartUpdateTimer = null;
  }, 200);
};