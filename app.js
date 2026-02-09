
const app = {
    // State (Persisted)
    data: {
        products: [],
        cart: [],
        repairs: [],
        customers: [],
        sales: []
    },

    // Runtime State
    currentView: 'dashboard',
    searchTerm: '',
    currentPin: '',

    // Initialize
    init() {
        this.loadData();
        this.setupEventListeners();
        this.renderAll();
        this.startClock();

        // Default data seed if empty
        if (this.data.products.length === 0) {
            this.seedData();
        }
    },

    // --------------------------------------------------------------------------
    // Auth / Lock Screen
    // --------------------------------------------------------------------------
    enterPin(num) {
        if (this.currentPin.length < 4) {
            this.currentPin += num.toString();
            this.updatePinDisplay();
            if (this.currentPin.length === 4) {
                setTimeout(() => this.checkPin(), 100);
            }
        }
    },

    clearPin() {
        this.currentPin = '';
        this.updatePinDisplay();
    },

    updatePinDisplay() {
        // Toggle active class on dots
        const dots = document.querySelectorAll('.pin-dot');
        dots.forEach((dot, index) => {
            if (index < this.currentPin.length) {
                dot.classList.remove('bg-slate-700');
                dot.classList.add('bg-brand-500', 'shadow-lg', 'shadow-brand-500/50');
            } else {
                dot.classList.add('bg-slate-700');
                dot.classList.remove('bg-brand-500', 'shadow-lg', 'shadow-brand-500/50');
            }
        });
    },

    checkPin() {
        if (this.currentPin === '1234') {
            const overlay = document.getElementById('login-overlay');
            overlay.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 500);

            // Welcome msg
            this.showToast('Welcome back, Admin!');
        } else {
            // Incorrect
            this.showToast('Incorrect PIN', 'error');

            // Visual Shake (simple CSS animation toggle)
            const container = document.querySelector('#login-overlay > div:nth-child(2)');
            container.classList.add('translate-x-2');
            setTimeout(() => container.classList.remove('translate-x-2'), 100);
            setTimeout(() => container.classList.add('-translate-x-2'), 100);
            setTimeout(() => container.classList.remove('-translate-x-2'), 200);

            // Reset
            this.currentPin = '';
            this.updatePinDisplay();
        }
    },

    // --------------------------------------------------------------------------
    // Data Management
    // --------------------------------------------------------------------------
    loadData() {
        const stored = localStorage.getItem('sampathpos_data');
        if (stored) {
            this.data = JSON.parse(stored);
        }
    },

    saveData() {
        localStorage.setItem('sampathpos_data', JSON.stringify(this.data));
        this.renderAll(); // Re-render to reflect changes
    },

    seedData() {
        this.data.products = [
            { id: 'P001', name: 'iPhone 13 Screen Protector', category: 'Tempered', price: 1500, stock: 50 },
            { id: 'P002', name: 'Samsung USB-C Cable', category: 'Accessories', price: 850, stock: 30 },
            { id: 'P003', name: 'AirPods Pro Case', category: 'Accessories', price: 2500, stock: 15 },
            { id: 'P004', name: 'iPhone X Battery', category: 'Parts', price: 4500, stock: 10 },
            { id: 'P005', name: 'Service Charge (Basic)', category: 'Service', price: 1000, stock: 9999 },
            { id: 'P006', name: '33W Fast Charger', category: 'Accessories', price: 3200, stock: 20 },
            { id: 'P007', name: 'Pixel 6 Back Glass', category: 'Parts', price: 5000, stock: 5 },
            { id: 'P008', name: 'Redmi Note 10 Display', category: 'Parts', price: 8500, stock: 8 },
        ];

        this.data.customers = [
            { id: 'C001', name: 'Amal Perera', phone: '0771234567', email: 'amal@gmail.com', history: [] },
            { id: 'C002', name: 'Kamal Silva', phone: '0719876543', email: 'kamal@yahoo.com', history: [] }
        ];

        this.data.repairs = [
            {
                id: 'R1001',
                customer: 'Amal Perera',
                device: 'iPhone 11',
                issue: 'Cracked Screen',
                cost: 12000,
                status: 'pending',
                dateIn: new Date().toISOString(),
                dateOut: '2025-01-10'
            },
            {
                id: 'R1002',
                customer: 'Nimali Kodikara',
                device: 'Samsung A52',
                issue: 'Charging Port',
                cost: 3500,
                status: 'in-progress',
                dateIn: new Date().toISOString(),
                dateOut: '2025-01-12'
            }
        ];

        this.saveData();
    },

    // --------------------------------------------------------------------------
    // Navigation & UI
    // --------------------------------------------------------------------------
    navigate(viewId) {
        // Update state
        this.currentView = viewId;
        this.searchTerm = ''; // Reset search on nav
        const searchInput = document.getElementById('global-search');
        if (searchInput) searchInput.value = '';

        // UI Updates
        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
        document.getElementById(`view-${viewId}`).classList.remove('hidden');

        // Nav Active State
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('bg-slate-700', 'text-white', 'shadow-lg');
            el.classList.add('text-slate-400');
            if (el.dataset.target === viewId) {
                el.classList.add('bg-slate-700', 'text-white', 'shadow-lg', 'shadow-slate-900/20');
                el.classList.remove('text-slate-400');
            }
        });

        // Update Page Title
        document.getElementById('page-title').innerText = viewId.charAt(0).toUpperCase() + viewId.slice(1);

        // Specific render logic if needed
        this.renderAll();
    },

    openModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    },

    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
        // Clear inputs
        document.querySelectorAll(`#${modalId} input`).forEach(i => i.value = '');
        document.querySelectorAll(`#${modalId} textarea`).forEach(i => i.value = '');
    },

    showToast(msg, type = 'success') {
        const toast = document.getElementById('toast');
        const icon = document.getElementById('toast-icon');
        const txt = document.getElementById('toast-msg');

        if (!toast || !icon || !txt) return;

        txt.innerText = msg;
        if (type === 'success') {
            icon.className = 'fa-solid fa-circle-check text-emerald-500';
        } else {
            icon.className = 'fa-solid fa-circle-exclamation text-red-500';
        }

        toast.classList.remove('translate-y-20', 'opacity-0');

        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    },

    // --------------------------------------------------------------------------
    // Dashboard Logic
    // --------------------------------------------------------------------------
    renderDashboard() {
        // Metrics
        const totalRevenue = this.data.sales.reduce((acc, sale) => acc + sale.total, 0);
        const pendingRepairs = this.data.repairs.filter(r => r.status === 'pending').length;
        const completedRepairs = this.data.repairs.filter(r => r.status === 'completed').length;
        const totalCustomers = this.data.customers.length;

        const elRev = document.getElementById('dash-revenue');
        if (elRev) elRev.innerText = this.formatCurrency(totalRevenue);

        const elPen = document.getElementById('dash-pending-repairs');
        if (elPen) elPen.innerText = pendingRepairs;

        const elCom = document.getElementById('dash-completed-repairs');
        if (elCom) elCom.innerText = completedRepairs;

        const elCus = document.getElementById('dash-customers');
        if (elCus) elCus.innerText = totalCustomers;

        // Recent Repairs Table
        const recentRepairs = [...this.data.repairs].sort((a, b) => new Date(b.dateIn) - new Date(a.dateIn)).slice(0, 5);
        const tbody = document.getElementById('dashboard-repairs-table');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (recentRepairs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="py-4 text-center text-slate-500">No repairs yet</td></tr>';
            return;
        }

        recentRepairs.forEach(r => {
            const statusColors = {
                'pending': 'text-orange-400 bg-orange-400/10',
                'in-progress': 'text-blue-400 bg-blue-400/10',
                'completed': 'text-emerald-400 bg-emerald-400/10'
            };
            const tr = document.createElement('tr');
            tr.className = 'border-b border-slate-700 last:border-0 hover:bg-slate-800/50 transition-colors';
            tr.innerHTML = `
                <td class="py-3 font-mono text-xs text-slate-400">#${r.id}</td>
                <td class="py-3 font-medium text-white">${r.customer}</td>
                <td class="py-3 text-slate-300">${r.device}</td>
                <td class="py-3"><span class="px-2 py-1 rounded text-xs font-medium uppercase ${statusColors[r.status]}">${r.status.replace('-', ' ')}</span></td>
                <td class="py-3 text-right font-medium text-white">${this.formatCurrency(r.cost)}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    // --------------------------------------------------------------------------
    // POS / Sales Logic
    // --------------------------------------------------------------------------
    renderPOS() {
        const grid = document.getElementById('pos-product-grid');
        if (!grid) return;
        grid.innerHTML = '';

        // Filter logic
        const filters = document.querySelectorAll('.category-filter');
        let activeCat = 'all';
        filters.forEach(f => {
            if (f.classList.contains('active')) activeCat = f.dataset.cat;
        });

        const productsToShow = this.data.products.filter(p => {
            const matchesCat = activeCat === 'all' || p.category === activeCat;
            const matchesSearch = this.searchTerm === '' ||
                p.name.toLowerCase().includes(this.searchTerm) ||
                p.category.toLowerCase().includes(this.searchTerm);
            return matchesCat && matchesSearch;
        });

        productsToShow.forEach(p => {
            const el = document.createElement('div');
            el.className = 'bg-slate-800 p-4 rounded-xl border border-slate-700 hover:border-brand-500 hover:shadow-lg hover:shadow-brand-500/10 transition-all cursor-pointer group flex flex-col justify-between';
            el.onclick = () => this.addToCart(p.id);
            el.innerHTML = `
                <div>
                    <div class="flex justify-between items-start mb-2">
                        <span class="text-xs px-2 py-1 rounded bg-slate-700 text-slate-300 group-hover:bg-brand-500/20 group-hover:text-brand-300 transition-colors">${p.category}</span>
                        <span class="text-xs font-mono text-slate-500">stock: ${p.stock}</span>
                    </div>
                    <h4 class="font-bold text-white mb-1 line-clamp-2">${p.name}</h4>
                </div>
                <div class="mt-4 flex items-center justify-between">
                    <span class="text-lg font-bold text-brand-400">${this.formatCurrency(p.price)}</span>
                    <button class="w-8 h-8 rounded-lg bg-slate-700 text-slate-300 flex items-center justify-center group-hover:bg-brand-500 group-hover:text-white transition-colors">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            `;
            grid.appendChild(el);
        });
    },

    addToCart(productId) {
        const product = this.data.products.find(p => p.id === productId);
        if (!product) return;
        if (product.stock <= 0) {
            this.showToast('Out of stock!', 'error');
            return;
        }

        const existing = this.data.cart.find(c => c.productId === productId);
        if (existing) {
            if (existing.qty < product.stock) {
                existing.qty++;
            } else {
                this.showToast('No more stock available', 'error');
            }
        } else {
            this.data.cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                qty: 1
            });
        }
        this.renderCart();
    },

    removeFromCart(productId) {
        this.data.cart = this.data.cart.filter(c => c.productId !== productId);
        this.renderCart();
    },

    updateCartQty(productId, change) {
        const item = this.data.cart.find(c => c.productId === productId);
        const product = this.data.products.find(p => p.id === productId);

        if (!item) return;

        const newQty = item.qty + change;
        if (newQty > 0 && newQty <= product.stock) {
            item.qty = newQty;
        } else if (newQty <= 0) {
            this.removeFromCart(productId);
            return; // Exit
        } else {
            this.showToast('Max stock reached', 'error');
        }
        this.renderCart();
    },

    renderCart() {
        const container = document.getElementById('cart-items');
        if (!container) return;
        container.innerHTML = '';

        let total = 0;

        if (this.data.cart.length === 0) {
            container.innerHTML = `
                <div class="text-center text-slate-500 mt-10">
                    <i class="fa-solid fa-cart-arrow-down text-4xl mb-3 opacity-50"></i>
                    <p>Cart is empty</p>
                </div>`;
        } else {
            this.data.cart.forEach(item => {
                const itemTotal = item.price * item.qty;
                total += itemTotal;

                const el = document.createElement('div');
                el.className = 'flex items-center justify-between bg-slate-800 p-3 rounded-xl border border-slate-700';
                el.innerHTML = `
                    <div class="flex-1">
                        <h4 class="text-sm font-medium text-white line-clamp-1">${item.name}</h4>
                        <p class="text-xs text-brand-400 mt-1">${this.formatCurrency(item.price)} x ${item.qty}</p>
                    </div>
                    <div class="flex items-center gap-2 ml-2">
                        <button onclick="app.updateCartQty('${item.productId}', -1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-xs text-white"><i class="fa-solid fa-minus"></i></button>
                        <span class="text-sm font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="app.updateCartQty('${item.productId}', 1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-xs text-white"><i class="fa-solid fa-plus"></i></button>
                    </div>
                    <button onclick="app.removeFromCart('${item.productId}')" class="ml-3 text-slate-500 hover:text-red-400"><i class="fa-solid fa-trash"></i></button>
                `;
                container.appendChild(el);
            });
        }

        const elSub = document.getElementById('cart-subtotal');
        if (elSub) elSub.innerText = this.formatCurrency(total);

        const elTot = document.getElementById('cart-total');
        if (elTot) elTot.innerText = this.formatCurrency(total);
    },

    processCheckout() {
        if (this.data.cart.length === 0) {
            this.showToast('Cart is empty', 'error');
            return;
        }

        const total = this.data.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        const sale = {
            id: 'S' + Date.now().toString().slice(-6),
            date: new Date().toISOString(),
            items: [...this.data.cart],
            total: total,
            customer: 'Walk-in'
        };

        this.data.cart.forEach(item => {
            const product = this.data.products.find(p => p.id === item.productId);
            if (product) {
                product.stock -= item.qty;
            }
        });

        this.data.sales.push(sale);
        this.printReceipt(sale);
        this.data.cart = [];
        this.saveData();
        this.showToast(`Sale Completed! Total: ${this.formatCurrency(total)}`);
    },

    // --------------------------------------------------------------------------
    // Repairs Logic
    // --------------------------------------------------------------------------
    renderRepairs() {
        const cols = {
            'pending': document.getElementById('repairs-col-pending'),
            'in-progress': document.getElementById('repairs-col-inprogress'),
            'completed': document.getElementById('repairs-col-completed')
        };

        if (!cols['pending']) return; // Safety check

        Object.values(cols).forEach(c => c.innerHTML = '');

        const statusFilter = document.querySelector('.active-status-filter')?.dataset.filter || 'all';

        this.data.repairs.forEach(r => {
            if (statusFilter !== 'all' && r.status !== statusFilter) return;

            // Search Filter
            if (this.searchTerm &&
                !r.customer.toLowerCase().includes(this.searchTerm) &&
                !r.device.toLowerCase().includes(this.searchTerm) &&
                !r.id.toLowerCase().includes(this.searchTerm)) {
                return;
            }

            const card = document.createElement('div');
            card.className = 'bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm hover:shadow-md transition-all group relative animate-fadeIn';
            card.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                     <span class="text-xs font-mono text-slate-500">Ticket #${r.id}</span>
                     ${r.status !== 'completed' ? `
                     <div class="flex gap-1">
                        <button onclick="app.updateRepairStatus('${r.id}', 'next')" class="w-6 h-6 rounded bg-slate-700 hover:bg-brand-600 text-slate-300 hover:text-white flex items-center justify-center text-xs" title="Advance Status">
                            <i class="fa-solid fa-arrow-right"></i>
                        </button>
                     </div>` : ''}
                </div>
                <h4 class="font-bold text-white mb-1">${r.device}</h4>
                <p class="text-sm text-slate-400 mb-2 truncate">${r.issue}</p>
                <div class="flex items-center text-xs text-slate-500 mb-3">
                    <i class="fa-regular fa-user mr-1"></i> ${r.customer}
                </div>
                <div class="flex justify-between items-center pt-3 border-t border-slate-700/50">
                    <span class="text-brand-400 font-bold">${this.formatCurrency(r.cost)}</span>
                    <span class="text-xs text-slate-500">${new Date(r.dateIn).toLocaleDateString()}</span>
                </div>
            `;

            if (cols[r.status]) {
                cols[r.status].appendChild(card);
            }
        });
    },

    saveRepair() {
        const customer = document.getElementById('repair-customer').value;
        const device = document.getElementById('repair-device').value;
        const issue = document.getElementById('repair-issue').value;
        const cost = parseFloat(document.getElementById('repair-cost').value) || 0;

        if (!customer || !device) {
            this.showToast('Please fill required fields', 'error');
            return;
        }

        const repair = {
            id: 'R' + Date.now().toString().slice(-6),
            customer,
            device,
            issue,
            cost,
            status: 'pending',
            dateIn: new Date().toISOString(),
            dateOut: null
        };

        this.data.repairs.push(repair);
        this.saveData();
        this.closeModal('modal-repair');
        this.showToast('Repair ticket created');
    },

    updateRepairStatus(id, action) {
        const repair = this.data.repairs.find(r => r.id === id);
        if (!repair) return;

        if (action === 'next') {
            if (repair.status === 'pending') repair.status = 'in-progress';
            else if (repair.status === 'in-progress') {
                repair.status = 'completed';
                repair.dateOut = new Date().toISOString();
            }
        }
        this.saveData();
    },

    // --------------------------------------------------------------------------
    // Inventory Logic
    // --------------------------------------------------------------------------
    renderInventory() {
        const tbody = document.getElementById('inventory-table');
        if (!tbody) return;
        tbody.innerHTML = '';

        this.data.products.forEach(p => {
            // Search Filter
            if (this.searchTerm &&
                !p.name.toLowerCase().includes(this.searchTerm) &&
                !p.category.toLowerCase().includes(this.searchTerm)) {
                return;
            }

            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-800/50 transition-colors';
            tr.innerHTML = `
                <td class="p-4 font-medium text-white">${p.name}</td>
                <td class="p-4"><span class="px-2 py-1 rounded-md bg-slate-800 border border-slate-700 text-xs text-slate-300">${p.category}</span></td>
                <td class="p-4 font-mono text-brand-400">${this.formatCurrency(p.price)}</td>
                <td class="p-4">
                    <span class="${p.stock < 5 ? 'text-red-400 font-bold' : 'text-slate-300'}">${p.stock}</span>
                </td>
                <td class="p-4">
                    <button onclick="app.deleteProduct('${p.id}')" class="text-slate-500 hover:text-red-500 transition-colors"><i class="fa-solid fa-trash"></i></button>
                    <!-- Edit could be added here -->
                </td>
             `;
            tbody.appendChild(tr);
        });
    },

    saveProduct() {
        const name = document.getElementById('prod-name').value;
        const cat = document.getElementById('prod-cat').value;
        const price = parseFloat(document.getElementById('prod-price').value) || 0;
        const stock = parseInt(document.getElementById('prod-stock').value) || 0;

        if (!name || stock < 0) {
            this.showToast('Invalid data', 'error');
            return;
        }

        const product = {
            id: 'P' + Date.now().toString().slice(-6),
            name,
            category: cat,
            price,
            stock
        };

        this.data.products.push(product);
        this.saveData();
        this.closeModal('modal-product');
        this.showToast('Product added successfully');
    },

    deleteProduct(id) {
        if (!confirm('Delete this product?')) return;
        this.data.products = this.data.products.filter(p => p.id !== id);
        this.saveData();
        this.showToast('Product deleted');
    },

    // --------------------------------------------------------------------------
    // Customer Logic
    // --------------------------------------------------------------------------
    renderCustomers() {
        const tbody = document.getElementById('customers-table');
        if (!tbody) return;
        tbody.innerHTML = '';

        this.data.customers.forEach(c => {
            // Search Filter
            if (this.searchTerm &&
                !c.name.toLowerCase().includes(this.searchTerm) &&
                !c.phone.includes(this.searchTerm)) {
                return;
            }

            const historyCount = this.data.repairs.filter(r => r.customer === c.name).length;
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-800/50 transition-colors';
            tr.innerHTML = `
                <td class="p-4 font-medium text-white flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">${c.name.charAt(0)}</div>
                    ${c.name}
                </td>
                <td class="p-4 text-slate-300">${c.phone}</td>
                <td class="p-4 text-slate-400 italic">${c.email || '-'}</td>
                <td class="p-4"><span class="px-2 py-1 rounded bg-slate-800 text-xs text-slate-400">${historyCount} Repairs</span></td>
             `;
            tbody.appendChild(tr);
        });
    },

    saveCustomer() {
        const name = document.getElementById('cust-name').value;
        const phone = document.getElementById('cust-phone').value;
        const email = document.getElementById('cust-email').value;

        if (!name) {
            this.showToast('Name is required', 'error');
            return;
        }

        const customer = {
            id: 'C' + Date.now().toString().slice(-6),
            name,
            phone,
            email,
            history: []
        };

        this.data.customers.push(customer);
        this.saveData();
        this.closeModal('modal-customer');
        this.showToast('Customer added');
    },

    // --------------------------------------------------------------------------
    // Utilities
    // --------------------------------------------------------------------------
    formatCurrency(amount) {
        return 'Rs. ' + amount.toLocaleString('en-LK', { minimumFractionDigits: 2 });
    },

    renderAll() {
        if (this.currentView === 'dashboard') this.renderDashboard();
        if (this.currentView === 'pos') this.renderPOS();
        this.renderCart();
        if (this.currentView === 'repairs') this.renderRepairs();
        if (this.currentView === 'inventory') this.renderInventory();
        if (this.currentView === 'customers') this.renderCustomers();
    },

    setupEventListeners() {
        // Search
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.toLowerCase();
                this.renderAll();
            });
        }

        // Category Filter for POS
        document.querySelectorAll('.category-filter').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.category-filter').forEach(b => {
                    b.classList.remove('active', 'bg-brand-600', 'text-white', 'shadow-lg');
                    b.classList.add('bg-slate-800', 'text-slate-300');
                });
                e.target.classList.remove('bg-slate-800', 'text-slate-300');
                e.target.classList.add('active', 'bg-brand-600', 'text-white', 'shadow-lg');
                this.renderPOS();
            });
        });

        // Status Filter for Repairs
        document.querySelectorAll('.status-filter, .active-status-filter').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const isAll = e.target.innerText === 'All';
                document.querySelectorAll('.active-status-filter').forEach(b => {
                    b.className = 'px-3 py-1.5 rounded-lg hover:bg-slate-700 text-slate-400 text-sm status-filter';
                });
                e.target.className = 'px-3 py-1.5 rounded-lg bg-slate-700 text-white text-sm active-status-filter';
                this.renderRepairs();
            });
        });
    },

    startClock() {
        const update = () => {
            const now = new Date();
            const elTime = document.getElementById('clock-time');
            const elDate = document.getElementById('clock-date');

            if (elTime) elTime.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (elDate) elDate.innerText = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
        };
        update();
        setInterval(update, 1000);
    },

    printReceipt(sale) {
        const container = document.getElementById('receipt-items');
        if (!container) return;

        container.innerHTML = '';
        sale.items.forEach(item => {
            container.innerHTML += `
                <tr>
                    <td>${item.name}</td>
                    <td class="text-right">${item.qty} x ${item.price}</td>
                </tr>
            `;
        });
        document.getElementById('receipt-total').innerText = this.formatCurrency(sale.total);
        window.print();
    }
};

// Start
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
