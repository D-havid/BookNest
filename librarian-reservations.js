
// ========================================
// BookNest - Librarian Reservations
// ========================================

// Backend API URL
const API_URL = "http://localhost:3000";

// Store all reservations
let allReservations = [];


// ========================================
// Get HTML Elements
// ========================================

const tableBody = document.getElementById("reservationTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const refreshBtn = document.getElementById("refreshBtn");


// ========================================
// HTML Escape Function
// ========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// ========================================
// Fetch Reservations
// ========================================

async function fetchReservations() {

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="message-cell">
                Loading reservations...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(`${API_URL}/api/reservations`);

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.message || "Unable to fetch reservations");

        }

        // Backend returns a bare array
        allReservations = Array.isArray(data) ? data : [];

        // Update summary cards
        updateSummary();

        // Display reservations
        displayReservations();

    }

    catch (error) {

        console.error("Fetch Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="message-cell">
                    Failed to load reservations. Please check your backend server.
                </td>
            </tr>
        `;

    }

}


// ========================================
// Update Summary Cards
// ========================================

function updateSummary() {

    const total = allReservations.length;

    const pending = allReservations.filter(
        reservation => reservation.status === "Pending"
    ).length;

    const approved = allReservations.filter(
        reservation => reservation.status === "Approved"
    ).length;

    const rejected = allReservations.filter(
        reservation => reservation.status === "Rejected"
    ).length;


    document.getElementById("totalReservations").textContent = total;

    document.getElementById("pendingReservations").textContent = pending;

    document.getElementById("approvedReservations").textContent = approved;

    document.getElementById("rejectedReservations").textContent = rejected;

}


// ========================================
// Display Reservations
// ========================================

function displayReservations() {

    const searchValue = searchInput.value.trim().toLowerCase();

    const selectedStatus = statusFilter.value;


    // Search and filter reservations
    const filteredReservations = allReservations.filter(function(reservation) {

        const book = reservation.book || {};

        const bookTitle = (book.title || "").toLowerCase();

        const memberName = (reservation.memberName || "").toLowerCase();

        const memberEmail = (reservation.memberEmail || "").toLowerCase();

        const matchesSearch =
            bookTitle.includes(searchValue) ||
            memberName.includes(searchValue) ||
            memberEmail.includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            reservation.status === selectedStatus;

        return matchesSearch && matchesStatus;

    });


    // Check whether reservations exist
    if (filteredReservations.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="message-cell">
                    No reservations found.
                </td>
            </tr>
        `;

        return;

    }


    // Generate table rows
    tableBody.innerHTML = filteredReservations.map(function(reservation) {

        const book = reservation.book || {};

        const bookTitle = escapeHTML(book.title || "Unknown Book");

        const bookId = escapeHTML(book.bookId || "N/A");

        const memberName = escapeHTML(reservation.memberName || "N/A");

        const memberEmail = escapeHTML(reservation.memberEmail || "N/A");

        const reservationId = escapeHTML(reservation._id);

        const reservationDate = reservation.createdAt
            ? new Date(reservation.createdAt).toLocaleDateString("en-IN")
            : "N/A";


        // Validate status
        const allowedStatuses = ["Pending", "Approved", "Rejected"];

        const status = allowedStatuses.includes(reservation.status)
            ? reservation.status
            : "Pending";

        const statusClass = status.toLowerCase();


        // Action buttons
        let actionButtons = "";

        if (status === "Pending") {

            actionButtons = `
                <div class="action-buttons">

                    <button
                        type="button"
                        class="approve-btn"
                        data-id="${reservationId}"
                        data-status="Approved">

                        Approve

                    </button>

                    <button
                        type="button"
                        class="reject-btn"
                        data-id="${reservationId}"
                        data-status="Rejected">

                        Reject

                    </button>

                </div>
            `;

        } else {

            actionButtons = `<span>Completed</span>`;

        }


        // Return table row
        return `

            <tr>

                <td>

                    <div class="book-info">

                        <strong>${bookTitle}</strong>

                        <span>Book ID: ${bookId}</span>

                    </div>

                </td>


                <td>

                    <div class="member-info">

                        <strong>${memberName}</strong>

                        <span>${memberEmail}</span>

                    </div>

                </td>


                <td>${escapeHTML(reservationDate)}</td>


                <td>

                    <span class="status ${statusClass}">

                        ${status}

                    </span>

                </td>


                <td>

                    ${actionButtons}

                </td>

            </tr>

        `;

    }).join("");

}


// ========================================
// Approve or Reject Reservation
// ========================================

async function updateReservationStatus(reservationId, newStatus, button) {

    if (!["Approved", "Rejected"].includes(newStatus)) {

        return;

    }

    try {

        // Disable button during update
        button.disabled = true;

        button.textContent = "Processing...";


        const response = await fetch(
            `${API_URL}/api/reservations/${encodeURIComponent(reservationId)}/status`,
            {

                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: newStatus
                })

            }
        );


        const result = await response.json();


        if (!response.ok) {

            throw new Error(result.message || "Status update failed");

        }


        alert(`Reservation ${newStatus.toLowerCase()} successfully!`);


        // Fetch updated reservation list
        await fetchReservations();

    }

    catch (error) {

        console.error("Update Error:", error);

        alert(error.message || "Unable to update reservation.");

        button.disabled = false;

        button.textContent = newStatus === "Approved" ? "Approve" : "Reject";

    }

}


// ========================================
// Handle Approve and Reject Buttons
// ========================================

tableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-id]");

    if (!button || button.disabled) {

        return;

    }


    const reservationId = button.dataset.id;

    const newStatus = button.dataset.status;


    const confirmAction = confirm(
        `Are you sure you want to ${newStatus.toLowerCase()} this reservation?`
    );


    if (confirmAction) {

        updateReservationStatus(reservationId, newStatus, button);

    }

});


// ========================================
// Search Reservations
// ========================================

searchInput.addEventListener("input", function() {

    displayReservations();

});


// ========================================
// Filter Reservations
// ========================================

statusFilter.addEventListener("change", function() {

    displayReservations();

});


// ========================================
// Refresh Button
// ========================================

refreshBtn.addEventListener("click", function() {

    fetchReservations();

});


// ========================================
// Load Reservations When Page Opens
// ========================================

fetchReservations();
