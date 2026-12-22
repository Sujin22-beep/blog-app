
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
console.log(
    "MongoDB URI loaded:",
    process.env.MONGODB_URI ? "YES" : "NO"
);

// Middleware
app.use(cors({
    origin: "https://blog-app-ul33.vercel.app",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// MongoDB Atlas connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error("MONGODB_URI environment variable is missing");
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = {
        conn: null,
        promise: null
    };
}

async function connectDB() {
    if (cached.conn) {
        return cached.conn;
    }

    if (!MONGODB_URI) {
        throw new Error("MongoDB connection string is missing");
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });
    }

    try {
        cached.conn = await cached.promise;
        console.log("MongoDB Atlas connected successfully");
    } catch (error) {
        cached.promise = null;
        throw error;
    }

    return cached.conn;
}
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Atlas connected successfully");
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });
// Blog Schema
const blogSchema = new mongoose.Schema({
    newTitle: {
        type: String,
        required: true
    },
    newContent: {
        type: String,
        required: true
    },
    date: {
        type: String,
        default: ""
    },
    likes: {
        type: Number,
        default: 0
    }
});

// Use existing Blog model if already registered
const Blog = mongoose.models.Blog ||
    mongoose.model("Blog", blogSchema);

// Connect to database before processing requests
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("Database connection error:", error);

        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});

// Test backend
app.get("/", (req, res) => {
    res.send("Blog backend is running successfully!");
});

// GET: Display all blogs
app.get("/api/blogs", async (req, res) => {
    try {
        const blogs = await Blog.find({}).sort({ _id: -1 });
        res.status(200).json(blogs);

    } catch (error) {
        console.error("Fetch error:", error);

        res.status(500).json({
            message: "Unable to fetch blogs"
        });
    }
});

// POST: Add new blog
app.post("/api/blogs", async (req, res) => {
    try {
        const { newTitle, newContent, date, likes } = req.body;

        if (!newTitle || !newContent) {
            return res.status(400).json({
                message: "Blog title and content are required"
            });
        }

        const blog = new Blog({
            newTitle,
            newContent,
            date: date || new Date().toDateString(),
            likes: likes ?? 0
        });

        const savedBlog = await blog.save();

        res.status(201).json({
            message: "Blog added successfully",
            blog: savedBlog
        });

    } catch (error) {
        console.error("Add blog error:", error);

        res.status(500).json({
            message: "Unable to add blog",
            error: error.message
        });
    }
});

// PUT: Update existing blog
app.put("/api/blogs/:id", async (req, res) => {
    try {
        const { newTitle, newContent } = req.body;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid blog ID"
            });
        }

        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            {
                newTitle,
                newContent
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBlog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json({
            message: "Blog updated successfully",
            blog: updatedBlog
        });

    } catch (error) {
        console.error("Update blog error:", error);

        res.status(500).json({
            message: "Unable to update blog",
            error: error.message
        });
    }
});

// PATCH: Like a blog
app.patch("/api/blogs/:id/like", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid blog ID"
            });
        }

        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            {
                $inc: { likes: 1 }
            },
            {
                new: true
            }
        );

        if (!updatedBlog) {
            return res.status(404).json({
                message: "Blog not found"
            });
        }

        res.status(200).json(updatedBlog);

    } catch (error) {
        console.error("Like error:", error);

        res.status(500).json({
            message: "Unable to like blog",
            error: error.message
        });
    }
});

// Export for Vercel
module.exports = app;
if (require.main === module) {
    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
}