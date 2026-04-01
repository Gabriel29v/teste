// State Management
const STATE = {
  products: [],
  cart: [],
  activeView: 'store',
  activeCategory: 'all'
};

// Initial Mock Data
const MOCK_PRODUCTS = [
  { id: '1', name: 'Maçã Vermelha', price: 5.90, category: 'Frutas', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6bcd6?w=400&q=80', stock: 50 },
  { id: '2', name: 'Leite Integral', price: 4.50, category: 'Laticínios', image: 'https://images.unsplash.com/photo-1563636619-e9107da5a76a?w=400&q=80', stock: 20 },
  { id: '3', name: 'Pão de Forma', price: 9.90, category: 'Padaria', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80', stock: 5 },
  { id: '4', name: 'Café Gourmet', price: 18.00, category: 'Bebidas', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&q=80', stock: 30 },
  { id: '5', name: 'Queijo Muçarela', price: 25.00, category: 'Laticínios', image: 'https://images.unsplash.com/photo-1552767059-ce182ead6c1b?w=400&q=80', stock: 12 },
  { id: '6', name: 'Banana Nanica', price: 3.50, category: 'Frutas', image: 'https://images.unsplash.com/photo-1571771894821-ad99621139c6?w=400&q=80', stock: 40 }
];

// Elements
const elements = {
  navStore: document.getElementById('nav-store'),
  navAdmin: document.getElementById('nav-admin'),
  storeView: document.getElementById('store-view'),
  adminView: document.getElementById('admin-view'),
  productGrid: document.getElementById('product-grid'),
  categoryFilters: document.getElementById('category-filters'),
  cartSidebar: document.getElementById('cart-sidebar'),
  cartOverlay: document.getElementById('cart-overlay'),
  openCart: document.getElementById('open-cart'),
  closeCart: document.getElementById('close-cart'),
  cartItems: document.getElementById('cart-items'),
  cartTotal: document.getElementById('cart-total'),
  cartCount: document.getElementById('cart-count'),
  inventoryTable: document.getElementById('inventory-table-body'),
  productModal: document.getElementById('product-modal'),
  successModal: document.getElementById('success-modal'),
  btnNewProduct: document.getElementById('btn-new-product'),
  closeModal: document.getElementById('close-modal'),
  closeSuccess: document.getElementById('close-success'),
  productForm: document.getElementById('product-form'),
  searchInput: document.getElementById('search-input'),
  toast: document.getElementById('toast'),
  checkoutBtn: document.getElementById('checkout-btn'),
  // Stats
  statValue: document.getElementById('stat-total-value'),
  statItems: document.getElementById('stat-total-items'),
  statLowStock: document.getElementById('stat-low-stock'),
  // Image Upload
  prodImageFile: document.getElementById('prod-image-file'),
  prodImageBase64: document.getElementById('prod-image-base64'),
  imagePreviewContainer: document.getElementById('image-preview-container'),
  imagePreview: document.getElementById('image-preview')
};

// --- CORE FUNCTIONS ---

function init() {
  const storedProducts = localStorage.getItem('products');
  STATE.products = storedProducts ? JSON.parse(storedProducts) : MOCK_PRODUCTS;
  
  const storedCart = localStorage.getItem('cart');
  STATE.cart = storedCart ? JSON.parse(storedCart) : [];

  renderStore();
  renderCategories();
  renderAdmin();
  renderDashboard();
  updateCartUI();
  setupEventListeners();
}

function saveToStorage() {
  localStorage.setItem('products', JSON.stringify(STATE.products));
  localStorage.setItem('cart', JSON.stringify(STATE.cart));
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  setTimeout(() => elements.toast.classList.remove('show'), 3000);
}

// --- RENDERERS ---

function renderCategories() {
  const categories = ['all', ...new Set(STATE.products.map(p => p.category))];
  elements.categoryFilters.innerHTML = '';
  
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = `chip ${STATE.activeCategory === cat ? 'active' : ''}`;
    btn.textContent = cat === 'all' ? 'Todos' : cat;
    btn.dataset.category = cat;
    btn.onclick = () => {
      STATE.activeCategory = cat;
      renderCategories();
      renderStore(elements.searchInput.value);
    };
    elements.categoryFilters.appendChild(btn);
  });
}

function renderStore(filterText = '') {
  elements.productGrid.innerHTML = '';
  
  const filtered = STATE.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(filterText.toLowerCase()) ||
                         p.category.toLowerCase().includes(filterText.toLowerCase());
    const matchesCategory = STATE.activeCategory === 'all' || p.category === STATE.activeCategory;
    return matchesSearch && matchesCategory;
  });

  filtered.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card glass';
    card.innerHTML = `
      <img src="${product.image || 'https://via.placeholder.com/300x200'}" alt="${product.name}" class="product-image">
      <div class="product-info">
        <span style="font-size: 0.8rem; color: var(--text-secondary); text-transform: uppercase;">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-price">R$ ${product.price.toFixed(2)}</p>
        <p style="font-size: 0.9rem; margin-top: 0.5rem; color: ${product.stock > 0 ? 'var(--text-secondary)' : '#ef4444'}">
          ${product.stock > 10 ? `Em estoque: ${product.stock}` : 
            product.stock > 0 ? `Apenas ${product.stock} restantes!` : 'Esgotado'}
        </p>
      </div>
      <button class="btn-add" onclick="addToCart('${product.id}')" ${product.stock === 0 ? 'disabled style="opacity: 0.5; filter: grayscale(1);"' : ''}>
        Adicionar
      </button>
    `;
    elements.productGrid.appendChild(card);
  });
}

