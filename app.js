// =============================================
// TEACHABLE MACHINE — app.js
// =============================================

const URL = "https://teachablemachine.withgoogle.com/models/78m4Mm1Ap/";

let model, webcam, labelContainer, maxPredictions;
let isRunning = false;

// ── Init: load model & start webcam ──────────
async function init() {
  const btn = document.getElementById("start-btn");
  btn.disabled = true;
  btn.innerHTML = `<span class="btn-dot"></span> MEMUAT MODEL...`;

  try {
    const modelURL    = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model          = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    // Setup webcam (larger size, will be scaled by CSS)
    const flip = true;
    webcam = new tmImage.Webcam(400, 400, flip);
    await webcam.setup();
    await webcam.play();

    // Hide placeholder, show canvas
    const placeholder = document.getElementById("cam-placeholder");
    if (placeholder) placeholder.remove();

    const webcamContainer = document.getElementById("webcam-container");
    webcamContainer.appendChild(webcam.canvas);

    // Build label rows
    labelContainer = document.getElementById("label-container");
    labelContainer.innerHTML = "";
    document.getElementById("no-result").style.display = "none";

    for (let i = 0; i < maxPredictions; i++) {
      const row = document.createElement("div");
      row.classList.add("label-row");
      row.innerHTML = `
        <div class="label-top">
          <span class="label-name" id="name-${i}">—</span>
          <span class="label-pct" id="pct-${i}">0%</span>
        </div>
        <div class="label-bar-bg">
          <div class="label-bar-fill" id="bar-${i}" style="width:0%"></div>
        </div>
      `;
      labelContainer.appendChild(row);
    }

    // Activate scan line
    document.getElementById("scan-line").classList.add("active");

    // Update button
    btn.innerHTML = `<span class="btn-dot"></span> BERJALAN...`;
    btn.style.borderColor = "var(--accent2)";
    btn.style.color       = "var(--accent2)";

    isRunning = true;
    window.requestAnimationFrame(loop);

  } catch (err) {
    console.error(err);
    btn.disabled = false;
    btn.innerHTML = `<span class="btn-dot"></span> COBA LAGI`;
  }
}

// ── Loop: update webcam frame ─────────────────
async function loop() {
  if (!isRunning) return;
  webcam.update();
  await predict();
  window.requestAnimationFrame(loop);
}

// ── Predict: run model & update UI ───────────
async function predict() {
  const prediction = await model.predict(webcam.canvas);

  // Find top prediction
  let topIdx = 0;
  let topProb = 0;
  for (let i = 0; i < maxPredictions; i++) {
    if (prediction[i].probability > topProb) {
      topProb = prediction[i].probability;
      topIdx  = i;
    }
  }

  // Update each label row
  for (let i = 0; i < maxPredictions; i++) {
    const prob    = prediction[i].probability;
    const pct     = Math.round(prob * 100);
    const name    = prediction[i].className;
    const isTop   = (i === topIdx);

    document.getElementById(`name-${i}`).textContent = name;
    document.getElementById(`pct-${i}`).textContent  = pct + "%";

    const bar = document.getElementById(`bar-${i}`);
    bar.style.width = pct + "%";
    bar.classList.toggle("top", isTop);
  }

  // Update top prediction card
  document.getElementById("top-result").querySelector(".top-name").textContent =
    prediction[topIdx].className;

  const topPctDisplay = Math.round(topProb * 100);
  document.getElementById("top-result").querySelector(".top-pct").textContent =
    topPctDisplay + "%";

  document.getElementById("confidence-bar").style.width = topPctDisplay + "%";
}
