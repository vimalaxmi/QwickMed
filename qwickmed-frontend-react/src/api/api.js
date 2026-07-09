// src/api/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const callApi = async (endpoint, method = 'GET', data = null) => {
    console.log(`[API Call] Making API call: ${method} ${API_BASE_URL + endpoint}`, data ? JSON.stringify(data) : 'No Body');
    try {
        const headers = {
            'Content-Type': 'application/json',
        };

        // Retrieve token from local storage and add to headers if it exists
        const userToken = localStorage.getItem('userToken');
        if (userToken) {
            headers['Authorization'] = `Bearer ${userToken}`;
        }

        const response = await fetch(API_BASE_URL + endpoint, {
            method: method,
            headers: headers,
            body: data ? JSON.stringify(data) : null,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Unknown API error or non-JSON response' }));
            console.error(`[API Call] HTTP error! Status: ${response.status}, Error Data:`, errorData);
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        const jsonResponse = await response.json();
        console.log(`[API Call] Received successful response for ${endpoint}:`, jsonResponse);
        return jsonResponse;
    } catch (error) {
        console.error(`[API Call] Failed for ${endpoint}:`, error);
        throw error;
    }
};
