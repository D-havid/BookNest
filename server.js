
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = 3000;

// ========================================
// Middleware
// ========================================

app.use(cors());
app.use(express.json());

// ========================================
// MongoDB Connection
// ========================================

const MONGO_URI = process.env.MONGO_URI;

// ========================================
// Book Schema
// ========================================

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        author: {
            type: String,
            required: true,
            trim: true
        },
        bookId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        isbn: {
            type: String,
            trim: true
        },
        category: {
            type: String,
            required: true
        },
        publisher: {
            type: String,
            trim: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 0
        },
        available: {
            type: Number,
            required: true,
            min: 0
        },
        image: {
            type: String,
            default: ""
        },
        description: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Book = mongoose.model("Book", bookSchema);

// ========================================
// Reservation Schema
// ========================================

const reservationSchema = new mongoose.Schema(
    {
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: true
        },
        memberName: {
            type: String,
            required: true,
            trim: true
        },
        memberEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

const Reservation = mongoose.model(
    "Reservation",
    reservationSchema
);

// ========================================
// Issue Schema
// ========================================

const issueSchema = new mongoose.Schema(
    {
        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: true
        },
        memberName: {
            type: String,
            required: true,
            trim: true
        },
        memberEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        issueDate: {
            type: Date,
            required: true
        },
        dueDate: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["Issued", "Returned"],
            default: "Issued"
        },
        returnedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Issue = mongoose.model("Issue", issueSchema);

// ========================================
// Email Validation
// ========================================

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ========================================
// Home Route
// ========================================

app.get("/", (req, res) => {
    res.send("Welcome to BookNest Library Management System!");
});

// ========================================
// ADD BOOK
// POST /api/books
// ========================================

app.post("/api/books", async (req, res) => {
    try {
        const {
            title,
            author,
            bookId,
            isbn,
            category,
            publisher,
            quantity,
            available,
            image,
            description
        } = req.body;

        if (
            !title ||
            !author ||
            !bookId ||
            !category ||
            quantity === undefined
        ) {
            return res.status(400).json({
                message: "Please provide all required book details."
            });
        }

        const totalQuantity = Number(quantity);
        const availableCopies =
            available === undefined
                ? totalQuantity
                : Number(available);

        if (
            !Number.isInteger(totalQuantity) ||
            !Number.isInteger(availableCopies) ||
            totalQuantity < 0 ||
            availableCopies < 0 ||
            availableCopies > totalQuantity
        ) {
            return res.status(400).json({
                message: "Please provide valid book quantities."
            });
        }

        const existingBook = await Book.findOne({ bookId });

        if (existingBook) {
            return res.status(409).json({
                message: "This Book ID already exists."
            });
        }

        const newBook = new Book({
            title,
            author,
            bookId,
            isbn,
            category,
            publisher,
            quantity: totalQuantity,
            available: availableCopies,
            image,
            description
        });

        await newBook.save();

        res.status(201).json({
            message: "Book added successfully!",
            book: newBook
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding book.",
            error: error.message
        });
    }
});

// ========================================
// GET ALL BOOKS
// GET /api/books
// ========================================

app.get("/api/books", async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });

        res.status(200).json(books);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching books.",
            error: error.message
        });
    }
});

// ========================================
// GET SINGLE BOOK
// GET /api/books/:id
// ========================================

app.get("/api/books/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID."
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found."
            });
        }

        res.status(200).json(book);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching book.",
            error: error.message
        });
    }
});

// ========================================
// CREATE RESERVATION
// POST /api/reservations
// ========================================

app.post("/api/reservations", async (req, res) => {
    try {
        const { bookId, memberName, memberEmail } = req.body;

        if (!bookId || !memberName || !memberEmail) {
            return res.status(400).json({
                message: "Please provide all reservation details."
            });
        }

        if (!isValidEmail(memberEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(bookId)) {
            return res.status(400).json({
                message: "Invalid book ID."
            });
        }

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({
                message: "Book not found."
            });
        }

        if (book.available <= 0) {
            return res.status(400).json({
                message: "This book is currently unavailable."
            });
        }

        const email = memberEmail.trim().toLowerCase();

        const existingReservation = await Reservation.findOne({
            book: book._id,
            memberEmail: email,
            status: { $in: ["Pending", "Approved"] }
        });

        if (existingReservation) {
            return res.status(409).json({
                message: "You already have an active reservation for this book."
            });
        }

        const reservation = new Reservation({
            book: book._id,
            memberName,
            memberEmail: email
        });

        await reservation.save();

        res.status(201).json({
            message: "Book reserved successfully!",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating reservation.",
            error: error.message
        });
    }
});

// ========================================
// GET ALL RESERVATIONS
// GET /api/reservations
// ========================================

app.get("/api/reservations", async (req, res) => {
    try {
        const reservations = await Reservation.find()
            .populate("book")
            .sort({ createdAt: -1 });

        res.status(200).json(reservations);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching reservations.",
            error: error.message
        });
    }
});

