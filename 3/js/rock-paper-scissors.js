// Replace with your real Stripe Publishable Key from dashboard.stripe.com
const stripe = Stripe("pk_test_YOUR_STRIPE_PUBLISHABLE_KEY");

const EMOJI_MAP = {
    rock: "🪨",
    paper: "📄",
    scissors: "✂️"
};

let playerScore = Number(localStorage.getItem("rps_playerScore")) || 0;
let computerScore = Number(localStorage.getItem("rps_computerScore")) || 0;
let currentStreak = Number(localStorage.getItem("rps_currentStreak")) || 0;
let bestStreak = Number(localStorage.getItem("rps_bestStreak")) || 0;
let coins = Number(localStorage.getItem("rps_coins")) || 0;
let lostStreak = Number(localStorage.getItem("rps_lostStreak")) || 0;
let restoreCost = lostStreak * 5;

window.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get("payment") === "success") {
        const purchasedCoins = Number(urlParams.get("coins")) || 0;
        coins += purchasedCoins;
        saveState();
        window.history.replaceState({}, document.title, window.location.pathname);
        updateUI(`✅ Added ${purchasedCoins} 🪙 to your vault!`, "win");
    } else {
        updateUI("Make your move to begin!");
    }
});

function playGame(playerOne) {
    const choices = ["rock", "paper", "scissors"];
    const computer = choices[Math.floor(Math.random() * choices.length)];
    let result;
    let outcome = "tie";

    lostStreak = 0;

    if (playerOne === computer) {
        result = "It's a tie!";
    } else if (
        (playerOne === "rock" && computer === "scissors") ||
        (playerOne === "paper" && computer === "rock") ||
        (playerOne === "scissors" && computer === "paper")
    ) {
        result = "You win! (+10 🪙)";
        outcome = "win";
        playerScore++;
        currentStreak++;
        coins += 10;
    } else {
        result = "Computer wins!";
        outcome = "lose";
        computerScore++;
        if (currentStreak > 0) {
            lostStreak = currentStreak;
            restoreCost = lostStreak * 5;
        }
        currentStreak = 0;
    }

    if (currentStreak > bestStreak) {
        bestStreak = currentStreak;
    }

    // Update Arena Icons with pop animation
    animateChoice("player-choice-icon", EMOJI_MAP[playerOne]);
    animateChoice("computer-choice-icon", EMOJI_MAP[computer]);

    saveState();
    updateUI(result, outcome);
}

function animateChoice(elementId, emoji) {
    const el = document.getElementById(elementId);
    el.textContent = emoji;
    el.classList.remove("pop");
    void el.offsetWidth; // Trigger reflow so animation restarts
    el.classList.add("pop");
}

function restoreStreak() {
    if (lostStreak > 0 && coins >= restoreCost) {
        coins -= restoreCost;
        currentStreak = lostStreak;
        lostStreak = 0;
        saveState();
        updateUI(`💖 Streak saved! Back at ${currentStreak} wins!`, "win");
    }
}

function toggleShop(show) {
    document.getElementById("shop-modal").style.display = show ? "flex" : "none";
}

async function buyCoinsWithRealMoney(packId, coinAmount) {
    try {
        const response = await fetch("http://localhost:3000/create-checkout-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ packId, coinAmount })
        });

        const session = await response.json();
        const result = await stripe.redirectToCheckout({ sessionId: session.id });
        if (result.error) {
            alert(result.error.message);
        }
    } catch (err) {
        alert("Payment server offline. Make sure your Node.js Stripe server is running!");
    }
}

function saveState() {
    localStorage.setItem("rps_playerScore", playerScore);
    localStorage.setItem("rps_computerScore", computerScore);
    localStorage.setItem("rps_currentStreak", currentStreak);
    localStorage.setItem("rps_bestStreak", bestStreak);
    localStorage.setItem("rps_coins", coins);
    localStorage.setItem("rps_lostStreak", lostStreak);
}

function updateUI(message, outcome = "") {
    document.getElementById("player-score").textContent = playerScore;
    document.getElementById("computer-score").textContent = computerScore;
    document.getElementById("current-streak").textContent = currentStreak;
    document.getElementById("best-streak").textContent = bestStreak;
    document.getElementById("coins").textContent = coins;
    document.getElementById("result-text").textContent = message;

    // Flash container border based on win/loss
    const container = document.getElementById("game-container");
    container.classList.remove("win-flash", "lose-flash");
    if (outcome === "win") container.classList.add("win-flash");
    if (outcome === "lose") container.classList.add("lose-flash");

    // Toggle Restore Streak button
    const restoreBtn = document.getElementById("restore-btn");
    if (lostStreak > 0) {
        restoreBtn.style.display = "block";
        document.getElementById("restore-cost").textContent = restoreCost;
        restoreBtn.disabled = coins < restoreCost;
    } else {
        restoreBtn.style.display = "none";
    }
}