import { useState, useCallback, useEffect } from 'react';
import { callApi } from '../utils/api';
import { useMessage } from '../contexts/MessageContext';

export const useAuth = (initialAuthMode = 'login', onAuthSuccessCallback) => {
    const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('token'));
    const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem('userId'));
    const [currentUserMobile, setCurrentUserMobile] = useState(() => localStorage.getItem('userMobile'));
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [authMode, setAuthMode] = useState(initialAuthMode);
    const [authError, setAuthError] = useState('');
    const { showMessage } = useMessage();

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            // Potentially validate token here with a /me endpoint
        } else {
            localStorage.removeItem('token');
        }
    }, [token]);

    useEffect(() => {
        currentUserId ? localStorage.setItem('userId', currentUserId) : localStorage.removeItem('userId');
        currentUserMobile ? localStorage.setItem('userMobile', currentUserMobile) : localStorage.removeItem('userMobile');
    }, [currentUserId, currentUserMobile]);

    const clearAuthError = useCallback(() => setAuthError(''), []);

    const handleLoginRegister = useCallback(async (formData, mode) => {
        clearAuthError();
        const { mobile, password, confirmPassword } = formData;

        if (mode === 'register' && password !== confirmPassword) {
            setAuthError('Passwords do not match.');
            showMessage('Passwords do not match.', 'error');
            return false;
        }

        const endpoint = mode === 'login' ? '/users/login' : '/users/register';
        try {
            const response = await callApi(endpoint, 'POST', { mobile, password });
            if (response.success) {
                if (mode === 'login') {
                    setIsAuthenticated(true);
                    setCurrentUserId(response.user.id);
                    setCurrentUserMobile(response.user.mobile);
                    setToken(response.token);
                    showMessage(`Login successful! Welcome, ${response.user.mobile || 'User'}!`, 'success');
                    if (onAuthSuccessCallback) onAuthSuccessCallback(response.user);
                } else {
                    showMessage('Registration successful! You can now login.', 'success');
                    setAuthMode('login');
                }
                return true;
            }
            setAuthError(response.message || 'Authentication failed.');
            showMessage(response.message || 'Authentication failed.', 'error');
            return false;
        } catch (error) {
            const errMsg = error.message || `An error occurred during ${mode}.`;
            setAuthError(errMsg);
            showMessage(errMsg, 'error');
            return false;
        }
    }, [clearAuthError, showMessage, onAuthSuccessCallback, setToken]);

    const logout = useCallback(() => {
        setIsAuthenticated(false);
        setCurrentUserId(null);
        setCurrentUserMobile(null);
        setToken(null);
        setAuthMode('login');
        showMessage('You have been logged out.', 'info');
    }, [showMessage]);

    return { isAuthenticated, currentUserId, currentUserMobile, token, authMode, setAuthMode, handleLoginRegister, authError, clearAuthError, logout };
};