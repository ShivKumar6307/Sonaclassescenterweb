// ====== FIREBASE CONFIGURATION ======
const firebaseConfig = {
  apiKey: "AIzaSyAgkKL5Ud318EZbB4lIHigLKzcLW_26SFQ",
  authDomain: "coachingreceipt.firebaseapp.com",
  databaseURL: "https://coachingreceipt-default-rtdb.firebaseio.com",
  projectId: "coachingreceipt",
  storageBucket: "coachingreceipt.firebasestorage.app",
  messagingSenderId: "757935073531",
  appId: "1:757935073531:web:d769dc56ebc920c47f285e"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const messaging = firebase.messaging();

console.log("Firebase connected ✅");

// ====== NOTIFICATION PERMISSION ======
function requestNotificationPermission() {
  messaging.requestPermission()
    .then(() => messaging.getToken())
    .then(token => {
      console.log("🔔 Notification Token:", token);
      localStorage.setItem("fcmToken", token);
      alert("Notification अनुमति मिल गई ✅");
    })
    .catch(err => {
      console.error("Permission error:", err);
      alert("❌ Notification अनुमति नहीं मिली!");
    });
}