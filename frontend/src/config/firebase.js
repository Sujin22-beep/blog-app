
import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyDxjXWE9v8cRuUK5smaecqKDlMHf9egTv8",
  authDomain: "blog-project-9ab82.firebaseapp.com",
  projectId: "blog-project-9ab82",
  storageBucket: "blog-project-9ab82.firebasestorage.app",
  messagingSenderId: "511432408962",
  appId: "1:511432408962:web:56ac2f5a1cbb773474d99b",
  measurementId: "G-N11DWMKX5H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth =getAuth(app)

export default auth