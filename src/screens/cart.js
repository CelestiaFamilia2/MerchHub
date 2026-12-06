// src/screens/cart.js
import { Toast } from '../ui/toast.js';

export const cartScreen = {
    render(state) {
        const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = state.cart.reduce((sum, item) => sum + (item.isFreeReward ? 0 : item.product.price * item.qty), 0);
        const discount = state.appliedReward && state.appliedReward.type === 'discount' ? state.appliedReward.value : 0;
        const finalTotal = Math.max(0, subtotal - discount);
        const student = state.user;

        return `
            <div class="p-5 space-y-4 animate-fade-in pb-12">
                <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-mint-600">YOUR ORDER</span>
                    <h2 class="text-xl font-bold text-navy-900">A little CTU, ready to go</h2>
                    <p class="text-xs text-gray-500">Review your items, apply your rewards and choose a payment option.</p>
                </div>

                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                    <div class="flex justify-between items-center text-xs border-b border-gray-100 pb-2">
                        <span class="font-bold text-navy-900">Your bag</span>
                        <span class="text-gray-400 text-[11px]">${totalItems} item${totalItems !== 1 ? 's' : ''}</span>
                    </div>

                    ${state.cart.length === 0 ? `
                        <p class="text-xs text-gray-400 py-4 text-center">Your bag is empty.</p>
                    ` : state.cart.map((item, idx) => `
                        <div class="flex items-center justify-between text-xs py-1">
                            <div class="flex items-center space-x-3">
                                <img src="${item.product.image || 'images/product-accessory.jpg'}" onerror="this.src='images/product-accessory.jpg'" class="w-12 h-12 rounded-xl object-cover bg-slate-100">
                                <div>
                                    <h4 class="font-bold text-navy-900">
                                        ${item.qty}x ${item.product.name}
                                        ${item.isFreeReward ? '<span class="ml-1 bg-mint-100 text-mint-700 text-[9px] px-1.5 py-0.5 rounded-full">REWARD</span>' : ''}
                                    </h4>
                                    <p class="text-[10px] text-gray-400">${item.product.description || (item.isFreeReward ? 'Redeemed loyalty reward' : '')}</p>
                                </div>
                            </div>
                            <div class="flex items-center space-x-3">
                                ${item.isFreeReward ? `
                                    <span class="font-bold text-mint-600">FREE</span>
                                ` : `
                                    <div class="flex items-center space-x-1 border border-slate-200 rounded-lg p-0.5">
                                        <button class="co-qty-btn w-5 h-5 bg-gray-100 text-gray-700 font-bold rounded flex items-center justify-center text-xs" data-idx="${idx}" data-action="minus">-</button>
                                        <span class="font-bold text-xs px-1.5">${item.qty}</span>
                                        <button class="co-qty-btn w-5 h-5 bg-navy-900 text-white font-bold rounded flex items-center justify-center text-xs" data-idx="${idx}" data-action="plus">+</button>
                                    </div>
                                    <span class="font-bold text-navy-900">₱${(item.product.price * item.qty).toFixed(2)}</span>
                                `}
                            </div>
                        </div>
                    `).join('')}
                </div>

                ${student ? `
                    <div class="bg-mint-50/80 border border-mint-300 rounded-2xl p-3.5 flex items-center justify-between shadow-xs">
                        <div class="flex items-center space-x-3">
                            <input type="checkbox" id="use-reward-check" class="w-4 h-4 accent-mint-600 rounded cursor-pointer" ${state.appliedReward ? 'checked' : ''}>
                            <div>
                                <h4 class="text-xs font-bold text-navy-900">Reward: ${state.appliedReward ? state.appliedReward.name : 'None selected'}</h4>
                                <p class="text-[10px] text-gray-500">${student.name} • ${student.points} pts available</p>
                            </div>
                        </div>
                        <button id="open-rewards-modal-btn" class="text-xs font-bold text-mint-600 hover:text-mint-700 bg-white px-3 py-1.5 rounded-xl border border-mint-200 shadow-2xs">
                            Choose Voucher &gt;
                        </button>
                    </div>
                ` : ''}

                <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs shadow-sm">
                    <div class="flex justify-between text-gray-500">
                        <span>Subtotal</span>
                        <span class="font-semibold text-navy-900">₱${subtotal.toFixed(2)}</span>
                    </div>
                    ${state.appliedReward && state.appliedReward.type === 'discount' ? `
                        <div class="flex justify-between text-mint-600 font-medium">
                            <span>Voucher Discount (${state.appliedReward.name})</span>
                            <span>-₱${discount.toFixed(2)}</span>
                        </div>
                    ` : ''}
                    <div class="flex justify-between text-base font-extrabold text-navy-900 border-t border-slate-100 pt-2">
                        <span>Total Amount</span>
                        <span class="text-mint-600">₱${finalTotal.toFixed(2)}</span>
                    </div>
                </div>

                <div class="space-y-2">
                    <div class="flex justify-between items-center text-xs">
                        <span class="font-bold text-gray-700">How would you like to pay?</span>
                        ${student ? `<span class="text-[10px] font-semibold text-mint-600">RFID Balance: ₱${student.balance.toFixed(2)}</span>` : ''}
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        <button type="button" class="pay-option-btn border-2 rounded-2xl p-3 text-left transition flex flex-col justify-between ${!student ? 'opacity-50 cursor-not-allowed' : ''} ${state.paymentMethod === 'rfid' && student ? 'border-mint-500 bg-mint-50/30' : 'border-slate-200 bg-white'}" data-method="rfid" ${!student ? 'disabled' : ''}>
                            <div class="flex justify-between items-center w-full mb-1">
                                <i class="fa-regular fa-id-card text-mint-600"></i>
                                <div class="w-3.5 h-3.5 rounded-full border border-mint-500 flex items-center justify-center ${state.paymentMethod === 'rfid' && student ? 'bg-mint-500' : ''}">
                                    ${state.paymentMethod === 'rfid' && student ? '<i class="fa-solid fa-check text-[8px] text-white"></i>' : ''}
                                </div>
                            </div>
                            <span class="text-[11px] font-bold text-navy-900 leading-tight">Student RFID / Balance</span>
                        </button>

                        <button type="button" class="pay-option-btn border-2 rounded-2xl p-3 text-left transition flex flex-col justify-between ${state.paymentMethod === 'ewallet' || !student ? 'border-mint-500 bg-mint-50/30' : 'border-slate-200 bg-white'}" data-method="ewallet">
                            <div class="flex justify-between items-center w-full mb-1">
                                <i class="fa-solid fa-wallet text-mint-600"></i>
                                <div class="w-3.5 h-3.5 rounded-full border border-mint-500 flex items-center justify-center ${state.paymentMethod === 'ewallet' || !student ? 'bg-mint-500' : ''}">
                                    ${state.paymentMethod === 'ewallet' || !student ? '<i class="fa-solid fa-check text-[8px] text-white"></i>' : ''}
                                </div>
                            </div>
                            <span class="text-[11px] font-bold text-navy-900 leading-tight">E-Wallet (GCash / Maya)</span>
                        </button>

                        <button type="button" class="pay-option-btn border-2 rounded-2xl p-3 text-left transition flex flex-col justify-between ${state.paymentMethod === 'cash' ? 'border-mint-500 bg-mint-50/30' : 'border-slate-200 bg-white'}" data-method="cash">
                            <div class="flex justify-between items-center w-full mb-1">
                                <i class="fa-solid fa-money-bill-wave text-mint-600"></i>
                                <div class="w-3.5 h-3.5 rounded-full border border-mint-500 flex items-center justify-center ${state.paymentMethod === 'cash' ? 'bg-mint-500' : ''}">
                                    ${state.paymentMethod === 'cash' ? '<i class="fa-solid fa-check text-[8px] text-white"></i>' : ''}
                                </div>
                            </div>
                            <span class="text-[11px] font-bold text-navy-900 leading-tight">Campus Cash (At Counter)</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    initListeners(router, state) {
        if (!state.user && state.paymentMethod === 'rfid') {
            state.paymentMethod = 'ewallet';
        }

        document.querySelectorAll('.co-qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-idx'), 10);
                const action = btn.getAttribute('data-action');
                const item = state.cart[idx];
                if (!item) return;

                if (action === 'plus') {
                    if (item.qty >= item.product.stock) {
                        Toast.show(`Only ${item.product.stock} units available.`, 'warning');
                        return;
                    }
                    item.qty++;
                } else {
                    item.qty--;
                    if (item.qty <= 0) state.cart.splice(idx, 1);
                }
                router.go('checkout', state);
            });
        });

        const rewardCheck = document.getElementById('use-reward-check');
        if (rewardCheck) {
            rewardCheck.addEventListener('change', (e) => {
                if (!e.target.checked) {
                    state.cart = state.cart.filter(i => !i.isFreeReward);
                    state.appliedReward = null;
                    Toast.show('Voucher removed.', 'info');
                    router.go('checkout', state);
                } else if (!state.appliedReward) {
                    router.go('rewards', state);
                }
            });
        }

        const openRewardsBtn = document.getElementById('open-rewards-modal-btn');
        if (openRewardsBtn) {
            openRewardsBtn.addEventListener('click', () => router.go('rewards', state));
        }

        document.querySelectorAll('.pay-option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.paymentMethod = btn.getAttribute('data-method');
                router.go('checkout', state);
            });
        });
    }
};