// ========================================
// GET MEMBER RESERVATIONS
// GET /api/reservations/:email
// ========================================

app.get("/api/reservations/:email", async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Invalid email address."
            });
        }

        const reservations = await Reservation.find({
            memberEmail: email
        })
            .populate("book")
            .sort({ createdAt: -1 });

        res.status(200).json(reservations);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching member reservations.",
            error: error.message
        });
    }
});

// ========================================
// APPROVE OR REJECT RESERVATION
// PATCH /api/reservations/:id/status
// ========================================

app.patch("/api/reservations/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid reservation ID."
            });
        }

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected."
            });
        }

        const reservation = await Reservation.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "Pending"
            },
            { status },
            { new: true, runValidators: true }
        ).populate("book");

        if (!reservation) {
            return res.status(404).json({
                message: "Pending reservation not found."
            });
        }

        res.status(200).json({
            message: `Reservation ${status.toLowerCase()} successfully.`,
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating reservation.",
            error: error.message
        });
    }
});

// ========================================
// ISSUE BOOK
// POST /api/issues
// ========================================

app.post("/api/issues", async (req, res) => {
    try {
        const {
            memberName,
            memberEmail,
            bookId,
            issueDate,
            dueDate
        } = req.body;

        if (
            !memberName ||
            !memberEmail ||
            !bookId ||
            !issueDate ||
            !dueDate
        ) {
            return res.status(400).json({
                message: "Please provide all issue details."
            });
        }

        if (!isValidEmail(memberEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const issueDateValue = new Date(issueDate);
        const dueDateValue = new Date(dueDate);

        if (
            Number.isNaN(issueDateValue.getTime()) ||
            Number.isNaN(dueDateValue.getTime()) ||
            dueDateValue <= issueDateValue
        ) {
            return res.status(400).json({
                message: "Please provide valid issue and due dates."
            });
        }

        // Find book using custom Book ID, such as BK101
        const book = await Book.findOneAndUpdate(
            {
                bookId: bookId.trim(),
                available: { $gt: 0 }
            },
            {
                $inc: { available: -1 }
            },
            {
                new: true
            }
        );

        if (!book) {
            return res.status(400).json({
                message: "Book not found or no copies are available."
            });
        }

        try {
            const issue = new Issue({
                book: book._id,
                memberName,
                memberEmail: memberEmail.trim().toLowerCase(),
                issueDate: issueDateValue,
                dueDate: dueDateValue
            });

            await issue.save();

            res.status(201).json({
                message: "Book issued successfully!",
                issue,
                availableCopies: book.available
            });

        } catch (saveError) {
            // Restore the available copy if issue creation fails
            await Book.findByIdAndUpdate(book._id, {
                $inc: { available: 1 }
            });

            throw saveError;
        }

    } catch (error) {
        res.status(500).json({
            message: "Error issuing book.",
            error: error.message
        });
    }
});

// ========================================
// GET ALL ISSUES
// GET /api/issues
// ========================================

app.get("/api/issues", async (req, res) => {
    try {
        const issues = await Issue.find()
            .populate("book")
            .sort({ createdAt: -1 });

        res.status(200).json(issues);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching issued books.",
            error: error.message
        });
    }
});

// ========================================
// GET MEMBER ISSUES
// GET /api/issues/member/:email
// ========================================

app.get("/api/issues/member/:email", async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        if (!isValidEmail(email)) {
            return res.status(400).json({
                message: "Invalid email address."
            });
        }

        const issues = await Issue.find({
            memberEmail: email
        })
            .populate("book")
            .sort({ createdAt: -1 });

        res.status(200).json(issues);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching member issues.",
            error: error.message
        });
    }
});

// ========================================
// RETURN BOOK
// PATCH /api/issues/:id/return
// ========================================

app.patch("/api/issues/:id/return", async (req, res) => {
    try {
        const issueId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(issueId)) {
            return res.status(400).json({
                message: "Invalid issue ID."
            });
        }

        // Change status only if the book is currently issued
        const issue = await Issue.findOneAndUpdate(
            {
                _id: issueId,
                status: "Issued"
            },
            {
                status: "Returned",
                returnedAt: new Date()
            },
            {
                new: true
            }
        );

        if (!issue) {
            return res.status(404).json({
                message: "Active issue record not found or book already returned."
            });
        }

        // Increase available copies
        const book = await Book.findByIdAndUpdate(
            issue.book,
            {
                $inc: { available: 1 }
            },
            {
                new: true
            }
        );

        if (!book) {
            // Restore issue status if the related book is missing
            await Issue.findByIdAndUpdate(issueId, {
                status: "Issued",
                returnedAt: null
            });

            return res.status(404).json({
                message: "Related book not found."
            });
        }

        res.status(200).json({
            message: "Book returned successfully!",
            issue,
            availableCopies: book.available
        });

    } catch (error) {
        res.status(500).json({
            message: "Error returning book.",
            error: error.message
        });
    }
});

// ========================================
// START SERVER AFTER DATABASE CONNECTION
// ========================================

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error.message);
        process.exit(1);
    });
