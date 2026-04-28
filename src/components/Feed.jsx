import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../AuthContext";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { ImageUploadPreview } from "./ImageUploadPreview";

export const Feed = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postContent, setPostContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [creatingPost, setCreatingPost] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);
      const postsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPosts(postsData);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleImageSelect = (imageData) => {
    setSelectedImage(imageData);
  };

  const handleImageRemove = () => {
    setSelectedImage(null);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postContent.trim() && !selectedImage) {
      alert("Please add content or an image to your post");
      return;
    }

    setCreatingPost(true);
    try {
      const postData = {
        content: postContent,
        authorId: user.uid,
        authorEmail: user.email,
        timestamp: serverTimestamp(),
        likes: 0,
      };

      if (selectedImage?.preview) {
        postData.imageUrl = selectedImage.preview;
      }

      await addDoc(collection(db, "posts"), postData);
      setPostContent("");
      setSelectedImage(null);
      fetchPosts();
    } catch (error) {
      console.error("Error creating post:", error);
      alert("Error creating post");
    } finally {
      setCreatingPost(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return "Just now";

    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const seconds = Math.floor((new Date() - date) / 1000);

      if (seconds < 60) return "Just now";
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
      if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

      return date.toLocaleDateString();
    } catch {
      return "Just now";
    }
  };

  const getInitials = (email) => {
    return email?.charAt(0).toUpperCase() || "?";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div>
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading your feed...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="feed-container">
      <header className="feed-header">
        <div className="header-content">
          <div className="header-logo">✨ Samajika</div>
          <div className="header-actions">
            <div className="user-info">
              <span>👤</span>
              <span className="user-email">{user?.email}</span>
            </div>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="feed-content">
        <div className="post-creator">
          <div className="post-creator-header">
            <div className="post-creator-icon">✍️</div>
            <h3>Share Your Story</h3>
          </div>

          <form className="post-form" onSubmit={handleCreatePost}>
            <textarea
              className="post-textarea"
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="What's on your mind? Share with your community..."
            />

            <ImageUploadPreview
              onImageSelect={handleImageSelect}
              image={selectedImage}
              onImageRemove={handleImageRemove}
            />

            <div className="post-actions">
              <button
                type="submit"
                className="post-button"
                disabled={
                  creatingPost || (!postContent.trim() && !selectedImage)
                }
              >
                {creatingPost ? "⏳ Posting..." : "🚀 Share Post"}
              </button>
            </div>
          </form>
        </div>

        <div className="posts-container">
          {posts.length === 0 ? (
            <div className="posts-empty">
              <div className="posts-empty-icon">📝</div>
              <div className="posts-empty-text">No posts yet</div>
              <div className="posts-empty-subtext">
                Be the first to share your story with the community!
              </div>
            </div>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="post-card">
                <div className="post-card-header">
                  <div className="post-author">
                    <div className="post-avatar">
                      {getInitials(post.authorEmail)}
                    </div>
                    <div className="post-author-info">
                      <div className="post-author-email">
                        {post.authorEmail}
                      </div>
                      <div className="post-timestamp">
                        {formatTimeAgo(post.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="post-card-content">
                  {post.content && (
                    <div className="post-text">{post.content}</div>
                  )}
                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className="post-image"
                    />
                  )}
                </div>

                <div className="post-card-footer">
                  <div className="post-stat">
                    <span>❤️</span>
                    <strong>{post.likes || 0}</strong>
                    <span>Likes</span>
                  </div>
                  <div className="post-stat">
                    <span>💬</span>
                    <strong>0</strong>
                    <span>Comments</span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
};
