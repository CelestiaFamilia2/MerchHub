// src/screens/confirmation.js
export const confirmationScreen = {
    render(state) {
        const subtotal = state.cart.reduce((sum, item) => sum + (item.isFreeReward ? 0 : item.product.price * item.qty), 0);
        const discount = state.appliedReward && state.appliedReward.type === 'discount' ? state.appliedReward.value : 0;
        const finalTotal = Math.max(0, subtotal - discount);

        return `
            <div class="flex-1 flex items-center justify-center p-6 animate-fade-in bg-slate-900/50">
                <div class="bg-white rounded-3xl p-6 w-full max-w-sm text-center shadow-2xl border relative overflow-hidden">
                    <div class="absolute -top-2 left-1/2 transform -translate-x-1/2 w-3/4 h-2 border-b-2 border-dashed border-mint-500"></div>

                    <div class="w-14 h-14 bg-mint-100 text-mint-600 rounded-full flex items-center justify-center mx-auto mb-3 border-2 border-mint-500 animate-bounce">
                        <i class="fa-solid fa-check text-xl"></i>
                    </div>
                    <h3 class="text-lg font-bold text-navy-900">Order Confirmed!</h3>
                    <p class="text-[11px] text-gray-500 mt-0.5">Please present your digital reference code at the campus store counter.</p>
                    
                    <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 my-4 text-left text-xs space-y-2 font-mono">
                        <div class="flex justify-between border-b pb-1.5"><span class="text-gray-500">Ref #:</span><span class="font-bold text-navy-900">${state.orderRef}</span></div>
                        <div class="flex justify-between"><span class="text-gray-500">Total Paid:</span><span class="font-bold text-mint-600">₱${finalTotal.toFixed(2)}</span></div>
                        <div class="flex justify-between"><span class="text-gray-500">Pickup:</span><span class="font-medium">Counter 1 • Ready in 5m</span></div>
                    </div>

                    <div class="bg-slate-900 text-mint-300 p-2.5 rounded-xl text-[10px] font-mono mb-4 tracking-widest">
                        ||| | |||| || | || |||||
                        <div class="text-[9px] text-gray-400 mt-0.5">SECURE-BARCODE-VERIFIED</div>
                    </div>

                    <button id="return-home-btn" class="w-full py-3.5 bg-navy-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition ripple">
                        Return to Menu
                    </button>
                </div>
            </div>
        `;
    },
    initListeners(router, state) {
        document.getElementById('return-home-btn').addEventListener('click', () => {
            state.cart = [];
            state.appliedReward = null;
            router.go('menu', state);
        });
    }
};