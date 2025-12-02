# TinderBooks

TinderBooks is a swipe-style book discovery web application powered by the Google Books API.  
It allows users to discover new books through a familiar like/pass interaction model, based on their preferred genres.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture and Data Model](#architecture-and-data-model)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Run Locally](#run-locally)
- [Usage](#usage)
  - [Account and Session](#account-and-session)
  - [Genres and Preferences](#genres-and-preferences)
  - [Discovering Books](#discovering-books)
  - [Favorites and Matches](#favorites-and-matches)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

TinderBooks is a front-end-only web application that lets users discover books using a Tinder-like interface.  
The user interface is written in Portuguese, but the codebase and this README are structured so the project can be easily extended or localized.

The application uses the Google Books API to fetch book data based on the user's preferred genres. All user data is stored locally in the browser using `localStorage`, and no backend server is required.

---

## Features

- Local user authentication
  - Simple username/password registration and login.
  - Sessions are stored in `localStorage`. No external authentication provider is required.

- Preference-based recommendations
  - Users can select preferred genres (for example Romance, Fantasia, Thriller, Ficção).
  - The app fetches book suggestions from Google Books using those genres as the search query.

- Swipe-style discovery user interface
  - Central book card with cover image and title.
  - Button to toggle the synopsis for the current book.
  - Buttons to like or pass the current book, inspired by a Tinder-style interaction.

- Favorites
  - Liked books are stored as favorites.
  - Favorites are displayed in a responsive grid.
  - Each favorite entry links to its corresponding Google Books page.

- Matches between users
  - When a user likes a book that another local user has already liked, the app detects a match.
  - A match notification is shown and a dedicated Matches section lists users and the number of books they have in common.

- Offcanvas preferences
  - A Bootstrap offcanvas sidebar allows the user to update genres at any time.
  - Updating preferences refreshes the internal recommendation queue.

- Account management
  - Users can log out.
  - Users can delete their account, which removes all related data from `localStorage`.

- Modern, responsive layout
  - Built with Bootstrap 5, Font Awesome icons and a custom stylesheet.
  - Optimized for both desktop and mobile devices.

---

## Tech Stack

- HTML5
- CSS3 (custom styles and responsive layout)
- JavaScript (ES6+, vanilla)
- Bootstrap 5
- Font Awesome 6
- Google Fonts (Inter)

Browser features and external service:

- Google Books REST API
- `localStorage` for client-side persistence

The application is completely client-side and does not require any build step.

---

## Architecture and Data Model

All data is stored in the browser via `localStorage`. The application uses a single JSON-like database structure per browser instance.

### LocalStorage keys

- `tbUsersDB`

  This key contains an object indexed by username. Each entry has the following structure:

  ```json
  {
    "username": {
      "username": "john",
      "password": "secret",
      "prefs": ["romance", "thriller"],
      "favs": [
        {
          "title": "Book Title",
          "img": "https://...",
          "desc": "Short description...",
          "link": "https://books.google.com/..."
        }
      ],
      "booksQueue": [],
      "bookIndex": 0
    }
  }
  ```

- `tbUser`

  This key stores the current session object:

  ```json
  {
    "username": "john"
  }
  ```

### Main JavaScript responsibilities

The `script.js` file is responsible for:

- Reading and writing the local database (`readDB`, `writeDB`).
- Managing sessions (`getSession`, `setSession`, `clearSession`).
- User authentication (`loginUser`, `registerUser`, `logoutUser`, `deleteUser`).
- Fetching books from the Google Books API based on selected genres.
- Managing the current books queue and the active index.
- Wiring UI elements to actions:
  - Navigation between sections.
  - Handling log in and registration.
  - Handling preference selection.
  - Performing like and pass actions.
  - Rendering favorites and matches grids.

---

## Getting Started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari).
- Optionally, a simple HTTP server (for example):
  - VS Code Live Server extension, or
  - Python's built-in HTTP server.

### Run Locally

1. Clone this repository:

   ```bash
   git clone https://github.com/your-username/tinderbooks.git
   cd tinderbooks
   ```

2. Start the application:

   Option A: Open `index.html` directly in your browser.

   Option B: Serve the folder using a lightweight HTTP server:

   ```bash
   # Example with Python 3
   python -m http.server 8000
   ```

   Then open `http://localhost:8000` in your browser.

No additional build step is required. This is a static front-end application.

---

## Usage

### Account and Session

1. On the landing page, click the button to start.
2. Use the login form to enter an existing username and password.
3. If you do not have an account yet, open the registration modal and create one.
4. After a successful login, the current session is stored in `localStorage` until you log out or delete the account.

### Genres and Preferences

1. After the first login, you will be redirected to the questionnaire section.
2. Select one or more preferred genres.
3. Confirm your selection to:
   - Save your preferences,
   - Fetch an initial queue of books from Google Books,
   - Navigate to the main app section.

You can update your preferences at any time via the Preferences option in the navigation bar, which opens the genres in an offcanvas sidebar.

### Discovering Books

Once you are in the main app section:

- The current book appears in a card with the cover image and title.
- You can open or hide the synopsis for the current book.
- Use the buttons to like or pass the book.
- Liking a book adds it to your favorites and loads the next item in the queue.
- Passing a book simply skips to the next one.

When the queue is exhausted, a new batch of books is fetched from Google Books based on your preferences.

### Favorites and Matches

- Favorites:
  - Open the Favorites section from the navigation bar.
  - All liked books are listed in a responsive grid of cards.
  - Each card links to the corresponding Google Books page in a new tab.

- Matches:
  - When you like a book that another local user has previously liked, the app registers a match.
  - A visual notification is displayed.
  - The Matches section lists usernames and the number of books you have in common.

Note: All accounts and matches are stored locally in the browser. They are not shared across devices or browsers.

---

## Project Structure

```text
.
├── index.html   # Main HTML layout, navigation bar, sections, modals and offcanvas
├── script.js    # Core application logic, state management, API integration and event handlers
└── style.css    # Custom styles and layout adjustments
```

- `index.html` defines the overall structure of the application including the navigation bar, presentation section, login and registration forms, questionnaire, main app view, favorites, matches and preferences.
- `script.js` implements the logic for authentication, preference handling, book fetching, swipe interactions, favorites, matches and view navigation.
- `style.css` defines a modern, clean and responsive UI using custom styles on top of Bootstrap.

---

## Configuration

The application currently uses the public Google Books endpoint. For example:

```js
const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=40`;
```

If you require higher quotas or more control, you can:

1. Create an API key in Google Cloud.
2. Append `&key=YOUR_API_KEY` to the request URL.
3. Optionally move API calls to a backend service if you want to avoid exposing the key in client-side code.

For production environments, it is strongly recommended not to expose API keys directly in JavaScript running in the browser.

---

## Roadmap

Possible future enhancements include:

- Multi-language support (for example, Portuguese and English user interface).
- Real swipe gestures with drag and touch support, not only buttons.
- Additional filters such as author, publication year and language.
- Dark mode.
- Export and import of user data to a file.
- Optional backend to support multi-device accounts and real-time matches across users.

---

## Contributing

Contributions, issues and feature requests are welcome.

1. Fork this repository.
2. Create a new branch: `git checkout -b feature/my-feature`.
3. Commit your changes with a clear message.
4. Push the branch: `git push origin feature/my-feature`.
5. Open a Pull Request describing your changes.

---

## License

This project is currently intended for personal and educational use.  
If you plan to distribute it or open-source it publicly, you should:

1. Choose an appropriate license (for example, MIT or Apache-2.0).
2. Add a `LICENSE` file to the repository.
3. Update this section to reference the chosen license.