function renderAdmin() {
  elements.inventoryTable.innerHTML = '';
  STATE.products.forEach(product => {
    const row = document.createElement('tr');
    row.style.borderBottom = '1px solid var(--glass-border)';
    row.innerHTML = `
      <td style="padding: 1rem; display: flex; align-items: center; gap: 1rem;">
        <img src="${product.image}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;">
        ${product.name}
      </td>
      <td style="padding: 1rem;">${product.category}</td>
      <td style="padding: 1rem;">R$ ${product.price.toFixed(2)}</td>
      <td style="padding: 1rem; color: ${product.stock < 10 ? '#fca5a5' : 'inherit'}">${product.stock}</td>
      <td style="padding: 1rem;">
        <button onclick="editProduct('${product.id}')" style="background:none; border:none; color: #3b82f6; cursor:pointer; margin-right: 1rem;">Editar</button>
        <button onclick="deleteProduct('${product.id}')" style="background:none; border:none; color: #ef4444; cursor:pointer;">Excluir</button>
      </td>
    `;
    elements.inventoryTable.appendChild(row);
  });
}

function renderDashboard() {
  const totalValue = STATE.products.reduce((acc, p) => acc + (p.price * p.stock), 0);
  const lowStock = STATE.products.filter(p => p.stock < 10).length;
  
  elements.statValue.textContent = `R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  elements.statItems.textContent = STATE.products.length;
  elements.statLowStock.textContent = lowStock;
}

function updateCartUI() {
  elements.cartItems.innerHTML = '';
  let total = 0;
  let count = 0;

  STATE.cart.forEach(item => {
    const product = STATE.products.find(p => p.id === item.id);
    if (!product) return;
    
    total += product.price * item.quantity;
    count += item.quantity;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${product.image}" style="width: 60px; height: 60px; border-radius: 8px; object-fit: cover;">
      <div style="flex: 1;">
        <div style="font-weight: 600;">${product.name}</div>
        <div style="color: var(--text-secondary); font-size: 0.9rem;">R$ ${product.price.toFixed(2)}</div>
        <div style="display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem;">
          <button onclick="changeQty('${item.id}', -1)" style="background: #334155; border:none; color:white; width: 24px; height: 24px; border-radius: 4px; cursor:pointer;">-</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty('${item.id}', 1)" style="background: #334155; border:none; color:white; width: 24px; height: 24px; border-radius: 4px; cursor:pointer;">+</button>
        </div>
      </div>
      <div style="font-weight: 700;">R$ ${(product.price * item.quantity).toFixed(2)}</div>
    `;
    elements.cartItems.appendChild(div);
  });

  elements.cartTotal.textContent = `R$ ${total.toFixed(2)}`;
  elements.cartCount.textContent = count;
}

// --- LOGIC FUNCTIONS ---

window.addToCart = function(id) {
  const product = STATE.products.find(p => p.id === id);
  if (!product || product.stock <= 0) return;

  const cartItem = STATE.cart.find(item => item.id === id);
  if (cartItem) {
    if (cartItem.quantity < product.stock) {
      cartItem.quantity++;
    } else {
      showToast('Limite de estoque atingido!');
      return;
    }
  } else {
    STATE.cart.push({ id: id, quantity: 1 });
  }

  updateCartUI();
  saveToStorage();
  showToast(`${product.name} adicionado ao carrinho!`);
};

window.changeQty = function(id, delta) {
  const item = STATE.cart.find(i => i.id === id);
  const product = STATE.products.find(p => p.id === id);
  
  if (item) {
    item.quantity += delta;
    if (item.quantity > product.stock) {
      item.quantity = product.stock;
      showToast('Estoque máximo atingido!');
    }
    if (item.quantity <= 0) {
      STATE.cart = STATE.cart.filter(i => i.id !== id);
    }
    updateCartUI();
    saveToStorage();
  }
};

