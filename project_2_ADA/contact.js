document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = {
    full_name: e.target.full_name.value,
    email: e.target.email.value,
    phone: e.target.phone.value,
    subject: e.target.subject.value,
    message: e.target.message.value,
  };

  try {
    const res = await fetch("http://localhost:5000/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    const responseEl = document.getElementById("response");

    if (data.success) {
      responseEl.textContent = "✅ Message sent successfully!";
      responseEl.style.color = "green";
      e.target.reset();
    } else {
      responseEl.textContent = "❌ Error: " + data.error;
      responseEl.style.color = "red";
    }
  } catch (err) {
    document.getElementById("response").textContent = "⚠️ Server error!";
  }
});



// Get Directions Button
document.getElementById("getDirectionsBtn").addEventListener("click", () => {
  const schoolAddress = "Acadmia De Averroes,E1 Block,valencia Town Lahore, Pakistan"; // change to your address
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(schoolAddress)}&output=embed`;

  document.getElementById("mapFrame").src = mapUrl;
  document.getElementById("map").style.display = "block";
});






