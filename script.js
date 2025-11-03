// ====== LOGIN ======
function login() {
  const pass = document.getElementById("adminPass").value;
  if (pass === "1234") {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("mainSection").style.display = "block";
  } else alert("गलत पासवर्ड!");
}

// ====== SAVE DATA ======
function saveData() {
  let name = sName.value, sclass = sClass.value, subject = sSubject.value,
      month = sMonth.value, mobile = sMobile.value,
      total = totalFee.value, paid = paidFee.value, due = dueDate.value;

  if (!name || !total || !paid) return alert("कृपया सभी जरूरी जानकारी भरें!");

  let data = JSON.parse(localStorage.getItem("students")) || [];
  let rec = { id: Date.now(), name, sclass, subject, month, mobile,
              total, paid, due, remaining: total - paid };
  data.push(rec);
  localStorage.setItem("students", JSON.stringify(data));
  uploadToFirebase(rec);
  alert("डेटा सेव हो गया ✅");
  clearForm();
}

function clearForm(){ 
  ["sName","sClass","sSubject","sMonth","sMobile","totalFee","paidFee","dueDate"]
    .forEach(id=>document.getElementById(id).value="");
}

// ====== VIEW RECORDS ======
function viewRecords(){
  mainSection.style.display="none"; 
  recordsSection.style.display="block";
  let data=JSON.parse(localStorage.getItem("students"))||[];
  let div=records; div.innerHTML="";
  data.forEach(r=>{
    div.innerHTML+=`
    <div>
      <strong>${r.name}</strong> (${r.sclass})<br>
      Subject: ${r.subject || "-"} | Month: ${r.month || "-"}<br>
      Total: ₹${r.total} | Paid: ₹${r.paid} | Remaining: ₹${r.remaining}<br>
      Due: ${r.due || "-"}<br>
      <button onclick="sendReminder('${r.name}', ${r.remaining}, '${r.due}')">🔔 Send Reminder</button>
    </div>`;
  });
}

function backToForm(){ 
  mainSection.style.display="block"; 
  recordsSection.style.display="none"; 
}

// ====== FIREBASE SAVE ======
function uploadToFirebase(r){ 
  if(!window.firebase)return;
  firebase.database().ref("students/"+r.id).set(r);
}

// ====== NOTIFICATION SYSTEM (FCM) ======
function sendReminder(name, amount, due) {
  const msg = `प्रिय ${name}, आपकी फीस ₹${amount} बाकी है। कृपया ${due} तक जमा करें।`;
  const token = localStorage.getItem("fcmToken");

  if (!token) {
    alert("⚠️ पहले Notification Allow करें!");
    return;
  }

  fetch("https://fcm.googleapis.com/fcm/send", {
    method: "POST",
    headers: {
      "Authorization": "key=YOUR_SERVER_KEY", // ← Firebase Server Key डालना होगा
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      to: token,
      notification: {
        title: "फीस रिमाइंडर 💰",
        body: msg,
        icon: "https://i.ibb.co/0V7dG7s/book-logo.png"
      }
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log("Notification sent ✅", data);
    alert("✅ Reminder Notification भेजा गया!");
  })
  .catch(err => {
    console.error("Error:", err);
    alert("❌ Notification नहीं भेजा जा सका।");
  });
}

// ====== LOGO & SIGNATURE UPLOAD ======
let uploadedLogo = "https://i.ibb.co/0V7dG7s/book-logo.png";
let uploadedSign = "";

function previewLogo() {
  const file = document.getElementById("logoInput").files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      uploadedLogo = e.target.result;
      document.getElementById("logoPreview").src = uploadedLogo;
    };
    reader.readAsDataURL(file);
  }
}

function previewSign() {
  const file = document.getElementById("signInput").files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      uploadedSign = e.target.result;
      const signImg = document.getElementById("signPreview");
      signImg.src = uploadedSign;
      signImg.style.display = "block";
    };
    reader.readAsDataURL(file);
  }
}

