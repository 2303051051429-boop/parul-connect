import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export type NotifType = 'success' | 'info' | 'warning' | 'error';

export interface Notification {
    id: string;
    type: NotifType;
    title: string;
    message: string;
    time: Date;
    read: boolean;
}

export interface Toast {
    id: string;
    type: NotifType;
    title: string;
    message: string;
}

interface NotificationContextType {
    notifications: Notification[];
    toasts: Toast[];
    unreadCount: number;
    addNotification: (type: NotifType, title: string, message: string) => void;
    markAllRead: () => void;
    clearAll: () => void;
    dismissToast: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

const INITIAL_NOTIFICATIONS: Notification[] = [
    {
        id: 'n0',
        type: 'info',
        title: 'Welcome to ParulConnect!',
        message: 'Browse the live feed to find lost or found items on campus.',
        time: new Date(Date.now() - 1000 * 60 * 2),
        read: false,
    },
    {
        id: 'n1',
        type: 'success',
        title: 'Item Resolved',
        message: 'USB-C Laptop Charger has been successfully returned to its owner.',
        time: new Date(Date.now() - 1000 * 60 * 15),
        read: false,
    },
    {
        id: 'n2',
        type: 'warning',
        title: 'New Lost Item Reported',
        message: 'A Scientific Calculator was reported lost in Examination Hall.',
        time: new Date(Date.now() - 1000 * 60 * 45),
        read: true,
    },
    {
        id: 'n3',
        type: 'info',
        title: 'AI Match Found',
        message: 'Gemini AI found a 92% match for AirPods Pro (Gen 2) near Library.',
        time: new Date(Date.now() - 1000 * 60 * 90),
        read: true,
    },
];

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
    const [toasts, setToasts] = useState<Toast[]>([]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const addNotification = useCallback((type: NotifType, title: string, message: string) => {
        const id = `n${Date.now()}`;
        const newNotif: Notification = { id, type, title, message, time: new Date(), read: false };
        setNotifications((prev) => [newNotif, ...prev]);

        // Also fire a toast
        const toast: Toast = { id, type, title, message };
        setToasts((prev) => [...prev, toast]);
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const markAllRead = useCallback(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    // Auto-dismiss toasts after 4 seconds
    useEffect(() => {
        if (toasts.length === 0) return;
        const timers = toasts.map((t) =>
            setTimeout(() => dismissToast(t.id), 4000)
        );
        return () => timers.forEach(clearTimeout);
    }, [toasts, dismissToast]);

    return (
        <NotificationContext.Provider
            value={{ notifications, toasts, unreadCount, addNotification, markAllRead, clearAll, dismissToast }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
    return ctx;
}
