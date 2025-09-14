// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAof_BU5ptrfMuTK2PHWq9pNn_s1PzJBB8",
  authDomain: "watashino-anime.firebaseapp.com",
  projectId: "watashino-anime",
  storageBucket: "watashino-anime.firebasestorage.app",
  messagingSenderId: "644024789985",
  appId: "1:644024789985:web:0be8aa80f6cf08d8d480a0",
  measurementId: "G-QZXHCPGNBJ"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Export for use in other files
window.firebaseAuth = auth;
window.firebaseDb = db;

// Console log for debugging
console.log('Firebase initialized successfully');