// ====== DOWNLOAD RECEIPT (Logo + Sign + Stamp + JPG) ======
function downloadReceipt() {
  let name = sName.value, sclass = sClass.value, subject = sSubject.value,
      month = sMonth.value, mobile = sMobile.value,
      total = totalFee.value, paid = paidFee.value, due = dueDate.value,
      remaining = total - paid;

  if (!name || !total || !paid) return alert("कृपया पहले जानकारी भरें!");

  let today = new Date().toLocaleDateString("hi-IN");
  let receiptNo = "SC" + Math.floor(Math.random() * 90000 + 10000);
  let paidStatus = remaining <= 0 ? "PAID" : "UNPAID";
  let stampColor = remaining <= 0 ? "#28a745" : "#dc3545";

  const html = `
  <div id="receiptBox" style="
    font-family:'Noto Sans Devanagari',sans-serif;
    background:#fff;
    border:2px solid #0a58ca;
    border-radius:12px;
    box-shadow:0 0 10px rgba(0,0,0,0.1);
    padding:25px;
    max-width:700px;
    margin:auto;
    color:#222;
  ">
    <div style="display:flex; align-items:center; justify-content:center; gap:10px;">
      <img src="${uploadedLogo}" style="width:70px;height:70px;border-radius:50%;object-fit:cover;">
      <div>
        <h2 style="margin:0;color:#004aad;">Sona Classes Center</h2>
        <p style="margin:2px 0;color:#555;">कोचिंग फीस रसीद / Coaching Fee Receipt</p>
        <p style="font-size:13px;color:#666;">दिनांक: ${today}</p>
      </div>
    </div>

    <hr style="border:none;border-top:2px solid #e0e0e0;margin:10px 0;">
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;font-size:15px;">
      <div style="flex:1;min-width:45%;">
        <p>रसीद नं.: <b>${receiptNo}</b></p>
        <p>छात्र का नाम: <b>${name}</b></p>
        <p>कक्षा: <b>${sclass}</b></p>
        <p>विषय: <b>${subject || "-"}</b></p>
      </div>
      <div style="flex:1;min-width:45%;">
        <p>माह: <b>${month || "..."}</b></p>
        <p>मोबाइल: <b>${mobile || "..."}</b></p>
        <p>अंतिम तिथि: <b>${due || "-"}</b></p>
        <p>स्थिति: <b style="color:${stampColor};">${paidStatus}</b></p>
      </div>
    </div>

    <hr style="border:none;border-top:1px solid #e0e0e0;margin:10px 0;">
    <div style="font-size:15px;line-height:1.8;">
      <p>कुल फीस: <b>₹${total}</b></p>
      <p>भरी गई फीस: <b>₹${paid}</b></p>
      <p>बाकी राशि: <b>₹${remaining}</b></p>
    </div>

    <div style="margin-top:20px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="border:2px solid ${stampColor}; border-radius:8px; display:inline-block; padding:5px 12px; font-weight:bold; color:${stampColor}; font-size:16px; transform:rotate(-5deg);">
          ${paidStatus}
        </div>
      </div>
      <div style="text-align:right;">
        ${
          uploadedSign
            ? `<img src="${uploadedSign}" style="width:120px;height:50px;object-fit:contain;"><br>`
            : `<div style="height:50px;"></div>`
        }
        <p style="font-size:14px;margin-top:4px;">Authorized Signature</p>
      </div>
    </div>

    <div style="text-align:center;margin-top:15px;">
      <p style="color:#0078ff;font-weight:600;">🙏 धन्यवाद — Sona Classes</p>
    </div>
  </div>`;

  let w = window.open("", "_blank");
  w.document.write(`
    <html>
      <head>
        <meta charset="UTF-8">
        <title>${name}-receipt</title>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
      </head>
      <body style="background:#f0f2f5;">
        ${html}
        <script>
          setTimeout(()=>{
            const box=document.getElementById('receiptBox');
            html2canvas(box,{scale:2}).then(canvas=>{
              const link=document.createElement('a');
              link.download='${name}-receipt.jpg';
              link.href=canvas.toDataURL('image/jpeg',1.0);
              link.click();
              alert('📸 रसीद JPG फॉर्मेट में सेव हो गई!');
            });
          },800);
        <\/script>
      </body>
    </html>
  `);
}