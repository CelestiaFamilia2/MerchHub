// src/vendor/main.js
import { authScreen } from '../screens/auth.js';
import { menuScreen } from '../screens/menu.js';
import { cartScreen } from '../screens/cart.js';
import { rewardsScreen } from '../screens/rewards.js';
import { confirmationScreen } from '../screens/confirmation.js';
import { DatabaseService } from '../services/dbService.js';
import { Toast } from '../ui/toast.js';

const QRCodeGenerator = {
    generateSVG() {
        return `
            <svg viewBox="0 0 100 100" class="w-full h-full text-navy-900" fill="currentColor">
                <rect x="5" y="5" width="25" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="4"/>
                <rect x="11" y="11" width="13" height="13" rx="2"/>
                <rect x="70" y="5" width="25" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="4"/>
                <rect x="76" y="11" width="13" height="13" rx="2"/>
                <rect x="5" y="70" width="25" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="4"/>
                <rect x="11" y="76" width="13" height="13" rx="2"/>
                <rect x="35" y="5" width="8" height="8" rx="1"/>
                <rect x="48" y="5" width="16" height="8" rx="1"/>
                <rect x="35" y="18" width="12" height="12" rx="2"/>
                <rect x="52" y="18" width="8" height="8" rx="1"/>
                <rect x="35" y="35" width="30" height="30" rx="3" fill="#10b981"/>
                <text x="50" y="54" font-size="10" font-weight="bold" fill="white" text-anchor="middle">CTU</text>
                <rect x="5" y="35" width="8" height="16" rx="1"/>
                <rect x="18" y="35" width="12" height="8" rx="1"/>
                <rect x="18" y="48" width="8" height="16" rx="1"/>
                <rect x="70" y="35" width="12" height="8" rx="1"/>
                <rect x="85" y="35" width="10" height="18" rx="1"/>
                <rect x="70" y="48" width="12" height="12" rx="1"/>
                <rect x="35" y="70" width="10" height="10" rx="1"/>
                <rect x="48" y="70" width="18" height="8" rx="1"/>
                <rect x="70" y="70" width="8" height="25" rx="1"/>
                <rect x="82" y="70" width="13" height="10" rx="1"/>
                <rect x="35" y="84" width="25" height="11" rx="1"/>
                <rect x="82" y="84" width="13" height="11" rx="1"/>
            </svg>
        `;
    }
};

const i18n = {
    en: {
        sub_welcome: "Your campus. Your collection.",
        sub_auth: "Enter your 7-digit Student ID to continue.",
        sub_menu: "Thoughtful essentials for class and campus.",
        sub_checkout: "Review your items, apply your rewards and choose a payment option.",
        sub_rewards: "Campus loyalty looks great on you.",
        start_btn: "Tap Screen to Start",
        checkout_btn: "Proceed to Checkout",
        pay_btn: "Pay Now"
    },
    tl: {
        sub_welcome: "Koleksyon para sa iyong campus.",
        sub_auth: "I-type ang iyong 7-digit Student ID.",
        sub_menu: "Mga kagamitan para sa klase at campus.",
        sub_checkout: "Suriin ang iyong mga binili at pumili ng kabayaran.",
        sub_rewards: "Ang iyong loyalty points para sa CTU rewards.",
        start_btn: "Pindutin ang Screen Para Magsimula",
        checkout_btn: "Pumunta sa Checkout",
        pay_btn: "Magbayad Ngayon"
    }
};

class KioskRouter {
    constructor(containerElement) {
        this.container = containerElement;
        this.state = {
            currentScreen: '01_Welcome',
            user: null,
            cart: [],
            selectedCategory: 'All',
            searchQuery: '',
            appliedReward: null,
            paymentMethod: 'rfid',
            lang: 'en'
        };
        this.idleTimeout = null;
        this.countdownInterval = null;
        this.initIdleMonitor();
        this.initAdminTrigger();
        this.initLangToggle();
    }

    // Inside src/vendor/main.js
    initLangToggle() {
        document.addEventListener('click', (e) => {
            const langBtn = e.target.closest('#lang-btn');
            if (langBtn) {
                this.state.lang = this.state.lang === 'en' ? 'tl' : 'en';
                const indicator = document.getElementById('lang-indicator');
                if (indicator) {
                    if (this.state.lang === 'en') {
                        indicator.innerHTML = '<span class="text-mint-300 font-bold">EN</span> | <span class="text-gray-400">TL</span>';
                    } else {
                        indicator.innerHTML = '<span class="text-gray-400">EN</span> | <span class="text-mint-300 font-bold">TL</span>';
                    }
                }
                this.go(this.state.currentScreen, this.state);
            }
        });
    }

