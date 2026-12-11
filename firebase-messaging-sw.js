importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyBQC9J0ZK8Ey1XebXWssBQPGLA79N9AQwk",authDomain:"sakib-store5.firebaseapp.com",projectId:"sakib-store5",storageBucket:"sakib-store5.firebasestorage.app",messagingSenderId:"231183241434",appId:"1:231183241434:web:5b6d5f8861b7c0f54a15e3"});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(p=>{if(p.notification)return;const d=p.data||{};self.registration.showNotification(d.title||'সাকিব স্টোর',{body:d.body||'',icon:'icon-192.jpg'})});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
