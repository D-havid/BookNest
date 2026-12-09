
// ========================================
// BookNest - Issue and Return Books
// ========================================

// Backend API URL
 const API_URL = "http://localhost:3000";

// Store all issue records
let allIssues = [];


// ========================================
// HTML Escape Function
// ========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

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
// Get Local Date
// ========================================

function getLocalDate() {

    const today = new Date();

    return new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

}


// ========================================
// Set Default Issue and Due Dates
// ========================================

function setDefaultDates() {

    const today = getLocalDate();

    const issueDateInput = document.getElementById("issueDate");
    const dueDateInput = document.getElementById("dueDate");

    issueDateInput.value = today;
    issueDateInput.min = today;

    dueDateInput.min = today;

}


// ========================================
// Fetch Issue Records
// GET /api/issues
// ========================================

async function fetchIssues() {

    const tableBody = document.getElementById("issueTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="message-cell">
                Loading issue records...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(`${API_URL}/api/issues`);

        if (!response.ok) {
            throw new Error("Unable to fetch issue records.");
        }

        const data = await response.json();

        // Backend returns a bare array
        allIssues = Array.isArray(data) ? data : [];

        updateSummary();

        displayIssues();

    }
    catch (error) {

        console.error("Fetch Error:", error);

        allIssues = [];

        updateSummary();

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="message-cell">
                    Failed to load records. Please check your backend.
                </td>
            </tr>
        `;

    }

}


// ========================================
// Update Summary Cards
// ========================================

function updateSummary() {

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const total = allIssues.length;

    const currentlyIssued = allIssues.filter(
        issue => issue.status === "Issued"
    ).length;

    const returned = allIssues.filter(
        issue => issue.status === "Returned"
    ).length;

    const overdue = allIssues.filter(issue => {

        const dueDate = new Date(issue.dueDate);

        dueDate.setHours(0, 0, 0, 0);

        return issue.status === "Issued" && dueDate < today;

    }).length;

    document.getElementById("totalIssued").textContent = total;

    document.getElementById("currentlyIssued").textContent = currentlyIssued;

    document.getElementById("returnedBooks").textContent = returned;

    document.getElementById("overdueBooks").textContent = overdue;

}


// ========================================
// Format Date
// ========================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "N/A";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "N/A";
    }

    return date.toLocaleDateString("en-IN");

}


// ========================================
// Display Issue Records
// ========================================

function displayIssues() {

    const tableBody = document.getElementById("issueTableBody");

    const searchValue = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    // Search issue records
    const filteredIssues = allIssues.filter(issue => {

        const book = issue.book || {};

        const bookId = String(book.bookId || "").toLowerCase();

        const bookTitle = String(book.title || "").toLowerCase();

        const memberName = String(issue.memberName || "").toLowerCase();

        const memberEmail = String(issue.memberEmail || "").toLowerCase();

        return (
            bookId.includes(searchValue) ||
            bookTitle.includes(searchValue) ||
            memberName.includes(searchValue) ||
            memberEmail.includes(searchValue)
        );

    });


    // No records found
    if (filteredIssues.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="message-cell">
                    No issue records found.
                </td>
            </tr>
        `;

        return;

    }


    // Generate table rows
    tableBody.innerHTML = filteredIssues.map(issue => {

        const book = issue.book || {};

        const bookTitle = escapeHTML(book.title || "Unknown Book");

        const bookId = escapeHTML(book.bookId || "N/A");

        const memberName = escapeHTML(issue.memberName || "N/A");

        const memberEmail = escapeHTML(issue.memberEmail || "N/A");

        const issueDate = escapeHTML(formatDate(issue.issueDate));

        const dueDate = escapeHTML(formatDate(issue.dueDate));


        // Check overdue status
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        const due = new Date(issue.dueDate);

        due.setHours(0, 0, 0, 0);

        const isOverdue =
            issue.status === "Issued" &&
            !Number.isNaN(due.getTime()) &&
            due < today;

        const status = isOverdue ? "Overdue" : issue.status;

        const statusClass = String(status || "").toLowerCase();


        // Return button
        let actionButton = "";

        if (issue.status === "Issued") {

            actionButton = `
                <button
                    type="button"
                    class="return-btn"
                    data-id="${escapeHTML(issue._id)}">
                    Return Book
                </button>
            `;

        }
        else {

            actionButton = "<span>Completed</span>";

        }


        return `
            <tr>

                <td>
                    <strong>${bookTitle}</strong>
                    <br>
                    <small>Book ID: ${bookId}</small>
                </td>

                <td>
                    <strong>${memberName}</strong>
                    <br>
                    <small>${memberEmail}</small>
                </td>

                <td>${issueDate}</td>

                <td>${dueDate}</td>

                <td>
                    <span class="status ${escapeHTML(statusClass)}">
                        ${escapeHTML(status)}
                    </span>
                </td>

                <td>
                    ${actionButton}
                </td>

            </tr>
        `;

    }).join("");

}


