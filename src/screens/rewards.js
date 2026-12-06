// src/screens/rewards.js
import { DatabaseService } from '../services/dbService.js';
import { Toast } from '../ui/toast.js';

export const rewardsScreen = {
    async render(state) {
        const student = state.user;
        const vouchers = await DatabaseService.getVouchers();
        const activityData = await DatabaseService.getStudentActivity(student.id);
        const { history, orders } = activityData;

        return `
            <div class="flex-1 p-5 flex flex-col justify-between animate-fade-in pb-10 overflow-y-auto">
                <div class="space-y-4">
                    <!-- User Header -->
                    <div class="bg-navy-900 text-white p-4 rounded-3xl shadow-md space-y-3">
                        <div class="flex justify-between items-start">
                            <div>
                                <span class="text-[10px] font-bold text-mint-400 uppercase tracking-wider">CTU STUDENT REWARDS & PORTAL</span>
                                <h2 class="text-lg font-bold mt-0.5">Welcome, ${student.name}!</h2>
                                <p class="text-[11px] text-gray-300">Student ID: ${student.id}</p>
                            </div>
                            <div class="text-right bg-slate-800/80 px-3 py-1.5 rounded-2xl border border-slate-700">
                                <span class="text-lg font-extrabold text-mint-400">${student.points}</span>
                                <span class="text-[10px] text-gray-300 block">Available Points</span>
                            </div>
                        </div>

                        <div class="bg-slate-800/90 border border-slate-700 p-3 rounded-2xl flex items-center justify-between">
                            <div>
                                <span class="text-[10px] text-gray-400 block uppercase">RFID Account Balance</span>
                                <span class="text-base font-bold text-white">₱${student.balance.toFixed(2)}</span>
                            </div>
                            <button id="topup-btn" class="px-4 py-2 bg-mint-500 hover:bg-mint-600 text-slate-900 font-bold rounded-xl text-xs transition shadow-md">
                                + Top Up ₱500
                            </button>
                        </div>
                    </div>

                    <!-- Tabs Header -->
                    <div class="flex bg-slate-100 p-1 rounded-2xl text-xs font-semibold">
                        <button id="tab-vouchers" class="flex-1 py-2 rounded-xl bg-white text-navy-900 shadow-xs transition">Reward Vouchers (${vouchers.length})</button>
                        <button id="tab-orders" class="flex-1 py-2 rounded-xl text-gray-500 transition">Order History (${orders.length})</button>
                    </div>

                    <!-- Vouchers Section -->
                    <div id="section-vouchers" class="space-y-2">
                        <p class="text-[11px] text-gray-500 px-1">Redeem your accumulated loyalty points for store discounts and free campus merchandise items!</p>
                        ${vouchers.map(v => `
                            <div class="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between shadow-xs">
                                <div>
                                    <h4 class="font-bold text-navy-900 text-xs">${v.name}</h4>
                                    <p class="text-[10px] text-gray-500">Cost: <span class="font-bold text-mint-600">${v.pointsCost} points</span> • Type: <span class="uppercase font-semibold">${v.type}</span></p>
                                </div>
                                <button class="redeem-btn px-3.5 py-1.5 bg-mint-600 hover:bg-mint-700 text-white font-bold rounded-xl text-xs transition shadow-sm" data-id="${v.id}">
                                    Redeem Voucher
                                </button>
                            </div>
                        `).join('')}
                    </div>

                    <!-- Order History Section (Showing Redeemed Vouchers & Items) -->
                    <div id="section-orders" class="space-y-3 hidden">
                        ${orders.length === 0 ? '<p class="text-xs text-gray-400 text-center py-6">No previous orders or redeemed vouchers found.</p>' : ''}
                        ${orders.map(o => {
                            const itemsList = typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []);
                            return `
                                <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3 text-xs">
                                    <div class="flex justify-between items-start border-b border-slate-100 pb-2">
                                        <div>
                                            <h4 class="font-bold text-navy-900">${o.ref}</h4>
                                            <p class="text-[10px] text-gray-500">${o.date}</p>
                                        </div>
                                        <span class="px-2.5 py-1 bg-emerald-50 text-emerald-600 font-bold rounded-full text-[10px] border border-emerald-200">${o.status}</span>
                                    </div>

                                    <!-- Purchased Items & Redeemed Vouchers Breakdown -->
                                    <div class="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                        <span class="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Transaction Summary</span>
                                        ${itemsList.map(item => `
                                            <div class="flex items-center justify-between text-xs py-0.5">
                                                <div class="flex items-center space-x-2">
                                                    <span class="font-bold text-navy-900">${item.qty}x</span>
                                                    <span class="text-slate-700">${item.product ? item.product.name : 'Item'}</span>
                                                </div>
                                                <span class="font-semibold text-navy-900">${item.isFreeReward ? 'REDEEMED' : `₱${(item.product.price * item.qty).toFixed(2)}`}</span>
                                            </div>
                                        `).join('')}
                                    </div>

                                    <div class="flex justify-between items-center pt-1">
                                        <span class="text-gray-500 text-[11px]">${o.paymentMethod}</span>
                                        <span class="font-bold text-navy-900 text-sm">₱${o.total.toFixed(2)}</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div class="pt-4">
                    <button id="back-to-checkout-btn" class="w-full py-3 bg-navy-900 text-white font-bold rounded-2xl text-xs shadow-md">
                        Return to Checkout
                    </button>
                </div>
            </div>
        `;
    },
    initListeners(router, state) {
        const tabVouchers = document.getElementById('tab-vouchers');
        const tabOrders = document.getElementById('tab-orders');
        const secVouchers = document.getElementById('section-vouchers');
        const secOrders = document.getElementById('section-orders');

        tabVouchers.onclick = () => {
            tabVouchers.className = 'flex-1 py-2 rounded-xl bg-white text-navy-900 shadow-xs transition';
            tabOrders.className = 'flex-1 py-2 rounded-xl text-gray-500 transition';
            secVouchers.classList.remove('hidden');
            secOrders.classList.add('hidden');
        };

        tabOrders.onclick = () => {
            tabOrders.className = 'flex-1 py-2 rounded-xl bg-white text-navy-900 shadow-xs transition';
            tabVouchers.className = 'flex-1 py-2 rounded-xl text-gray-500 transition';
            secOrders.classList.remove('hidden');
            secVouchers.classList.add('hidden');
        };

        document.getElementById('topup-btn').onclick = async () => {
            try {
                const updated = await DatabaseService.topUpBalance(state.user.id, 500);
                state.user = updated;
                Toast.show('Successfully topped up ₱500 (+10 bonus points)!', 'success');
                router.go('rewards', state);
            } catch (e) {
                Toast.show('Top up failed', 'error');
            }
        };

        document.querySelectorAll('.redeem-btn').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.getAttribute('data-id');
                const vouchers = await DatabaseService.getVouchers();
                const voucher = vouchers.find(v => v.id === id);

                if (state.user.points < voucher.pointsCost) {
                    Toast.show(`Insufficient points! You need ${voucher.pointsCost} pts.`, 'error');
                    return;
                }

                state.appliedReward = voucher;
                Toast.show(`Voucher successfully applied: ${voucher.name}!`, 'success');
                router.go('checkout', state);
            };
        });

        document.getElementById('back-to-checkout-btn').onclick = () => {
            router.go('checkout', state);
        };
    }
};