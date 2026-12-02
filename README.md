# Notes to Flashcards

## 1. What this project does
Turns your study notes into flashcards. Paste notes, click **Generate Flashcards**, then flip, browse and shuffle the cards. Your deck is saved in your browser, so it is still there after a refresh.

## 2. What each file does
| File | Job |
|---|---|
| `index.html` | The page structure: notes box, buttons and the flashcard. |
| `style.css` | The look: dark theme, rounded cards, 3D flip and mobile layout. |
| `script.js` | The behavior: reading notes, flipping, navigation, shuffle and saving. |
| `README.md` | This guide. |

## 3. How the application works
1. You type or paste notes into the textarea.
2. **Generate Flashcards** reads the notes and builds a list of cards.
3. The first card appears. Click it to flip between question and answer.
4. **Previous** and **Next** move through the deck (the last card wraps to the first, and the other way round).
5. **Shuffle Deck** puts the cards in a random order.
6. **Clear Deck** deletes the deck and empties the notes box.

## 4. How to run the project
1. Extract the ZIP file.
2. Open the `Notes-To-Flashcards` folder.
3. Double-click `index.html`.
4. Start using the application.

Nothing needs to be installed, and no internet connection is needed.

## 5. How flashcards are generated
Write one card per line like this:

```
What is HTML? : HTML is a markup language.
What is CSS? : CSS is used for styling.
```

The function `parseNotes()` in `script.js` goes through the text line by line:
- Empty lines are skipped.
- The text before the **first colon** (`:`) becomes the question. The text after it becomes the answer. Because only the first colon counts, answers can contain colons, but questions cannot.
- If a line has no colon, or the question or answer is empty, no deck is made. An error message lists the line numbers to fix.

## 6. How localStorage is used
`localStorage` is a small storage area inside your browser.
- When you generate or shuffle, `saveDeck()` stores the cards (as JSON text) and the notes text.
- When the page opens, `loadDeck()` reads them back and shows the deck.
- **Clear Deck** removes both saved items, so the page starts empty next time.

The data stays on your computer. It is never sent anywhere.
