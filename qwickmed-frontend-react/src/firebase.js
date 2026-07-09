import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA1H_KznNFCu6-lKMTm6tyajrADK9ZKkmM",
  authDomain: "mediquick-kwf3t.firebaseapp.com",
  projectId: "mediquick-kwf3t",
  storageBucket: "mediquick-kwf3t.firebasestorage.app",
  messagingSenderId: "727482238285",
  appId: "1:727482238285:web:bc6156823126f8ee6b2304"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);
