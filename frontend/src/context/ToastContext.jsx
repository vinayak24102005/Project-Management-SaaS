import {useState, useContext, createContext} from "react";
import Toast from "../components/ToastMsg";

const ToastContext = createContext(null);

export const ToastProvider = ({children}) => {
    const [toast, setToast] = useState(null);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    return (
        <ToastContext.Provider value={{showToast}}>
            {children}
            {toast && <Toast {...toast} />}
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);