import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCHQeLkgrs-CaMvRsyoV2sJQBcjdhi1NWw',
  authDomain: 'applimobilecda.firebaseapp.com',
  projectId: 'applimobilecda',
  storageBucket: 'applimobilecda.firebasestorage.app',
  messagingSenderId: '337464442992',
  appId: '1:337464442992:web:9126f06daf97817c86b4b5',
};

const app = firebase.initializeApp(firebaseConfig);

export const auth = app.auth();
export const db = app.firestore();
