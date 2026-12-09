
// ========================================
// BookNest - Book Catalogue
// ========================================

// Backend API URL
const API_URL = "http://localhost:3000";

// Get HTML elements
const bookContainer = document.getElementById("bookContainer");
const bookCount = document.getElementById("bookCount");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const categoryFilter = document.getElementById("categoryFilter");
const availabilityFilter = document.getElementById("availabilityFilter");
const sortFilter = document.getElementById("sortFilter");

// Store all books
let allBooks = [];


// ========================================
// Get Books from MongoDB
// ========================================

async function getBooks() {

    try {

        bookContainer.innerHTML = "<p>Loading books...</p>";

        const response = await fetch(`${API_URL}/api/books`);

        if (!response.ok) {
            throw new Error("Failed to load books from server.");
        }

        const result = await response.json();

        // Backend returns a bare array
        if (!Array.isArray(result)) {
            throw new Error("Invalid books data received.");
        }

        allBooks = result;

        // Display books
        filterBooks();

    } catch (error) {

        console.error("Book Loading Error:", error);

        bookContainer.innerHTML =
            "<p>Unable to load books. Please check your backend server.</p>";

        bookCount.textContent = "0 Books";

    }

}


// ========================================
// Display Books
// ========================================

function displayBooks(books) {

    bookContainer.innerHTML = "";

    bookCount.textContent = `Showing ${books.length} Books`;

    if (books.length === 0) {

        bookContainer.innerHTML = "<p>No books found.</p>";

        return;
    }

    books.forEach(function(book) {

        const card = document.createElement("div");
        card.className = "book-card";

        // Book Image
        const image = document.createElement("img");

        image.src = book.image || "https://placehold.co/200x280?text=No+Cover";
        image.alt = book.title || "Book cover";

        image.onerror = function() {
            this.onerror = null;
            this.src = "https://placehold.co/200x280?text=No+Cover";
        };

        // Book Details
        const details = document.createElement("div");
        details.className = "book-details";

        // Category
        const category = document.createElement("span");
        category.className = "book-category";
        category.textContent = book.category || "Uncategorized";

        // Title
        const title = document.createElement("h3");
        title.textContent = book.title || "Untitled";

        // Author
        const author = document.createElement("p");
        author.textContent = "Author: " + (book.author || "Unknown");

        // Book ID
        const bookId = document.createElement("p");
        bookId.textContent = "Book ID: " + (book.bookId || "N/A");

        // Bottom Section
        const bottom = document.createElement("div");
        bottom.className = "book-bottom";

        // Availability
        const status = document.createElement("span");

        if (Number(book.available) > 0) {
            status.className = "available";
            status.textContent = "Available";
        } else {
            status.className = "borrowed";
            status.textContent = "Not Available";
        }

        // View Details Button
        const button = document.createElement("a");

        button.href = "book-details.html?id=" +
            encodeURIComponent(book._id);

        button.className = "details-btn";
        button.textContent = "View Details";

        // Append Elements
        bottom.appendChild(status);
        bottom.appendChild(button);

        details.appendChild(category);
        details.appendChild(title);
        details.appendChild(author);
        details.appendChild(bookId);
        details.appendChild(bottom);

        card.appendChild(image);
        card.appendChild(details);

        bookContainer.appendChild(card);

    });

}


// ========================================
// Search and Filter Books
// ========================================

function filterBooks() {

    let filteredBooks = [...allBooks];

    const searchValue = searchInput.value.toLowerCase().trim();
    const categoryValue = categoryFilter.value;
    const availabilityValue = availabilityFilter.value;
    const sortValue = sortFilter.value;

    // Search by title, author or Book ID
    if (searchValue) {

        filteredBooks = filteredBooks.filter(function(book) {

            return (
                (book.title || "").toLowerCase().includes(searchValue) ||
                (book.author || "").toLowerCase().includes(searchValue) ||
                (book.bookId || "").toLowerCase().includes(searchValue)
            );

        });

    }

    // Category Filter
    if (categoryValue) {

        filteredBooks = filteredBooks.filter(function(book) {
            return book.category === categoryValue;
        });

    }

    // Availability Filter
    if (availabilityValue === "available") {

        filteredBooks = filteredBooks.filter(function(book) {
            return Number(book.available) > 0;
        });

    } else if (availabilityValue === "borrowed") {

        filteredBooks = filteredBooks.filter(function(book) {
            return Number(book.available) <= 0;
        });

    }

    // Sorting
    if (sortValue === "title") {

        filteredBooks.sort((a, b) =>
            (a.title || "").localeCompare(b.title || "")
        );

    } else if (sortValue === "author") {

        filteredBooks.sort((a, b) =>
            (a.author || "").localeCompare(b.author || "")
        );

    } else if (sortValue === "recent") {

        filteredBooks.sort((a, b) =>
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );

    }

    displayBooks(filteredBooks);

}


// ========================================
// Event Listeners
// ========================================

searchBtn.addEventListener("click", filterBooks);

searchInput.addEventListener("input", filterBooks);

categoryFilter.addEventListener("change", filterBooks);

availabilityFilter.addEventListener("change", filterBooks);

sortFilter.addEventListener("change", filterBooks);


// ========================================
// Load Books When Page Opens
// ========================================

document.addEventListener("DOMContentLoaded", getBooks);