// ========================================
// Issue a Book
// POST /api/issues
// ========================================

async function issueBook(event) {

    event.preventDefault();

    // Get form values
    const memberName = document.getElementById("memberName").value.trim();

    const memberEmail = document.getElementById("memberEmail").value.trim();

    const bookId = document.getElementById("bookId").value.trim();

    const issueDate = document.getElementById("issueDate").value;

    const dueDate = document.getElementById("dueDate").value;


    // Validate empty fields
    if (
        !memberName ||
        !memberEmail ||
        !bookId ||
        !issueDate ||
        !dueDate
    ) {

        alert("Please fill in all fields.");

        return;

    }


    // Validate email
    const emailPattern =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(memberEmail)) {

        alert("Please enter a valid email address.");

        return;

    }


    // Validate dates
    if (new Date(dueDate) <= new Date(issueDate)) {

        alert("Due date must be after the issue date.");

        return;

    }


    // Prepare issue data
    const issueData = {

        memberName,
        memberEmail,
        bookId,
        issueDate,
        dueDate

    };


    const submitButton = document.querySelector(
        "#issueForm button[type='submit']"
    );

    try {

        if (submitButton) {
            submitButton.disabled = true;
        }

        const response = await fetch(`${API_URL}/api/issues`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(issueData)

        });


        const result = await response.json();

        if (!response.ok) {

            throw new Error(result.message || "Unable to issue book.");

        }


        alert("Book issued successfully!");

        document.getElementById("issueForm").reset();

        setDefaultDates();

        await fetchIssues();

    }
    catch (error) {

        console.error("Issue Error:", error);

        alert(error.message || "Something went wrong.");

    }
    finally {

        if (submitButton) {
            submitButton.disabled = false;
        }

    }

}


// ========================================
// Return a Book
// PATCH /api/issues/:id/return
// ========================================

async function returnBook(issueId) {

    if (!issueId) {
        alert("Invalid issue record.");
        return;
    }

    const confirmReturn = confirm(
        "Are you sure you want to return this book?"
    );

    if (!confirmReturn) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/api/issues/${encodeURIComponent(issueId)}/return`,
            {
                method: "PATCH"
            }
        );

        const result = await response.json();

        if (!response.ok) {

            throw new Error(result.message || "Unable to return book.");

        }

        alert("Book returned successfully!");

        await fetchIssues();

    }
    catch (error) {

        console.error("Return Error:", error);

        alert(error.message || "Something went wrong.");

    }

}


// ========================================
// Initialize Page Events
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    // Set default dates
    setDefaultDates();


    // Update minimum due date when issue date changes
    document.getElementById("issueDate")
        .addEventListener("change", function () {

            document.getElementById("dueDate").min = this.value;

            if (
                document.getElementById("dueDate").value &&
                document.getElementById("dueDate").value <= this.value
            ) {

                document.getElementById("dueDate").value = "";

            }

        });


    // Issue form submission
    document.getElementById("issueForm")
        .addEventListener("submit", issueBook);


    // Return button click
    document.getElementById("issueTableBody")
        .addEventListener("click", function (event) {

            const button = event.target.closest(".return-btn");

            if (!button) {
                return;
            }

            returnBook(button.dataset.id);

        });


    // Search issue records
    document.getElementById("searchInput")
        .addEventListener("input", displayIssues);


    // Refresh records
    document.getElementById("refreshBtn")
        .addEventListener("click", fetchIssues);


    // Load issue records
    fetchIssues();

});
