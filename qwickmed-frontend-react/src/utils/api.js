// src/utils/api.js

// Replace this with your actual deployed Firebase Cloud Function URL
// Ensure it ends with /api as your Express app is mounted at this path.
const API_BASE_URL = 'https://us-central1-pharma-retail-online.cloudfunctions.net/api';

/**
 * Generic API call utility.
 * @param {string} endpoint - The API endpoint (e.g., '/products', '/users/login').
 * @param {string} method - The HTTP method (e.g., 'GET', 'POST', 'PUT', 'DELETE').
 * @param {object|null} data - The request body data for POST/PUT.
 * @param {string|null} token - Optional: JWT token for authenticated requests.
 * @returns {Promise<object>} - The JSON response from the API.
 * @throws {Error} - Throws an error if the API call fails or returns an error.
 */
export async function callApi(endpoint, method = 'GET', data = null, token = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers,
        body: data ? JSON.stringify(data) : null,
    };

    // Remove body for GET/HEAD requests to prevent errors
    if (method === 'GET' || method === 'HEAD') {
        delete config.body;
    }

    try {
        const response = await fetch(url, config);

        // If the response is not ok, attempt to parse error message from body
        if (!response.ok) {
            let errorData = {};
            try {
                // Try to parse JSON error message
                errorData = await response.json();
            } catch (parseError) {
                // If it's not JSON, use the response status text
                errorData = { message: response.statusText || 'Something went wrong.' };
            }
            // Include status code in the error
            const error = new Error(errorData.message || 'API request failed');
            error.statusCode = response.status;
            error.apiMessage = errorData.message; // Store the specific message from API
            throw error;
        }

        // Handle cases where response might be empty (e.g., successful delete with 204 No Content)
        if (response.status === 204) {
            return { success: true, message: 'Operation successful.' };
        }

        // Return JSON data for successful responses
        return await response.json();

    } catch (error) {
        // Log the full error for debugging purposes
        console.error('API Call Error:', error.message);
        console.error('Endpoint:', endpoint);
        console.error('Method:', method);
        if (error.statusCode) console.error('Status Code:', error.statusCode);
        if (error.apiMessage) console.error('API Message:', error.apiMessage);
        // Re-throw the error for the calling component to handle
        throw error;
    }
}
