// ========================================
// BookNest - Book Details
// ========================================

const API_URL = "http://localhost:3000";

// Get book ID from URL
const params = new URLSearchParams(window.location.search);
const bookId = params.get("id");

// Get HTML container
const detailsContainer = document.getElementById("bookDetailsContainer");


// ========================================
// Get Selected Book from Backend
// ========================================

async function getBookDetails() {

    try {

        if (!detailsContainer) {
            throw new Error("Book details container was not found.");
        }

        if (!bookId) {
            throw new Error("Book ID is missing from the URL.");
        }

        detailsContainer.textContent = "Loading book details...";

        const response = await fetch(
            `${API_URL}/api/books/${encodeURIComponent(bookId)}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to find this book.");
        }

        // Your backend returns the book directly, not result.book.
        const book = result;

        if (!book || !book._id) {
            throw new Error("Invalid book information received.");
        }

        displayBookDetails(book);

    } catch (error) {

        console.error("Book Details Error:", error);

        if (detailsContainer) {
            detailsContainer.textContent =
                "Unable to load book details: " + error.message;
        }

    }

}


// ========================================
// Display Book Details
// ========================================

function displayBookDetails(book) {

    detailsContainer.innerHTML = "";

    // Book image
    const image = document.createElement("img");

    image.src = book.image ||
        "https://placehold.co/250x350?text=No+Cover";

    image.alt = book.title || "Book cover";

    image.onerror = function () {
        this.onerror = null;
        this.src = "https://placehold.co/250x350?text=No+Cover";
    };

    // Book information container
    const info = document.createElement("div");
    info.className = "book-info";

    function createTextElement(tag, text) {
        const element = document.createElement(tag);
        element.textContent = text;
        return element;
    }

    info.appendChild(
        createTextElement("h1", book.title || "Untitled")
    );

    info.appendChild(
        createTextElement("p", "Author: " + (book.author || "Unknown"))
    );

    info.appendChild(
        createTextElement("p", "Book ID: " + (book.bookId || "N/A"))
    );

    info.appendChild(
        createTextElement("p", "ISBN: " + (book.isbn || "N/A"))
    );

    info.appendChild(
        createTextElement("p", "Category: " + (book.category || "Uncategorized"))
    );

    info.appendChild(
        createTextElement("p", "Publisher: " + (book.publisher || "Not specified"))
    );

    info.appendChild(
        createTextElement("p", "Total Quantity: " + (book.quantity ?? 0))
    );

    info.appendChild(
        createTextElement("p", "Available Copies: " + (book.available ?? 0))
    );

    info.appendChild(
        createTextElement(
            "p",
            book.description || "No description available."
        )
    );

    // Availability
    const status = createTextElement(
        "p",
        Number(book.available) > 0
            ? "Status: Available"
            : "Status: Currently Unavailable"
    );

    info.appendChild(status);

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "book-actions";

    const reserveButton = document.createElement("button");
    reserveButton.className = "reserve-btn";
    reserveButton.textContent = "Reserve Book";

    if (Number(book.available) <= 0) {

        reserveButton.disabled = true;
        reserveButton.textContent = "Not Available";

    } else {

        reserveButton.addEventListener("click", function () {
            reserveBook(book._id, reserveButton);
        });

    }

    const backButton = document.createElement("a");
    backButton.href = "books.html";
    backButton.className = "back-btn";
    backButton.textContent = "Back to Books";

    actions.appendChild(reserveButton);
    actions.appendChild(backButton);

    info.appendChild(actions);

    // Add image and information to page
    detailsContainer.appendChild(image);
    detailsContainer.appendChild(info);

}


// ========================================
// Reserve Book
// ========================================

async function reserveBook(selectedBookId, reserveButton) {

    const memberName = prompt("Enter your name:");

    if (!memberName || !memberName.trim()) {
        alert("Please enter your name.");
        return;
    }

    const memberEmail = prompt("Enter your email:");

    if (!memberEmail || !memberEmail.trim()) {
        alert("Please enter your email.");
        return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(memberEmail.trim())) {
        alert("Please enter a valid email address.");
        return;
    }

    try {

        reserveButton.disabled = true;
        reserveButton.textContent = "Reserving...";

        const response = await fetch(`${API_URL}/api/reservations`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                bookId: selectedBookId,
                memberName: memberName.trim(),
                memberEmail: memberEmail.trim()
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Reservation failed.");
        }

        alert("Book reserved successfully!");

        console.log("Reservation Details:", result.reservation);

    } catch (error) {

        console.error("Reservation Error:", error);

        alert(error.message || "Unable to connect to the backend.");

    } finally {

        reserveButton.disabled = false;
        reserveButton.textContent = "Reserve Book";

    }

}


// ========================================
// Load Book Details
// ========================================

getBookDetails();