// // ✅ Connects to Delicious Mart Server (Port 3001)
// const API_URL = "http://localhost:3001/api/auth";

// // --- LOGIN LOGIC ---
// if (document.getElementById('loginForm')) {
//     document.getElementById('loginForm').addEventListener('submit', async (e) => {
//         e.preventDefault();

//         const email = document.getElementById('email').value;
//         const password = document.getElementById('password').value;

//         try {
//             const res = await fetch(`${API_URL}/login`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ email, password })
//             });

//             const data = await res.json();

//             if (res.ok) {
//                 alert("✅ Login Successful!");
//                 // Save user to LocalStorage
//                 localStorage.setItem('martUser', JSON.stringify(data));
//                 window.location.href = '../index.html'; // Go to Home
//             } else {
//                 alert("❌ " + data.error);
//             }
//         } catch (error) {
//             console.error(error);
//             alert("⚠️ Server Error");
//         }
//     });
// }

// // --- SIGNUP LOGIC ---
// if (document.getElementById('signupForm')) {
//     document.getElementById('signupForm').addEventListener('submit', async (e) => {
//         e.preventDefault();

//         const name = document.getElementById('name').value;
//         const email = document.getElementById('email').value;
//         const phone = document.getElementById('phone').value;
//         const password = document.getElementById('password').value;

//         try {
//             const res = await fetch(`${API_URL}/register`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ name, email, phone, password })
//             });

//             const data = await res.json();

//             if (res.ok) {
//                 alert("✅ Account Created! Please Login.");
//                 window.location.href = 'login.html';
//             } else {
//                 alert("❌ " + data.error);
//             }
//         } catch (error) {
//             console.error(error);
//             alert("⚠️ Server Error");
//         }
//     });
// }