    initIdleMonitor() {
        const resetIdle = () => {
            clearTimeout(this.idleTimeout);
            clearInterval(this.countdownInterval);
            const banner = document.getElementById('idle-warning-banner');
            if (banner) banner.remove();

            if (this.state.currentScreen !== '01_Welcome') {
                this.idleTimeout = setTimeout(() => {
                    this.showInactivityWarning();
                }, 50000);
            }
        };

        window.addEventListener('click', resetIdle);
        window.addEventListener('touchstart', resetIdle);
        window.addEventListener('mousemove', resetIdle);
    }

    showInactivityWarning() {
        let secondsLeft = 10;
        const banner = document.createElement('div');
        banner.id = 'idle-warning-banner';
        banner.className = 'absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in';
        banner.innerHTML = `
            <div class="bg-white rounded-3xl p-6 w-full max-w-sm text-center shadow-2xl space-y-3">
                <div class="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xl">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <h3 class="text-base font-bold text-navy-900">Are you still there?</h3>
                <p class="text-xs text-gray-500">Your session will reset in <span id="idle-countdown" class="font-bold text-mint-600">${secondsLeft}</span> seconds due to inactivity.</p>
                <button id="stay-active-btn" class="w-full py-3 bg-navy-900 text-white font-bold rounded-xl text-xs">I'm still shopping</button>
            </div>
        `;
        document.body.appendChild(banner);

        document.getElementById('stay-active-btn').onclick = () => {
            banner.remove();
            this.initIdleMonitor();
        };

        this.countdownInterval = setInterval(() => {
            secondsLeft--;
            const countEl = document.getElementById('idle-countdown');
            if (countEl) countEl.textContent = secondsLeft;

            if (secondsLeft <= 0) {
                clearInterval(this.countdownInterval);
                banner.remove();
                this.go('01_Welcome', { user: null, cart: [], appliedReward: null });
            }
        }, 1000);
    }

    initAdminTrigger() {
        let tapCount = 0;
        let tapTimer = null;
        document.addEventListener('click', (e) => {
            if (e.target.closest('#header-logo-trigger')) {
                tapCount++;
                clearTimeout(tapTimer);
                tapTimer = setTimeout(() => { tapCount = 0; }, 2500);
                if (tapCount >= 5) {
                    tapCount = 0;
                    this.openAdminPinModal();
                }
            }
        });
    }

    openAdminPinModal() {
        const modal = document.createElement('div');
        modal.className = 'absolute inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl p-6 w-full max-w-xs text-center shadow-2xl space-y-3">
                <div class="w-12 h-12 bg-mint-100 text-mint-600 rounded-full flex items-center justify-center mx-auto text-xl">
                    <i class="fa-solid fa-lock"></i>
                </div>
                <h3 class="text-base font-bold text-navy-900">Manager Access</h3>
                <p class="text-xs text-gray-500">Enter 4-digit PIN (Default: 2026)</p>
                <input id="admin-pin-input" type="password" maxlength="4" class="w-full bg-slate-100 border rounded-xl py-2 text-center text-xl font-bold tracking-widest focus:outline-none focus:border-mint-500">
                <div class="flex space-x-2 pt-2">
                    <button id="cancel-admin-pin" class="w-1/2 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl text-xs">Cancel</button>
                    <button id="submit-admin-pin" class="w-1/2 py-2.5 bg-navy-900 text-white font-bold rounded-xl text-xs">Enter</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        const input = modal.querySelector('#admin-pin-input');
        input.focus();

        modal.querySelector('#cancel-admin-pin').onclick = () => modal.remove();
        modal.querySelector('#submit-admin-pin').onclick = () => {
            if (input.value === '2026') {
                modal.remove();
                this.openAdminDashboard();
            } else {
                Toast.show('Incorrect Admin PIN', 'error');
                input.value = '';
            }
        };
    }

