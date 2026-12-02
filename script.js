// ---------- Settings and data ----------

// Names (keys) used to store data in the browser's localStorage
const STORAGE_KEY_CARDS = "flashcards-deck";
const STORAGE_KEY_NOTES = "flashcards-notes";

// The deck is a list of objects like { question: "...", answer: "..." }
let cards = [];
let currentIndex = 0; // position of the card being shown (0 = first card)

// ---------- Page elements ----------
const notesInput = document.getElementById("notes-input");
const errorMessage = document.getElementById("error-message");
const deckSection = document.getElementById("deck-section");
const progress = document.getElementById("progress");
const cardElement = document.getElementById("card");
const cardFront = document.getElementById("card-front");
const cardBack = document.getElementById("card-back");

// ---------- Turning notes into flashcards ----------

/*
  Reads the notes text line by line.
  Each line must look like "Question : Answer".
  Empty lines are skipped. Lines in the wrong format are collected
  in badLines (as line numbers) so we can tell the user about them.
*/
function parseNotes(text) {
  const newCards = [];
  const badLines = [];
  const lines = text.split(/\r?\n/);

  lines.forEach(function (line, index) {
    const trimmedLine = line.trim();
    if (trimmedLine === "") {
      return; // skip empty lines
    }

    // Split at the FIRST colon: before = question, after = answer
    const colonPosition = trimmedLine.indexOf(":");
    let question = "";
    let answer = "";
    if (colonPosition !== -1) {
      question = trimmedLine.slice(0, colonPosition).trim();
      answer = trimmedLine.slice(colonPosition + 1).trim();
    }

    if (question === "" || answer === "") {
      badLines.push(index + 1); // line numbers start at 1
    } else {
      newCards.push({ question: question, answer: answer });
    }
  });

  return { newCards: newCards, badLines: badLines };
}

// Runs when the user clicks "Generate Flashcards"
function generateFlashcards() {
  const result = parseNotes(notesInput.value);

  if (result.badLines.length > 0) {
    const lineWord = result.badLines.length === 1 ? "Line" : "Lines";
    showError(lineWord + " " + result.badLines.join(", ") +
      " could not be read. Write each card as: Question : Answer");
    return;
  }

  if (result.newCards.length === 0) {
    showError("There are no notes yet. Paste your notes using the format: Question : Answer");
    return;
  }

  hideError();
  cards = result.newCards;
  currentIndex = 0;
  saveDeck();
  showDeck();
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function hideError() {
  errorMessage.hidden = true;
}

// ---------- Showing the deck ----------

// Makes the deck section visible and shows the current card
function showDeck() {
  deckSection.hidden = false;
  showCard();
}

// Puts the current card's text on the page and updates the progress text
function showCard() {
  const card = cards[currentIndex];
  const wasFlipped = cardElement.classList.contains("flipped");

  cardElement.classList.remove("flipped"); // always start on the question side
  cardFront.textContent = card.question;
  progress.textContent = "Card " + (currentIndex + 1) + " of " + cards.length;

  if (wasFlipped) {
    // The card was showing its answer: wait for the flip-back animation
    // to finish before changing the answer text, so it doesn't flash.
    setTimeout(function () {
      cardBack.textContent = cards[currentIndex].answer;
    }, 300);
  } else {
    cardBack.textContent = card.answer;
  }
}

// Flips the card between question and answer
function flipCard() {
  cardElement.classList.toggle("flipped");
}

// ---------- Navigation ----------

// Go to the next card. After the last card, go back to the first.
function showNextCard() {
  currentIndex = (currentIndex + 1) % cards.length;
  showCard();
}

// Go to the previous card. Before the first card, go to the last.
function showPreviousCard() {
  currentIndex = (currentIndex - 1 + cards.length) % cards.length;
  showCard();
}

// Puts the cards in a random order (Fisher-Yates shuffle)
function shuffleDeck() {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = cards[i];
    cards[i] = cards[j];
    cards[j] = temp;
  }
  currentIndex = 0;
  saveDeck();
  showCard();
}

// ---------- localStorage ----------

// Saves the deck and the notes text in the browser
function saveDeck() {
  try {
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
    localStorage.setItem(STORAGE_KEY_NOTES, notesInput.value);
  } catch (error) {
    console.log("Could not save to localStorage:", error);
  }
}

// Runs when the page opens: restores a saved deck if there is one
function loadDeck() {
  try {
    const savedCards = JSON.parse(localStorage.getItem(STORAGE_KEY_CARDS));
    const savedNotes = localStorage.getItem(STORAGE_KEY_NOTES);

    if (Array.isArray(savedCards) && savedCards.length > 0) {
      cards = savedCards;
      notesInput.value = savedNotes || "";
      showDeck();
    }
  } catch (error) {
    console.log("Could not read saved deck:", error);
  }
}

// Removes the deck from the page and from localStorage, and empties the notes box
function clearDeck() {
  cards = [];
  currentIndex = 0;
  notesInput.value = "";
  hideError();
  deckSection.hidden = true;

  try {
    localStorage.removeItem(STORAGE_KEY_CARDS);
    localStorage.removeItem(STORAGE_KEY_NOTES);
  } catch (error) {
    console.log("Could not clear localStorage:", error);
  }
}

// ---------- Connect buttons to functions ----------
document.getElementById("generate-button").addEventListener("click", generateFlashcards);
document.getElementById("clear-button").addEventListener("click", clearDeck);
document.getElementById("next-button").addEventListener("click", showNextCard);
document.getElementById("prev-button").addEventListener("click", showPreviousCard);
document.getElementById("shuffle-button").addEventListener("click", shuffleDeck);
cardElement.addEventListener("click", flipCard);

// Let keyboard users flip the card with Enter or Space
cardElement.addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    flipCard();
  }
});

// Start: restore the saved deck (if any)
loadDeck();
