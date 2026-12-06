// src/ui/toast.js
export const Toast = {
    show(message, type = 'info', duration = 3000) {
        let container = document.getElementById('kiosk-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'kiosk-toast-container';
            container.className = 'fixed top-5 left-1/2 transform -translate-x-1/2 z-[100] flex flex-col items-center space-y-2 pointer-events-none w-full max-w-sm px-4';
            document.body.appendChild(container);
        }

        const styles = {
            success: 'bg-emerald-600 text-white border-emerald-400',
            error: 'bg-rose-600 text-white border-rose-400',
            warning: 'bg-amber-500 text-navy-950 border-amber-300',
            info: 'bg-navy-900 text-white border-mint-500/50'
        };

        const icons = {
            success: 'fa-circle-check',
            error: 'fa-circle-exclamation',
            warning: 'fa-triangle-exclamation',
            info: 'fa-circle-info'
        };

        const toast = document.createElement('div');
        toast.className = `w-full px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold flex items-center space-x-3 transition-all duration-300 transform -translate-y-3 opacity-0 pointer-events-auto ${styles[type] || styles.info}`;
        toast.innerHTML = `
            <i class="fa-solid ${icons[type] || icons.info} text-base shrink-0"></i>
            <span class="flex-1 leading-snug">${message}</span>
        `;

        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.remove('-translate-y-3', 'opacity-0');
        });

        setTimeout(() => {
            toast.classList.add('-translate-y-3', 'opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
};