    async openAdminDashboard() {
        const [products, orders] = await Promise.all([
            DatabaseService.getProducts(),
            DatabaseService.getAllOrders()
        ]);
        const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

        const modal = document.createElement('div');
        modal.className = 'absolute inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl p-6 w-full max-w-xl shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
                <div class="flex justify-between items-center border-b pb-3 shrink-0">
                    <div>
                        <span class="text-[10px] font-bold text-mint-600 uppercase">MANAGER PORTAL</span>
                        <h3 class="text-lg font-bold text-navy-900">CTU Kiosk Admin & Inventory</h3>
                    </div>
                    <button id="close-admin" class="text-gray-400 hover:text-gray-600 font-bold text-lg">✕</button>
                </div>
                
                <div class="grid grid-cols-2 gap-3 text-xs shrink-0">
                    <div class="bg-slate-50 border p-3 rounded-xl"><span class="text-gray-500 block">Total Orders</span><span class="text-lg font-bold text-navy-900">${orders.length}</span></div>
                    <div class="bg-slate-50 border p-3 rounded-xl"><span class="text-gray-500 block">Gross Sales</span><span class="text-lg font-bold text-mint-600">₱${totalSales.toFixed(2)}</span></div>
                </div>

                <div class="flex-1 overflow-y-auto space-y-2 text-xs border rounded-2xl p-3 bg-slate-50">
                    <h4 class="font-bold text-navy-900 mb-1">Catalog Inventory (${products.length} Products)</h4>
                    ${products.map(p => `
                        <div class="bg-white p-2.5 rounded-xl border flex items-center justify-between space-x-2">
                            <div class="flex items-center space-x-2 flex-1">
                                <img src="${p.image}" class="w-10 h-10 rounded-lg object-cover bg-slate-100">
                                <div class="flex-1">
                                    <h5 class="font-bold text-navy-900">${p.name}</h5>
                                    <p class="text-[10px] text-gray-500">₱${p.price} • Stock: <span id="stock-val-${p.id}">${p.stock || 0}</span></p>
                                </div>
                            </div>
                            <div class="flex items-center space-x-1">
                                <button class="stock-btn w-6 h-6 bg-slate-100 font-bold rounded text-xs" data-id="${p.id}" data-stock="${p.stock}" data-action="minus">-</button>
                                <button class="stock-btn w-6 h-6 bg-navy-900 text-white font-bold rounded text-xs" data-id="${p.id}" data-stock="${p.stock}" data-action="plus">+</button>
                                <button class="del-prod-btn px-2.5 py-1 bg-rose-50 text-rose-600 font-bold rounded text-[11px] border border-rose-200" data-id="${p.id}">Delete</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelector('#close-admin').onclick = () => {
            modal.remove();
            if (this.state.currentScreen === 'menu') this.go('menu', this.state);
        };

        modal.querySelectorAll('.stock-btn').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.getAttribute('data-id');
                const action = btn.getAttribute('data-action');
                const currentStock = parseInt(btn.getAttribute('data-stock'), 10);
                const newStock = action === 'plus' ? currentStock + 1 : Math.max(0, currentStock - 1);

                await DatabaseService.updateProduct(id, { stock: newStock });
                btn.setAttribute('data-stock', newStock);
                modal.querySelector(`#stock-val-${id}`).textContent = newStock;
            };
        });

