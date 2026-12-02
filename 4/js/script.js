document.addEventListener("DOMContentLoaded", () => {
  let currentInput = "";
  let balance = 0.00;
  let selectedPlanAmount = 1.00;
  const COST_PER_CALC = 0.50;
  const transactions = [];

  const calculatorEl = document.querySelector(".calculator");
  const eqDisplay = document.getElementById("equationDisplay");
  const balDisplay = document.getElementById("balanceDisplay");
  const statusText = document.getElementById("statusText");
  const modal = document.getElementById("paywallModal");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const payBtnText = document.getElementById("payBtnText");
  const confirmPayBtn = document.getElementById("confirmPayBtn");
  const receiptDrawer = document.getElementById("receiptDrawer");
  const receiptList = document.getElementById("receiptList");
  const txCount = document.getElementById("txCount");

  let audioCtx = null;

  function playTone(freq, type = "sine", duration = 0.06, vol = 0.05) {
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (err) {}
  }

  function updateUI() {
    eqDisplay.textContent = currentInput || "0";
    balDisplay.textContent = `$${balance.toFixed(2)}`;
    balDisplay.classList.toggle("low", balance < COST_PER_CALC);
  }

  function logTransaction(label, amount, isCredit = false) {
    transactions.unshift({ label, amount, isCredit });
    txCount.textContent = `${transactions.length} item${transactions.length === 1 ? "" : "s"}`;

    receiptList.innerHTML = transactions
      .map(tx => `
        <li>
          <span>${tx.label}</span>
          <span class="${tx.isCredit ? "tx-credit" : "tx-charge"}">
            ${tx.isCredit ? "+" : "-"}$${tx.amount.toFixed(2)}
          </span>
        </li>
      `)
      .join("");
  }

  function triggerShake() {
    calculatorEl.classList.remove("shake");
    void calculatorEl.offsetWidth;
    calculatorEl.classList.add("shake");
  }

  function append(char) {
    playTone(420, "triangle", 0.04, 0.03);
    if (currentInput === "Error") currentInput = "";
    currentInput += char;
    updateUI();
  }

  function clearDisplay() {
    playTone(300, "sine", 0.06, 0.04);
    currentInput = "";
    statusText.textContent = "Input free • Execution $0.50";
    updateUI();
  }

  function backspace() {
    playTone(340, "sine", 0.05, 0.03);
    currentInput = currentInput.slice(0, -1);
    updateUI();
  }

  function calculate() {
    if (!currentInput) return;

    if (balance < COST_PER_CALC) {
      playTone(180, "sawtooth", 0.18, 0.06);
      triggerShake();
      modalSubtitle.textContent = `Simulated checkout — add play credits to unlock "${currentInput}".`;
      openPaywall();
      return;
    }

    try {
      const sanitized = currentInput.replace(/[^0-9+\-*/.%()]/g, "");
      const result = Function(`"use strict"; return (${sanitized})`)();

      if (!isFinite(result)) {
        throw new Error("Math Error");
      }

      const formattedResult = String(Number(result.toFixed(8)));

      balance -= COST_PER_CALC;
      logTransaction(`Eval: ${currentInput}`, COST_PER_CALC, false);

      playTone(587.33, "sine", 0.1, 0.06);
      setTimeout(() => playTone(880, "sine", 0.18, 0.06), 70);

      currentInput = formattedResult;
      statusText.textContent = `Billed $0.50 • Balance: $${balance.toFixed(2)}`;
      updateUI();
    } catch (e) {
      playTone(200, "sawtooth", 0.15, 0.05);
      currentInput = "Error";
      statusText.textContent = "Syntax error (No charge applied)";
      updateUI();
    }
  }

  function openPaywall() {
    modal.classList.add("active");
  }

  function closePaywall() {
    modal.classList.remove("active");
  }

  document.getElementById("topupBtn").addEventListener("click", () => {
    modalSubtitle.textContent = "Simulated checkout — no real money is used. Pick a credit pack below:";
    openPaywall();
  });

  document.getElementById("closeModalBtn").addEventListener("click", closePaywall);
  document.getElementById("closeModalX").addEventListener("click", closePaywall);

  document.getElementById("historyToggle").addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("active");
    receiptDrawer.classList.toggle("open");
  });

  document.querySelectorAll(".key").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.value;
      const action = btn.dataset.action;

      if (value) append(value);
      if (action === "clear") clearDisplay();
      if (action === "backspace") backspace();
      if (action === "calculate") calculate();
    });
  });

  document.querySelectorAll(".plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".plan-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      selectedPlanAmount = parseFloat(btn.dataset.amount);
      payBtnText.textContent = `Simulate Payment ($${selectedPlanAmount.toFixed(2)})`;
    });
  });

  confirmPayBtn.addEventListener("click", () => {
    confirmPayBtn.disabled = true;
    payBtnText.textContent = "Approving test payment...";

    setTimeout(() => {
      const cardInput = document.getElementById("fakeCardNumber").value.trim();
      const lastFour = cardInput.slice(-4) || "4242";

      balance += selectedPlanAmount;
      logTransaction(`Test Top-Up (••${lastFour})`, selectedPlanAmount, true);

      playTone(523.25, "sine", 0.1, 0.06);
      setTimeout(() => playTone(659.25, "sine", 0.1, 0.06), 80);
      setTimeout(() => playTone(783.99, "sine", 0.2, 0.06), 160);

      statusText.textContent = `Test payment approved (+$${selectedPlanAmount.toFixed(2)})`;
      updateUI();

      confirmPayBtn.disabled = false;
      payBtnText.textContent = `Simulate Payment ($${selectedPlanAmount.toFixed(2)})`;
      closePaywall();
    }, 400);
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;

    if (modal.classList.contains("active")) {
      if (e.key === "Escape") closePaywall();
      return;
    }
    if (/^[0-9+\-*/.%()]$/.test(e.key)) append(e.key);
    if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      calculate();
    }
    if (e.key === "Backspace") backspace();
    if (e.key === "Escape") clearDisplay();
  });

  updateUI();
});