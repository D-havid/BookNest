
// ========================================
// BookNest - Add Book
// ========================================

const API_URL = "http://localhost:3000";

const addBookForm = document.getElementById("addBookForm");
const submitButton = document.querySelector(".submit-btn");

// Create message element
const message = document.createElement("p");

message.style.marginTop = "15px";
message.style.textAlign = "center";

addBookForm.appendChild(message);

// ========================================
// Submit Book Form
// ========================================

addBookForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Get book details
    const book = {
        title: document.getElementById("bookTitle").value.trim(),
        author: document.getElementById("author").value.trim(),
        bookId: document.getElementById("bookId").value.trim(),
        isbn: document.getElementById("isbn").value.trim(),
        category: document.getElementById("category").value,
        publisher: document.getElementById("publisher").value.trim(),
        quantity: Number(document.getElementById("quantity").value),
        available: Number(document.getElementById("available").value),
        image: document.getElementById("image").value.trim(),
        description: document.getElementById("description").value.trim()
    };

    // Validate quantities
    if (
        book.quantity < 1 ||
        book.available < 0 ||
        book.available > book.quantity
    ) {
        message.style.color = "red";
        message.textContent = "Please enter valid book quantities.";
        return;
    }

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Adding Book...";

        message.style.color = "#5146d8";
        message.textContent = "Saving book...";

        // Send book details to backend
        const response = await fetch(`${API_URL}/api/books`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(book)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add book.");
        }

        // Success
        message.style.color = "green";
        message.textContent = "Book added successfully!";

        console.log("Saved Book:", result.book);

        addBookForm.reset();

        // Redirect to Admin Dashboard
        setTimeout(function() {
            window.location.href = "admin.html";
        }, 1500);

    } catch (error) {

        console.error("Add Book Error:", error);

        message.style.color = "red";
        message.textContent = error.message;

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Add Book";

    }

});
