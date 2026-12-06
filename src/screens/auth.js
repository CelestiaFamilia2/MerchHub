// src/screens/auth.js
import { DatabaseService } from '../services/dbService.js';
import { Toast } from '../ui/toast.js';

let pollInterval = null;

export const authScreen = {
    render() {
        return `
            <div class="flex-1 p-5 flex flex-col justify-between animate-fade-in pb-10">
                <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-mint-600">STUDENT ACCESS & AUTHENTICATION</span>
                    <h2 class="text-xl font-bold text-navy-900 mt-0.5">Student Identification</h2>
                    <p class="text-xs text-gray-500 mb-3">Enter your ID, tap RFID, or scan the QR code with your phone.</p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <div class="w-full bg-white border-2 border-mint-500 rounded-xl px-4 py-2 text-center text-lg font-bold tracking-widest text-navy-900 shadow-sm flex items-center justify-center mb-2">
                                <span id="pin-display">7230400</span>
                            </div>

                            <div class="grid grid-cols-3 gap-1.5 max-w-xs mx-auto mb-2">
                                ${[1,2,3,4,5,6,7,8,9].map(num => `
                                    <button class="keypad-btn bg-white hover:bg-slate-100 text-navy-900 font-semibold py-2 rounded-xl shadow-xs border border-slate-200 text-sm" data-val="${num}">${num}</button>
                                `).join('')}
                                <button class="keypad-btn bg-white hover:bg-slate-100 text-rose-600 font-semibold py-2 rounded-xl border text-xs" data-val="clear">Clear</button>
                                <button class="keypad-btn bg-white hover:bg-slate-100 text-navy-900 font-semibold py-2 rounded-xl border text-sm" data-val="0">0</button>
                                <button class="keypad-btn bg-navy-900 text-white font-bold py-2 rounded-xl text-xs" data-val="go">Go</button>
                            </div>
                        </div>

                        <div class="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center text-center shadow-xs">
                            <span class="text-[10px] font-bold text-mint-600 uppercase mb-1">Scan with Phone Camera</span>
                            <div id="qr-sync-container" class="w-28 h-28 bg-slate-100 rounded-xl flex items-center justify-center mb-1">
                                <i class="fa-solid fa-spinner animate-spin text-gray-400"></i>
                            </div>
                            <p class="text-[10px] text-gray-400 leading-tight">Scan to login or register instantly on your mobile device.</p>
                        </div>
                    </div>

                    <div class="space-y-1.5 mt-2">
                        <button id="rfid-tap-btn" type="button" class="w-full bg-white hover:bg-slate-50 border border-slate-200 p-2.5 rounded-xl shadow-xs flex items-center justify-between text-left transition">
                            <div class="flex items-center space-x-2.5">
                                <div class="w-6 h-6 rounded-full bg-mint-50 text-mint-600 flex items-center justify-center text-xs">
                                    <i class="fa-solid fa-wifi"></i>
                                </div>
                                <span class="text-xs font-semibold text-slate-700">Tap RFID Student Card (PIN: 1234)</span>
                            </div>
                            <i class="fa-solid fa-chevron-right text-xs text-gray-400"></i>
                        </button>

                        <button id="guest-browse-btn" type="button" class="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-2 rounded-xl text-xs transition">
                            Continue as Guest
                        </button>
                    </div>
                </div>
            </div>
        `;
    },
    initListeners(router, state) {
        clearInterval(pollInterval);
        let enteredId = '7230400';
        const display = document.getElementById('pin-display');

        async function setupMobileQR() {
            try {
                const res = await fetch('/api/mobile-sync/init');
                const data = await res.json();
                const token = data.sessionToken;

                // Force Wi-Fi IP if accessed via localhost
                let host = window.location.hostname;
                if (host === 'localhost' || host === '127.0.0.1') {
                    host = '192.168.100.106'; 
                }
                const currentPort = window.location.port ? `:${window.location.port}` : '';
                const scanUrl = `http://${host}${currentPort}/mobile-auth.html?session=${token}`;
                
                const qrContainer = document.getElementById('qr-sync-container');
                if (qrContainer) {
                    qrContainer.innerHTML = `
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=130x130&data=${encodeURIComponent(scanUrl)}" class="w-28 h-28 mx-auto rounded-lg shadow-inner bg-white p-0.5">
                    `;
                }

                pollInterval = setInterval(async () => {
                    const pollRes = await fetch(`/api/mobile-sync/poll/${token}`);
                    const pollData = await pollRes.json();
                    if (pollData.status === 'completed' && pollData.student) {
                        clearInterval(pollInterval);
                        state.user = pollData.student;
                        Toast.show(`Phone Login Successful: ${pollData.student.name}!`, 'success');
                        router.go('menu', state);
                    }
                }, 2000);
            } catch (e) {
                console.error('QR sync setup failed', e);
            }
        }
        setupMobileQR();

        document.querySelectorAll('.keypad-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const val = btn.getAttribute('data-val');
                if (val === 'clear') enteredId = '';
                else if (val === 'go') {
                    try {
                        clearInterval(pollInterval);
                        const student = await DatabaseService.login(enteredId);
                        state.user = student;
                        Toast.show(`Welcome back, ${student.name}!`, 'success');
                        router.go('menu', state);
                    } catch (err) {
                        Toast.show(err.message, 'error');
                    }
                    return;
                } else {
                    if (enteredId.length < 7) enteredId += val;
                }
                display.textContent = enteredId || '-------';
            });
        });

        const guestBtn = document.getElementById('guest-browse-btn');
        if (guestBtn) {
            guestBtn.addEventListener('click', () => {
                clearInterval(pollInterval);
                state.user = null;
                Toast.show('Browsing as Guest.', 'info');
                router.go('menu', state);
            });
        }

        const rfidBtn = document.getElementById('rfid-tap-btn');
        if (rfidBtn) {
            rfidBtn.addEventListener('click', () => {
                const rfidModal = document.getElementById('rfid-pin-modal');
                if (!rfidModal) return;
                
                rfidModal.classList.remove('hidden');
                let pinInput = '';
                const pinDisp = document.getElementById('rfid-pin-display');
                if (pinDisp) pinDisp.textContent = '••••';

                document.getElementById('close-rfid-pin-btn').onclick = () => {
                    rfidModal.classList.add('hidden');
                };

                document.querySelectorAll('.rfid-key-btn').forEach(kb => {
                    kb.onclick = async () => {
                        const val = kb.getAttribute('data-val');
                        if (val === 'clear') pinInput = '';
                        else if (val === 'enter') {
                            try {
                                clearInterval(pollInterval);
                                const student = await DatabaseService.login('7230400', pinInput);
                                rfidModal.classList.add('hidden');
                                state.user = student;
                                Toast.show(`RFID Verified: ${student.name}`, 'success');
                                router.go('menu', state);
                            } catch (err) {
                                Toast.show('Incorrect PIN. Try 1234', 'error');
                                pinInput = '';
                            }
                        } else {
                            if (pinInput.length < 4) pinInput += val;
                        }
                        if (pinDisp) pinDisp.textContent = '•'.repeat(pinInput.length).padEnd(4, '•');
                    };
                });
            });
        }
    }
};