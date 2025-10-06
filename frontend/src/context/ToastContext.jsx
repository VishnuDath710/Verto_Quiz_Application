import { createContext, useState, useContext } from 'react';

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

// A simple toast component to be created later
const ToastContainer = ({ toasts }) => {
    if (toasts.length === 0) return null;

    const typeClasses = {
        info: 'bg-blue-500',
        success: 'bg-green-500',
        error: 'bg-red-500',
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
            {toasts.map(t => (
                <div key={t.id} className={`px-6 py-3 rounded-lg text-white shadow-lg ${typeClasses[t.type]}`}>
                    {t.message}
                </div>
            ))}
        </div>
    );
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = (message, type = 'info') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
        }, 4000);
    };

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <ToastContainer toasts={toasts} />
        </ToastContext.Provider>
    );
};