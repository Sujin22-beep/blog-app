
import React, { useEffect, useState } from 'react';
import axios from "axios";
import Footer from './common/Footer';
import auth from "../config/firebase";

// Backend URL
const API_URL = "https://blog-app-6fh9.vercel.app";

function Blogs() {

    const [blogs, setBlogs] = useState([]);
    const [admin, setAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    // Add blog states
    const [newTitle, setNewTitle] = useState('');
    const [newContent, setNewContent] = useState('');

    // Edit blog states
    const [editId, setEditId] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');

    // Fetch all blogs
    const fetchBlogs = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/blogs`);
            setBlogs(response.data);
        } catch (error) {
            console.error("Error fetching blogs:", error);
            alert("Unable to load blogs. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);

        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                setAdmin(
                    user.uid === "LPKrqV2SFXVqBWrCUs4vKcQDQMK2"
                );
            } else {
                setAdmin(false);
            }
        });

        fetchBlogs();

        return () => unsubscribe();
    }, []);

    // Add new blog
    const handleNewBlogSubmit = async (event) => {
        event.preventDefault();

        const today = new Date();

        const date = today.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        try {
            await axios.post(`${API_URL}/api/blogs`, {
                newTitle,
                date,
                newContent,
                likes: 0
            });

            setNewTitle('');
            setNewContent('');

            await fetchBlogs();

            alert("Blog added successfully!");

        } catch (error) {
            console.error(
                "Error adding blog:",
                error.response?.data || error
            );

            alert("Unable to add blog.");
        }
    };

    // Select blog for editing
    const handleEdit = (blog) => {
        setEditId(blog._id);
        setEditTitle(blog.newTitle);
        setEditContent(blog.newContent);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Update existing blog
    const handleUpdate = async (event) => {
        event.preventDefault();

        try {
            await axios.put(`${API_URL}/api/blogs/${editId}`, {
                newTitle: editTitle,
                newContent: editContent
            });

            setEditId(null);
            setEditTitle('');
            setEditContent('');

            await fetchBlogs();

            alert("Blog updated successfully!");

        } catch (error) {
            console.error(
                "Update error:",
                error.response?.data || error
            );

            alert("Unable to update blog.");
        }
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditId(null);
        setEditTitle('');
        setEditContent('');
    };

    // Like blog
    const handleLike = async (blog_id) => {
        try {
            await axios.patch(
                `${API_URL}/api/blogs/${blog_id}/like`
            );

            await fetchBlogs();

        } catch (error) {
            console.error(
                "Error liking blog:",
                error.response?.data || error
            );

            alert("Unable to like this blog.");
        }
    };

    return (
        <div className="blog-section py-14">

            <h2 className="text-center text-5xl font-bold mb-14">
                Latest <span className="text-orange-400">
                    Blogs
                </span> 📚
            </h2>

            {/* ADD BLOG FORM */}
            {admin && !editId && (
                <div
                    className="blog-creation-form mb-8"
                    style={{ width: "80%", margin: "auto" }}
                >
                    <form
                        onSubmit={handleNewBlogSubmit}
                        className="flex flex-col gap-4"
                    >

                        <h3 className="text-2xl font-bold">
                            Add New Blog
                        </h3>

                        <input
                            type="text"
                            placeholder="Blog Title"
                            value={newTitle}
                            onChange={(e) =>
                                setNewTitle(e.target.value)
                            }
                            className="p-2 border rounded"
                            required
                        />

                        <textarea
                            placeholder="Enter Blog Content"
                            value={newContent}
                            onChange={(e) =>
                                setNewContent(e.target.value)
                            }
                            className="p-2 border rounded"
                            rows="4"
                            required
                        />

                        <button
                            type="submit"
                            className="bg-orange-400 text-white p-2 rounded hover:bg-orange-600"
                        >
                            Add Blog
                        </button>

                    </form>
                </div>
            )}

            {/* EDIT BLOG FORM */}
            {admin && editId && (
                <div
                    className="mb-8"
                    style={{ width: "80%", margin: "auto" }}
                >
                    <form
                        onSubmit={handleUpdate}
                        className="flex flex-col gap-4"
                    >

                        <h3 className="text-2xl font-bold">
                            Edit Blog
                        </h3>

                        <input
                            type="text"
                            placeholder="Edit Blog Title"
                            value={editTitle}
                            onChange={(e) =>
                                setEditTitle(e.target.value)
                            }
                            className="p-2 border rounded"
                            required
                        />

                        <textarea
                            placeholder="Edit Blog Content"
                            value={editContent}
                            onChange={(e) =>
                                setEditContent(e.target.value)
                            }
                            className="p-2 border rounded"
                            rows="4"
                            required
                        />

                        <button
                            type="submit"
                            className="bg-green-500 text-white p-2 rounded hover:bg-green-700"
                        >
                            Update Blog
                        </button>

                        <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="bg-gray-500 text-white p-2 rounded hover:bg-gray-700"
                        >
                            Cancel
                        </button>

                    </form>
                </div>
            )}

            {/* BLOG LIST */}
            <div className="blogs-container grid grid-cols-1 md:grid-cols-2 gap-6 container mx-auto px-4">

                {loading ? (
                    <p className="text-center">
                        Loading blogs...
                    </p>
                ) : blogs.length === 0 ? (
                    <p className="text-center">
                        No blogs available.
                    </p>
                ) : (

                    blogs.map((blog) => (

                        <div
                            key={blog._id}
                            className="blog-post mb-8 p-6 bg-white shadow-lg rounded-lg"
                        >

                            <h3 className="blog-title font-semibold text-2xl text-gray-800 mb-3">
                                {blog.newTitle}
                            </h3>

                            <p className="blog-date text-gray-400 text-sm mb-4">
                                {blog.date}
                            </p>

                            <p className="blog-content text-gray-600 mb-4 whitespace-pre-wrap">
                                {blog.newContent}
                            </p>

                            <div className="flex items-center gap-4">

                                <button
                                    type="button"
                                    onClick={() => handleLike(blog._id)}
                                    className="text-blue-500 hover:text-blue-700"
                                >
                                    Like
                                </button>

                                <span>
                                    {blog.likes || 0} Likes
                                </span>

                                {/* ADMIN EDIT BUTTON */}
                                {admin && (
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(blog)}
                                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700"
                                    >
                                        Edit Blog
                                    </button>
                                )}

                            </div>

                        </div>

                    ))
                )}

            </div>

            <Footer />

        </div>
    );
}

export default Blogs;
