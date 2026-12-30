import {useState, useContext, createContext} from "react";
import Toast from "../components/ToastMsg";

const ToastContext = createContext(null);

export const ToastProvider = ({children}) => {
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (message) => {
        setToastMessage(message);
        setTimeout(() => {
            setToastMessage(null);
        }, 3000);
    };

    return (
        <ToastContext.Provider value={{showToast}}>
            {children}
            {toastMessage && <Toast message={toastMessage} />}
        </ToastContext.Provider>
    );
}

export const useToast = () => useContext(ToastContext);