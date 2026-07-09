# Script to import products from a JSON file (exported from MongoDB) into Firestore.
# Requires:
# 1. Python installed
# 2. Google Cloud SDK and Firebase Admin SDK for Python (pip install firebase-admin)
# 3. A Firebase Service Account Key JSON file (download from Firebase Project Settings -> Service accounts)

import firebase_admin
from firebase_admin import credentials
from firebase_admin import firestore
import json
import os

# --- Configuration ---
# IMPORTANT: Replace 'your-service-account-key.json' with the ACTUAL filename of your downloaded key.
# This file should be in the same directory as this script.
SERVICE_ACCOUNT_KEY_PATH = 'your-service-account-key.json' # <-- EDIT THIS LINE

# Name of the Firestore collection where products will be stored
FIRESTORE_COLLECTION_NAME = 'products'

# Path to the JSON file exported from MongoDB.
# Assuming 'products.json' is in the same directory as this script.
MONGO_EXPORT_JSON_PATH = 'products.json' # This should be the file you confirmed you have

# --- Initialize Firebase Admin SDK ---
try:
    if not os.path.exists(SERVICE_ACCOUNT_KEY_PATH):
        raise FileNotFoundError(f"Service account key file not found at: {SERVICE_ACCOUNT_KEY_PATH}")

    cred = credentials.Certificate(SERVICE_ACCOUNT_KEY_PATH)
    firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("Firebase Admin SDK initialized successfully.")
except Exception as e:
    print(f"Error initializing Firebase Admin SDK: {e}")
    print("Please ensure 'SERVICE_ACCOUNT_KEY_PATH' is correct and the file exists.")
    exit(1)

# --- Function to upload data ---
def upload_products_to_firestore():
    try:
        with open(MONGO_EXPORT_JSON_PATH, 'r', encoding='utf-8') as f:
            products_data = json.load(f)
        print(f"Loaded {len(products_data)} products from {MONGO_EXPORT_JSON_PATH}.")
    except FileNotFoundError:
        print(f"Error: JSON file not found at '{MONGO_EXPORT_JSON_PATH}'.")
        print("Please ensure you have exported your MongoDB data to this path.")
        return
    except json.JSONDecodeError:
        print(f"Error: Could not decode JSON from '{MONGO_EXPORT_JSON_PATH}'. Is it valid JSON?")
        return
    except Exception as e:
        print(f"An unexpected error occurred while reading the JSON file: {e}")
        return

    # Counter for successful imports
    imported_count = 0

    for i, product in enumerate(products_data):
        try:
            # --- IMPORTANT: Map your MongoDB fields to Firestore fields ---
            # Adjust these mappings to match your actual MongoDB export field names
            # with the field names expected by your React frontend and Cloud Function.
            #
            # Example: If your MongoDB export has 'name' and 'price' fields, and
            # your Firestore/frontend expects 'productName' and 'mrp', adjust these lines:
            # 'productName': product.get('name', 'Unknown Product'), # If MongoDB field is 'name'
            # 'mrp': product.get('price', None),                     # If MongoDB field is 'price'
            #
            # If your MongoDB export already uses 'productName' and 'mrp',
            # the current lines should be correct:
            firestore_doc_data = {
                'productName': product.get('productName') or product.get('name', 'Unknown Product'), # Prefer productName, fallback to name
                'mrp': product.get('mrp') or product.get('price', None), # Prefer mrp, fallback to price
                'description': product.get('description', 'No description provided.'),
                'imageUrl': product.get('imageUrl', 'https://placehold.co/400x300/e0f2f7/007bff?text=Product'),
                'stock': product.get('stock', 0),
                'unit': product.get('unit', 'N/A'),
                'pack': product.get('pack', 'N/A'),
                'company': product.get('company', 'N/A'),
                'category': product.get('category', 'General'),
                'therapyArea': product.get('therapyArea', 'General'),
                'createdAt': firestore.SERVER_TIMESTAMP # Set a server timestamp
            }

            # Handle cases where MRP might be 'N/A' or missing in MongoDB export
            if firestore_doc_data['mrp'] == 'N/A' or firestore_doc_data['mrp'] is None:
                firestore_doc_data['mrp'] = None # Explicitly set to None if not a valid number

            # Add the document to the collection, letting Firestore auto-generate the ID
            doc_ref = db.collection(FIRESTORE_COLLECTION_NAME).add(firestore_doc_data)
            print(f"Imported product {i+1}: '{firestore_doc_data['productName']}' with Firestore ID: {doc_ref[1].id}")
            imported_count += 1
        except Exception as e:
            print(f"Error importing product {i+1} ('{product.get('productName', product.get('name', 'Unknown'))}'): {e}")
            print(f"Problematic data: {product}")

    print(f"\n--- Data Import Complete ---")
    print(f"Successfully imported {imported_count} products to Firestore collection '{FIRESTORE_COLLECTION_NAME}'.")
    print("If you had existing products in Firestore, these new ones were added.")
    print("To avoid duplicates on subsequent runs, consider clearing the collection first (use with extreme caution!).")

# Run the upload function
if __name__ == "__main__":
    # Before running:
    # 1. Export your MongoDB collection to products.json (already done)
    # 2. Download your Firebase service account key and update SERVICE_ACCOUNT_KEY_PATH (Step 1 & 3)
    # 3. Ensure your 'products' collection in Firestore is empty if you want a fresh import (optional)
    upload_products_to_firestore()
