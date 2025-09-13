// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: 'studio-8185386056-89656',
  appId: '1:803624036500:web:1e46fc351c1958b9e0ac81',
  storageBucket: 'studio-8185386056-89656.firebasestorage.app',
  apiKey: 'AIzaSyA-JWVywEgHro-WfpNaNqVPyGBMqlM0E1g',
  authDomain: 'studio-8185386056-89656.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '803624036500',
  databaseURL: 'https://studio-8185386056-89656-default-rtdb.firebaseio.com/',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
