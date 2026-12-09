
// ========================================
// BookNest - Admin Dashboard
// ========================================

// Backend API URL
const API_URL = "http://localhost:3000";

// Get HTML elements
const bookTableBody = document.getElementById("bookTableBody");
const totalBooks = document.getElementById("totalBooks");


// ========================================
// Fetch Books from MongoDB
// ========================================

async function fetchBooks() {

    try {

        // Check HTML elements
        if (!bookTableBody || !totalBooks) {
            throw new Error("Admin dashboard HTML elements are missing.");
        }

        // Loading message
        bookTableBody.innerHTML = `
            <tr>
                <td colspan="6">Loading books...</td>
            </tr>
        `;

        // Fetch books from backend
        const response = await fetch(`${API_URL}/api/books`);

        if (!response.ok) {
            throw new Error("Failed to fetch books from server.");
        }

        const books = await response.json();

        // Check response format
        if (!Array.isArray(books)) {
            throw new Error("Invalid books data received.");
        }

        // Update total books count
        totalBooks.textContent = books.length;

        // Display books
        displayBooks(books);

    } catch (error) {

        console.error("Admin Dashboard Error:", error);

        if (bookTableBody) {
            bookTableBody.innerHTML = `
                <tr>
                    <td colspan="6">
                        Unable to load books. Please check your backend server.
                    </td>
                </tr>
            `;
        }

        if (totalBooks) {
            totalBooks.textContent = "0";
        }

    }

}


// ========================================
// Display Books in Admin Table
// ========================================

function displayBooks(books) {

    bookTableBody.innerHTML = "";

    if (books.length === 0) {

        bookTableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    No books found. Please add a book.
                </td>
            </tr>
        `;

        return;
    }

    books.forEach(function(book) {

        // Create table row
        const row = document.createElement("tr");

        // Book details
        const values = [
            book.bookId || "N/A",
            book.title || "Untitled",
            book.author || "Unknown",
            book.category || "Uncategorized",
            book.quantity ?? 0
        ];

        // Add book details to row
        values.forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        // Actions column
        const actionCell = document.createElement("td");

        actionCell.textContent = "View only";

        row.appendChild(actionCell);

        // Add row to table
        bookTableBody.appendChild(row);

    });

}


// ========================================
// Load Books When Page Opens
// ========================================

document.addEventListener("DOMContentLoaded", function() {

    fetchBooks();

});
