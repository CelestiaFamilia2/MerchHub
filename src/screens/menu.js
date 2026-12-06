// src/screens/menu.js
import { DatabaseService } from '../services/dbService.js';
import { Toast } from '../ui/toast.js';

export const menuScreen = {
    async render(state) {
        const categories = ['All', 'Hoodies', 'T-Shirts', 'Drinkware', 'Accessories'];
        const allProducts = await DatabaseService.getProducts();
        state.cachedProducts = allProducts;

        const products = allProducts.filter(p => {
            const matchCat = state.selectedCategory === 'All' || !state.selectedCategory ? true : p.category === state.selectedCategory;
            const matchSearch = state.searchQuery ? p.name.toLowerCase().includes(state.searchQuery.toLowerCase()) : true;
            return matchCat && matchSearch;
        });

        return `
            <div class="p-4 sm:p-5 space-y-4 animate-fade-in pb-10">
                <div class="flex items-center justify-between">
                    <div>
                        <span class="text-[10px] font-bold uppercase tracking-wider text-mint-600">THE CAMPUS COLLECTION</span>
                        <h2 class="text-xl font-bold text-navy-900">Find your next campus favorite</h2>
                        <p class="text-xs text-gray-500">${allProducts.length} campus items ready for pickup.</p>
                    </div>
                    ${state.user ? `
                        <button id="goto-rewards-btn" class="bg-mint-50 hover:bg-mint-100 transition border border-mint-300 rounded-2xl px-3.5 py-2 text-left flex items-center space-x-2.5 shadow-xs">
                            <div class="w-8 h-8 bg-mint-500 text-white rounded-xl flex items-center justify-center text-xs">
                                <i class="fa-solid fa-gift"></i>
                            </div>
                            <div>
                                <div class="text-xs font-extrabold text-navy-900">${state.user.points} pts</div>
                                <div class="text-[10px] text-mint-600 font-semibold">Rewards & Balance</div>
                            </div>
                        </button>
                    ` : `
                        <button id="login-prompt-btn" class="bg-navy-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                            Student Login
                        </button>
                    `}
                </div>

                <div class="space-y-2">
                    <div class="relative">
                        <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-gray-400 text-xs"></i>
                        <input id="search-input" type="text" placeholder="Search hoodies, tees, tumblers, lanyards..." value="${state.searchQuery || ''}" class="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-navy-900 focus:outline-none focus:border-mint-500 shadow-xs">
                    </div>
                    <div class="flex items-center space-x-2 overflow-x-auto pb-1">
                        ${categories.map(cat => `
                            <button class="cat-pill px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${state.selectedCategory === cat || (!state.selectedCategory && cat === 'All') ? 'bg-mint-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-slate-200 hover:bg-slate-50'}" data-cat="${cat}">${cat}</button>
                        `).join('')}
                    </div>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    ${products.length === 0 ? `
                        <div class="col-span-full py-10 text-center text-xs text-gray-400">No products match your filter.</div>
                    ` : products.map(prod => {
                        const cartItem = state.cart.find(i => i.product.id === prod.id && !i.isFreeReward);
                        const qty = cartItem ? cartItem.qty : 0;
                        const isOutOfStock = prod.stock <= 0;

                        return `
                            <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between relative">
                                ${isOutOfStock ? '<div class="absolute inset-0 bg-white/75 z-10 flex items-center justify-center"><span class="bg-rose-600 text-white font-bold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow">Out of Stock</span></div>' : ''}
                                <div class="h-28 bg-slate-100">
                                    <img src="${prod.image}" class="w-full h-full object-cover" onerror="this.src='images/product-hoodie.jpg'">
                                </div>
                                <div class="p-3 flex-1 flex flex-col justify-between space-y-2">
                                    <div>
                                        <div class="flex justify-between items-start gap-1">
                                            <h4 class="text-xs font-bold text-navy-900 leading-tight">${prod.name}</h4>
                                            <span class="text-[9px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${prod.stock > 5 ? 'bg-slate-100 text-gray-600' : 'bg-amber-100 text-amber-700'}">${prod.stock} left</span>
                                        </div>
                                        <p class="text-[10px] text-gray-400 mt-0.5">${prod.description || ''}</p>
                                    </div>
                                    <div class="flex items-center justify-between pt-1">
                                        <span class="text-xs font-extrabold text-navy-900">₱${prod.price.toFixed(2)}</span>
                                        ${qty > 0 ? `
                                            <div class="flex items-center space-x-1.5 bg-slate-100 rounded-xl p-1 border">
                                                <button class="qty-btn w-6 h-6 bg-white text-navy-900 font-bold rounded-lg text-xs shadow-xs" data-id="${prod.id}" data-action="minus">-</button>
                                                <span class="text-xs font-bold px-1">${qty}</span>
                                                <button class="qty-btn w-6 h-6 bg-navy-900 text-white font-bold rounded-lg text-xs shadow-xs" data-id="${prod.id}" data-action="plus">+</button>
                                            </div>
                                        ` : `
                                            <button class="add-btn ${isOutOfStock ? 'bg-gray-300 cursor-not-allowed' : 'bg-navy-900 hover:bg-slate-800 active:scale-95'} text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition" data-id="${prod.id}" ${isOutOfStock ? 'disabled' : ''}>Add</button>
                                        `}
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    },
    initListeners(router, state) {
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value;
                router.go('menu', state);
            });
            if (state.searchQuery) {
                searchInput.focus();
                searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
            }
        }

        document.querySelectorAll('.cat-pill').forEach(btn => {
            btn.addEventListener('click', () => {
                state.selectedCategory = btn.getAttribute('data-cat');
                router.go('menu', state);
            });
        });

        document.querySelectorAll('.add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const product = (state.cachedProducts || []).find(p => p.id === id);
                if (!product || product.stock <= 0) return;

                const existing = state.cart.find(i => i.product.id === id && !i.isFreeReward);
                const currentQty = existing ? existing.qty : 0;

                if (currentQty >= product.stock) {
                    Toast.show(`Sorry, only ${product.stock} units available in stock.`, 'warning');
                    return;
                }

                if (existing) existing.qty++;
                else state.cart.push({ product, qty: 1, isFreeReward: false });

                Toast.show(`Added ${product.name} to bag`, 'success', 1500);
                router.go('menu', state);
            });
        });

        document.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const action = btn.getAttribute('data-action');
                const product = (state.cachedProducts || []).find(p => p.id === id);
                const idx = state.cart.findIndex(i => i.product.id === id && !i.isFreeReward);

                if (idx !== -1) {
                    if (action === 'plus') {
                        if (product && state.cart[idx].qty >= product.stock) {
                            Toast.show(`Maximum available stock reached (${product.stock}).`, 'warning');
                            return;
                        }
                        state.cart[idx].qty++;
                    } else {
                        state.cart[idx].qty--;
                        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
                    }
                    router.go('menu', state);
                }
            });
        });

        const rewardsBtn = document.getElementById('goto-rewards-btn');
        if (rewardsBtn) {
            rewardsBtn.addEventListener('click', () => router.go('rewards', state));
        }

        const loginPromptBtn = document.getElementById('login-prompt-btn');
        if (loginPromptBtn) {
            loginPromptBtn.addEventListener('click', () => router.go('auth', state));
        }
    }
};