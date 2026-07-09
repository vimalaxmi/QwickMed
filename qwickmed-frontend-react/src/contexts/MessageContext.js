import React, { createContext, useState, useCallback, useContext } from 'react';
import MessageBox from '../components/MessageBox';

const MessageContext = createContext();

export const useMessage = () => useContext(MessageContext);

export const MessageProvider = ({ children }) => {
    const [messageState, setMessageState] = useState({ message: '', type: '', key: 0 });

    const showMessage = useCallback((message, type = 'info', duration = 3000) => {
        setMessageState({ message, type, key: Date.now() });
        if (duration > 0) {
            setTimeout(() => {
                setMessageState(prev => (prev.message === message && prev.type === type ? { message: '', type: '', key: 0 } : prev));
            }, duration);
        }
    }, []);

    const clearMessage = useCallback(() => {
        setMessageState({ message: '', type: '', key: 0 });
    }, []);

    return (
        <MessageContext.Provider value={{ showMessage, clearMessage }}>
            {children}
            <MessageBox message={messageState.message} type={messageState.type} onClose={clearMessage} key={messageState.key} />
        </MessageContext.Provider>
    );
};