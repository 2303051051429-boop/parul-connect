import { CheckCircle2, AlertCircle, Info, XCircle, X } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import type { NotifType } from '../context/NotificationContext';

const TOAST_STYLES: Record<NotifType, { bg: string; border: string; icon: typeof CheckCircle2; iconColor: string; titleColor: string }> = {
    success: { bg: 'bg-white', border: 'border-green-200', icon: CheckCircle2, iconColor: 'text-green-500', titleColor: 'text-green-700' },
    info: { bg: 'bg-white', border: 'border-blue-200', icon: Info, iconColor: 'text-blue-500', titleColor: 'text-blue-700' },
    warning: { bg: 'bg-white', border: 'border-yellow-200', icon: AlertCircle, iconColor: 'text-yellow-500', titleColor: 'text-yellow-700' },
    error: { bg: 'bg-white', border: 'border-red-200', icon: XCircle, iconColor: 'text-red-500', titleColor: 'text-red-700' },
};

export default function ToastContainer() {
    const { toasts, dismissToast } = useNotifications();

    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 items-end">
            {toasts.map((toast) => {
                const s = TOAST_STYLES[toast.type];
                const Icon = s.icon;
                return (
                    <div
                        key={toast.id}
                        className={`flex items-start gap-3 ${s.bg} border ${s.border} rounded-2xl shadow-xl px-4 py-3 w-80 animate-bounce-in`}
                        style={{ animation: 'slideInRight 0.3s ease-out' }}
                    >
                        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${s.iconColor}`} />
                        <div className="flex-1 min-w-0">
                            <p className={`text-sm font-bold ${s.titleColor}`}>{toast.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
                        </div>
                        <button
                            onClick={() => dismissToast(toast.id)}
                            className="flex-shrink-0 p-0.5 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <X className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                    </div>
                );
            })}

            <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(100%); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
        </div>
    );
}