        modal.querySelectorAll('.del-prod-btn').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.getAttribute('data-id');
                await DatabaseService.deleteProduct(id);
                Toast.show('Product deleted.', 'info');
                modal.remove();
                this.openAdminDashboard();
            };
        });
    }

    async go(screenName, newState = {}) {
        this.state = { ...this.state, ...newState, currentScreen: screenName };
        const mainFooter = document.getElementById('main-footer');
        const navBackBtn = document.getElementById('nav-back-btn');
        const footerCartInfo = document.getElementById('footer-cart-info');
        const footerBackBtn = document.getElementById('footer-back-btn');
        const footerActionBtn = document.getElementById('footer-action-btn');
        const footerActionText = document.getElementById('footer-action-text');
        const headerSubtitle = document.getElementById('header-subtitle');

        const lang = this.state.lang;
        if (headerSubtitle) {
            if (screenName === '01_Welcome') headerSubtitle.textContent = i18n[lang].sub_welcome;
            else if (screenName === 'auth') headerSubtitle.textContent = i18n[lang].sub_auth;
            else if (screenName === 'menu') headerSubtitle.textContent = i18n[lang].sub_menu;
            else if (screenName === 'checkout') headerSubtitle.textContent = i18n[lang].sub_checkout;
            else if (screenName === 'rewards') headerSubtitle.textContent = i18n[lang].sub_rewards;
        }

        const totalItems = this.state.cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = this.state.cart.reduce((sum, item) => sum + (item.isFreeReward ? 0 : item.product.price * item.qty), 0);

        let discount = 0;
        if (this.state.appliedReward && this.state.appliedReward.type === 'discount') {
            discount = this.state.appliedReward.value;
        }
        const finalTotal = Math.max(0, subtotal - discount);

        if (footerCartInfo) {
            footerCartInfo.textContent = `${totalItems} Items in Cart | Total: ₱${finalTotal.toFixed(2)}`;
        }

        if (screenName === '01_Welcome') {
            mainFooter.classList.add('hidden');
            navBackBtn.classList.add('hidden');
            this.container.innerHTML = `
                <div class="flex-1 flex flex-col justify-between p-6 text-center">
                    <div class="pt-2"><span class="bg-mint-50 text-mint-600 text-xs font-semibold px-4 py-1.5 rounded-full border border-mint-300">Campus essentials. CTU pride.</span></div>
                    <div class="my-4"><img src="images/product-hoodie.jpg" class="w-full h-44 object-cover rounded-2xl shadow-lg"></div>
                    <h2 class="text-2xl font-bold text-navy-900">Welcome to CTU MERCHandise Kiosk</h2>
                    <p class="text-xs text-gray-500">Tap below to start browsing products and redeem student rewards</p>
                    <button id="welcome-start-btn" class="w-full py-4 bg-navy-900 text-white font-bold rounded-2xl shadow-xl">${i18n[lang].start_btn}</button>
                </div>
            `;
            document.getElementById('welcome-start-btn').onclick = () => this.go('auth');
        } else if (screenName === 'auth') {
            mainFooter.classList.add('hidden');
            navBackBtn.classList.remove('hidden');
            navBackBtn.onclick = () => this.go('01_Welcome');
            this.container.innerHTML = authScreen.render();
            authScreen.initListeners(this, this.state);
        } else if (screenName === 'menu') {
            mainFooter.classList.remove('hidden');
            navBackBtn.classList.remove('hidden');
            navBackBtn.onclick = () => this.go('auth');

            footerBackBtn.textContent = this.state.user ? 'Logout' : 'Switch ID';
            footerBackBtn.onclick = () => this.go('auth', { cart: [], user: null, appliedReward: null });

            footerActionText.textContent = i18n[lang].checkout_btn;
            footerActionBtn.disabled = this.state.cart.length === 0;
            footerActionBtn.style.opacity = this.state.cart.length === 0 ? '0.5' : '1';
            footerActionBtn.onclick = () => {
                if (this.state.cart.length > 0) this.go('checkout');
            };

            this.container.innerHTML = await menuScreen.render(this.state);
            menuScreen.initListeners(this, this.state);
        } else if (screenName === 'checkout') {
            mainFooter.classList.remove('hidden');
            navBackBtn.classList.remove('hidden');
            navBackBtn.onclick = () => this.go('menu');

            footerBackBtn.textContent = 'Back to Menu';
            footerBackBtn.onclick = () => this.go('menu');

            footerActionText.textContent = `${i18n[lang].pay_btn} (₱${finalTotal.toFixed(2)})`;
            footerActionBtn.disabled = this.state.cart.length === 0;
            footerActionBtn.style.opacity = this.state.cart.length === 0 ? '0.5' : '1';

            footerActionBtn.onclick = async () => {
                if (this.state.cart.length === 0) return;

                if (this.state.paymentMethod === 'rfid' && this.state.user) {
                    if (this.state.user.balance < finalTotal) {
                        Toast.show('Insufficient RFID balance!', 'error');
                        return;
                    }
                }

                if (this.state.paymentMethod === 'ewallet') {
                    const qrModal = document.getElementById('qr-modal');
                    const qrContainer = document.getElementById('qr-code-svg-container');
                    if (qrContainer) qrContainer.innerHTML = QRCodeGenerator.generateSVG();
                    document.getElementById('qr-amount-due').textContent = `₱${finalTotal.toFixed(2)}`;
                    if (qrModal) qrModal.classList.remove('hidden');

                    document.getElementById('close-qr-btn').onclick = () => qrModal.classList.add('hidden');
                    document.getElementById('sim-scan-btn').onclick = async () => {
                        qrModal.classList.add('hidden');
                        await this.finalizeOrder(finalTotal);
                    };
                } else {
                    await this.finalizeOrder(finalTotal);
                }
            };

            this.container.innerHTML = cartScreen.render(this.state);
            cartScreen.initListeners(this, this.state);
        } else if (screenName === 'rewards') {
            mainFooter.classList.add('hidden');
            navBackBtn.classList.remove('hidden');
            navBackBtn.onclick = () => this.go('checkout');
            this.container.innerHTML = await rewardsScreen.render(this.state);
            rewardsScreen.initListeners(this, this.state);
        } else if (screenName === 'confirmation') {
            mainFooter.classList.add('hidden');
            navBackBtn.classList.add('hidden');
            this.container.innerHTML = confirmationScreen.render(this.state);
            confirmationScreen.initListeners(this, this.state);
        }
    }

    async finalizeOrder(finalTotal) {
        try {
            const res = await DatabaseService.processCheckout({
                studentId: this.state.user ? this.state.user.id : null,
                total: finalTotal,
                paymentMethod: this.state.paymentMethod,
                items: this.state.cart,
                appliedReward: this.state.appliedReward
            });

            if (res.updatedStudent) {
                this.state.user = res.updatedStudent;
            }

            Toast.show('Order confirmed and saved to SQLite!', 'success');
            this.go('confirmation', { orderRef: res.refNo });
        } catch (err) {
            Toast.show(`Checkout failed: ${err.message}`, 'error');
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const screenContainer = document.getElementById('screen-container');
    window.router = new KioskRouter(screenContainer);
    window.router.go('01_Welcome');
});