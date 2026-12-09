
// ========================================
// BookNest - My Reservations
// ========================================

// Backend API URL
const API_URL = "http://localhost:3000";

// Get HTML elements
const reservationContainer = document.getElementById("reservationContainer");
const reservationCount = document.getElementById("reservationCount");
const memberEmailDisplay = document.getElementById("memberEmail");

// Ask member for email
const memberEmail = prompt("Enter your registered email address:");


// ========================================
// Format Reservation Date
// ========================================

function formatDate(dateValue) {

    const date = new Date(dateValue);

    if (isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleDateString();

}


// ========================================
// Display Reservations
// ========================================

async function getReservations() {

    // Check email
    if (!memberEmail || memberEmail.trim() === "") {

        memberEmailDisplay.textContent = "Email address not provided.";

        reservationCount.textContent = "No reservations loaded";

        reservationContainer.innerHTML = `
            <div class="empty-message">
                <h3>Email is required</h3>
                <p>Please refresh the page and enter your email address.</p>
            </div>
        `;

        return;

    }


    try {

        // Display member email
        memberEmailDisplay.textContent =
            "Member Email: " + memberEmail.trim();


        // Fetch reservations from backend
        const response = await fetch(
            `${API_URL}/api/reservations/${encodeURIComponent(memberEmail.trim())}`
        );

        const data = await response.json();


        // Check API response
        if (!response.ok) {

            throw new Error(data.message || "Unable to fetch reservations");

        }


        // Backend returns a bare array
        const reservations = Array.isArray(data) ? data : [];


        // Display total count
        reservationCount.textContent =
            `Total Reservations: ${reservations.length}`;


        // Check empty reservations
        if (reservations.length === 0) {

            reservationContainer.innerHTML = `
                <div class="empty-message">
                    <h3>No Reservations Found</h3>
                    <p>You have not reserved any books yet.</p>
                    <a href="books.html" class="back-btn">
                        Browse Books
                    </a>
                </div>
            `;

            return;

        }


        // Clear loading message
        reservationContainer.innerHTML = "";


        // Display each reservation
        reservations.forEach(function(reservation) {

            const book = reservation.book;


            // Create reservation card
            const card = document.createElement("div");

            card.className = "reservation-card";


            // ========================================
            // Book Image
            // ========================================

            const image = document.createElement("img");

            image.src = book && book.image
                ? book.image
                : "https://placehold.co/200x280?text=No+Cover";

            image.alt = book?.title || "Book cover";

            image.onerror = function() {

                this.onerror = null;

                this.src = "https://placehold.co/200x280?text=No+Cover";

            };


            // ========================================
            // Reservation Details
            // ========================================

            const details = document.createElement("div");

            details.className = "reservation-details";


            // Book Title
            const title = document.createElement("h3");

            title.textContent = book?.title || "Book information unavailable";


            // Author
            const author = document.createElement("p");

            author.textContent =
                "Author: " + (book?.author || "N/A");


            // Book ID
            const bookId = document.createElement("p");

            bookId.textContent =
                "Book ID: " + (book?.bookId || "N/A");


            // Category
            const category = document.createElement("p");

            category.textContent =
                "Category: " + (book?.category || "N/A");


            // Reservation Date
            const date = document.createElement("p");

            date.textContent =
                "Reserved On: " + formatDate(reservation.createdAt);


            // ========================================
            // Reservation Status
            // ========================================

            const status = document.createElement("span");

            const statusText = reservation.status || "Pending";

            status.className =
                "status " + String(statusText).toLowerCase();

            status.textContent = "Status: " + statusText;


            // ========================================
            // Add Details to Card
            // ========================================

            details.appendChild(title);

            details.appendChild(author);

            details.appendChild(bookId);

            details.appendChild(category);

            details.appendChild(date);

            details.appendChild(status);


            // Add image and details
            card.appendChild(image);

            card.appendChild(details);


            // Add card to page
            reservationContainer.appendChild(card);

        });

    }


    catch (error) {

        console.error("Reservation Error:", error);

        reservationCount.textContent = "Unable to load reservations";

        // Display error safely
        const errorBox = document.createElement("div");

        errorBox.className = "empty-message";

        const heading = document.createElement("h3");

        heading.textContent = "Something Went Wrong";

        const message = document.createElement("p");

        message.textContent = error.message;

        const suggestion = document.createElement("p");

        suggestion.textContent =
            "Please check your backend server and try again.";

        errorBox.appendChild(heading);

        errorBox.appendChild(message);

        errorBox.appendChild(suggestion);

        reservationContainer.innerHTML = "";

        reservationContainer.appendChild(errorBox);

    }

}


// ========================================
// Run Function
// ========================================

getReservations();
