let playerScore = 0;
let computerScore = 0;
let currentStreak = 0;
let bestStreak = 0;

function playGame(playerOne) {
    const choices = ["rock", "paper", "scissors"];
    const computer = choices[Math.floor(Math.random() * choices.length)];
    let result;

    if (playerOne === computer) {
        result = "Tie game!";
    } else if (playerOne === "rock") {
        if (computer === "paper") {
            result = "Computer wins!";
            computerScore++;
            currentStreak = 0;
        } else {
            result = "You win!";
            playerScore++;
            currentStreak++;
        }
    } else if (playerOne === "paper") {
        if (computer === "scissors") {
            result = "Computer wins!";
            computerScore++;
            currentStreak = 0;
        } else {
            result = "You win!";
            playerScore++;
            currentStreak++;
        }
    } else {
        if (computer === "rock") {
            result = "Computer wins!";
            computerScore++;
            currentStreak = 0;
        } else {
            result = "You win!";
            playerScore++;
            currentStreak++;
        }
    }

    // Update best streak if current streak beats it
    if (currentStreak > bestStreak) {
        bestStreak = currentStreak;
    }

    // Update the HTML elements on the page
    document.getElementById("player-score").textContent = playerScore;
    document.getElementById("computer-score").textContent = computerScore;
    document.getElementById("current-streak").textContent = currentStreak;
    document.getElementById("best-streak").textContent = bestStreak;
    document.getElementById("result-text").textContent = 
        `You chose ${playerOne}, computer chose ${computer}. ${result}`;
}