window.deleteProduct = function(id) {
  if (confirm('Deseja realmente excluir este produto?')) {
    STATE.products = STATE.products.filter(p => p.id !== id);
    STATE.cart = STATE.cart.filter(i => i.id !== id);
    renderStore();
    renderCategories();
    renderAdmin();
    renderDashboard();
    updateCartUI();
    saveToStorage();
    showToast('Produto removido.');
  }
};

window.editProduct = function(id) {
  const product = STATE.products.find(p => p.id === id);
  if (product) {
    document.getElementById('modal-title').textContent = 'Editar Produto';
    document.getElementById('edit-id').value = product.id;
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-category').value = product.category;
    
    elements.prodImageBase64.value = product.image;
    elements.prodImageFile.value = '';
    if (product.image && !product.image.includes('unsplash.com') && !product.image.includes('via.placeholder.com')) {
      elements.imagePreview.src = product.image;
      elements.imagePreviewContainer.style.display = 'block';
    } else {
      elements.imagePreviewContainer.style.display = 'none';
      elements.imagePreview.src = '';
    }

    document.getElementById('prod-stock').value = product.stock;
    elements.productModal.style.display = 'block';
  }
};

// --- EVENTS ---

function setupEventListeners() {
  elements.navStore.addEventListener('click', () => {
    elements.navStore.classList.add('active');
    elements.navAdmin.classList.remove('active');
    elements.storeView.style.display = 'block';
    elements.adminView.style.display = 'none';
  });

  elements.navAdmin.addEventListener('click', () => {
    elements.navAdmin.classList.add('active');
    elements.navStore.classList.remove('active');
    elements.storeView.style.display = 'none';
    elements.adminView.style.display = 'block';
    renderAdmin();
    renderDashboard();
  });

  elements.openCart.addEventListener('click', () => {
    elements.cartOverlay.style.display = 'block';
    setTimeout(() => elements.cartSidebar.classList.add('open'), 10);
  });

  elements.closeCart.addEventListener('click', () => {
    elements.cartSidebar.classList.remove('open');
    setTimeout(() => elements.cartOverlay.style.display = 'none', 300);
  });

  elements.btnNewProduct.addEventListener('click', () => {
    document.getElementById('modal-title').textContent = 'Novo Produto';
    elements.productForm.reset();
    document.getElementById('edit-id').value = '';
    elements.prodImageBase64.value = '';
    elements.prodImageFile.value = '';
    elements.imagePreviewContainer.style.display = 'none';
    elements.imagePreview.src = '';
    elements.productModal.style.display = 'block';
  });

  elements.closeModal.addEventListener('click', () => {
    elements.productModal.style.display = 'none';
  });

  elements.closeSuccess.addEventListener('click', () => {
    elements.successModal.style.display = 'none';
  });

  elements.prodImageFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        elements.prodImageBase64.value = event.target.result;
        elements.imagePreview.src = event.target.result;
        elements.imagePreviewContainer.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  elements.productForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const productData = {
      id: id || Date.now().toString(),
      name: document.getElementById('prod-name').value,
      price: parseFloat(document.getElementById('prod-price').value),
      category: document.getElementById('prod-category').value,
      image: elements.prodImageBase64.value || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80',
      stock: parseInt(document.getElementById('prod-stock').value)
    };

    if (id) {
      const index = STATE.products.findIndex(p => p.id === id);
      STATE.products[index] = productData;
    } else {
      STATE.products.push(productData);
    }

    renderStore();
    renderCategories();
    renderAdmin();
    renderDashboard();
    saveToStorage();
    elements.productModal.style.display = 'none';
    showToast(id ? 'Produto atualizado!' : 'Produto criado!');
  });

  elements.searchInput.addEventListener('input', (e) => {
    renderStore(e.target.value);
  });

  elements.checkoutBtn.addEventListener('click', () => {
    if (STATE.cart.length === 0) {
      showToast('Seu carrinho está vazio!');
      return;
    }

    STATE.cart.forEach(item => {
      const product = STATE.products.find(p => p.id === item.id);
      if (product) product.stock -= item.quantity;
    });

    STATE.cart = [];
    renderStore();
    renderAdmin();
    renderDashboard();
    updateCartUI();
    saveToStorage();
    
    // Show success modal
    elements.cartSidebar.classList.remove('open');
    setTimeout(() => {
      elements.cartOverlay.style.display = 'none';
      elements.successModal.style.display = 'block';
    }, 300);
  });
}

init();
