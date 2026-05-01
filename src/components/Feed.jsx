import React, { useState, useEffect } from "react";
import { useAuth } from "../AuthContext";
import { db, storage } from "../firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { useNavigate } from "react-router-dom";
import { ImageCropper } from "./ImageCropper";

export const Feed = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postContent, setPostContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [creatingPost, setCreatingPost] = useState(false);

  const fetchPosts = async () => {
    try {
      const q = query(collection(db, "posts"), orderBy("timestamp", "desc"));
      const querySnapshot = await getDocs(q);
      const postsData = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const data = doc.data();
          return { id: doc.id, ...data };
        }),
      );
      setPosts(postsData);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postContent.trim() && !selectedImage) {
      alert("Please add text or an image to your post");
      return;
    }

    const tempId = Date.now().toString();
    const savedContent = postContent;
    const savedImage = selectedImage; // now a base64 string
    const localImageUrl = savedImage; // Use directly

    // Optimistic update for instant feedback
    const newPost = {
      id: tempId,
      content: savedContent,
      imageUrl: localImageUrl,
      authorId: user.uid,
      authorEmail: user.email,
      timestamp: new Date(),
      likes: 0,
      comments: 0,
      shares: 0,
      isOptimistic: true,
      uploadProgress: 0,
    };

    setPosts((prev) => [newPost, ...prev]);
    setPostContent("");
    setSelectedImage(null);
    setCreatingPost(false); // Instantly re-enable form

    let progressInterval;

    try {
      let imageUrl = null;

      if (savedImage) {
        const timestamp = Date.now();
        const fileRef = ref(storage, `posts/${user.uid}/${timestamp}.jpg`);

        // Fake progress bar for standard upload since the file is now very small
        progressInterval = setInterval(() => {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === tempId
                ? {
                    ...p,
                    uploadProgress: Math.min((p.uploadProgress || 0) + 15, 90),
                  }
                : p,
            ),
          );
        }, 100);

        // Promise.race to enforce a strict timeout of 15 seconds
        const uploadPromise = uploadString(fileRef, savedImage, "data_url");
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Upload timeout exceeded")), 15000),
        );

        await Promise.race([uploadPromise, timeoutPromise]);

        clearInterval(progressInterval);

        // Force to 100% just before finishing
        setPosts((prev) =>
          prev.map((p) =>
            p.id === tempId ? { ...p, uploadProgress: 100 } : p,
          ),
        );

        imageUrl = await getDownloadURL(fileRef);
      }

      // 10-second timeout for the Firestore document creation
      const postData = {
        content: savedContent,
        imageUrl: imageUrl,
        authorId: user.uid,
        authorEmail: user.email,
        timestamp: serverTimestamp(),
        likes: 0,
        comments: 0,
        shares: 0,
      };

      const dbPromise = addDoc(collection(db, "posts"), postData);
      const dbTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Database timeout exceeded")), 10000),
      );
      const postRef = await Promise.race([dbPromise, dbTimeout]);

      // Update optimistic post with real data
      setPosts((prev) =>
        prev.map((p) =>
          p.id === tempId
            ? { ...p, id: postRef.id, imageUrl, isOptimistic: false }
            : p,
        ),
      );
    } catch (error) {
      if (progressInterval) clearInterval(progressInterval);
      console.error("Error creating post:", error);
      setPosts((prev) => prev.filter((p) => p.id !== tempId));
      alert("Error creating post: " + (error.message || "Please try again."));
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

  if (loading) {
    return <div className="empty-state">Loading your feed...</div>;
  }

  return (
    <div className="app-container">
      <div className="nav-bar">
        <div className="nav-content">
          <a href="/feed" className="nav-logo">
            Samajika
          </a>
          <div className="nav-actions">
            <span className="nav-username">@{user?.email?.split("@")[0]}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="main-feed-container">
        <div className="feed-left-col">
          <div className="post-creator">
            <div className="post-creator-header">
              <div className="post-avatar">
                {user?.email?.[0]?.toUpperCase()}
              </div>
              <span style={{ fontWeight: 600 }}>Create new post</span>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="What's on your mind?"
                rows={3}
              />

              {!selectedImage ? (
                <ImageCropper
                  onImageSelected={setSelectedImage}
                  onCancel={() => setSelectedImage(null)}
                />
              ) : (
                <div
                  style={{
                    marginBottom: "15px",
                    padding: "15px",
                    backgroundColor: "var(--primary-light)",
                    borderRadius: "8px",
                    border: "1px solid var(--primary)",
                  }}
                >
                  <p
                    style={{
                      color: "var(--primary)",
                      fontSize: "14px",
                      fontWeight: "600",
                      margin: "0 0 10px",
                    }}
                  >
                    ✓ Image selected
                  </p>
                  <div style={{ marginBottom: "10px" }}>
                    <img
                      src={selectedImage}
                      alt="Selected preview"
                      style={{ maxHeight: "150px", borderRadius: "4px" }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedImage(null)}
                    style={{
                      padding: "4px 8px",
                      backgroundColor: "var(--error-light)",
                      color: "var(--error)",
                      border: "none",
                      borderRadius: "4px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Remove Image
                  </button>
                </div>
              )}

              <div className="post-creator-actions">
                <div></div>
                <button
                  type="submit"
                  className="post-btn"
                  disabled={
                    creatingPost || (!postContent.trim() && !selectedImage)
                  }
                >
                  {creatingPost ? "Posting..." : "Share"}
                </button>
              </div>
            </form>
          </div>

          <div>
            {posts.length === 0 ? (
              <div className="empty-state">
                <h3>No posts yet</h3>
                <p>Be the first to share something amazing!</p>
              </div>
            ) : (
              posts.map((post) => (
                <article
                  key={post.id}
                  className="post-card"
                  style={{ opacity: post.isOptimistic ? 0.7 : 1 }}
                >
                  <header className="post-card-header">
                    <div className="post-avatar">
                      {post.authorEmail?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="post-author-name">
                        {post.authorEmail?.split("@")[0]}
                      </div>
                      <div className="post-timestamp">
                        {post.timestamp?.toDate?.()?.toLocaleString?.() ||
                          "just now"}
                      </div>
                    </div>
                  </header>

                  {post.imageUrl && (
                    <div
                      className="post-image-container"
                      style={{ position: "relative" }}
                    >
                      <img src={post.imageUrl} alt="Post" />
                      {post.isOptimistic && (
                        <div
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            backgroundColor: "rgba(0, 0, 0, 0.5)",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            color: "white",
                            zIndex: 10,
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "bold",
                              marginBottom: "12px",
                              fontSize: "16px",
                            }}
                          >
                            Uploading... {Math.round(post.uploadProgress || 0)}%
                          </div>
                          <div
                            style={{
                              width: "70%",
                              height: "8px",
                              backgroundColor: "rgba(255,255,255,0.2)",
                              borderRadius: "4px",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${post.uploadProgress || 0}%`,
                                backgroundColor: "var(--primary)",
                                transition: "width 0.2s ease-out",
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="post-card-actions">
                    <button className="action-icon">
                      <svg
                        aria-label="Like"
                        fill="currentColor"
                        height="24"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <path
                          d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.543 1.117 1.543s.277-.368 1.117-1.543a4.21 4.21 0 0 1 3.675-1.941z"
                          stroke="currentColor"
                          strokeWidth="2"
                        ></path>
                      </svg>
                    </button>
                    <button className="action-icon">
                      <svg
                        aria-label="Comment"
                        fill="currentColor"
                        height="24"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <path
                          d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"
                          fill="none"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        ></path>
                      </svg>
                    </button>
                    <button className="action-icon">
                      <svg
                        aria-label="Share"
                        fill="currentColor"
                        height="24"
                        viewBox="0 0 24 24"
                        width="24"
                      >
                        <line
                          fill="none"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          x1="22"
                          x2="9.218"
                          y1="3"
                          y2="10.083"
                        ></line>
                        <polygon
                          fill="none"
                          points="11.698 20.334 22 3.001 2 3.001 9.218 10.084 11.698 20.334"
                          stroke="currentColor"
                          strokeLinejoin="round"
                          strokeWidth="2"
                        ></polygon>
                      </svg>
                    </button>
                  </div>

                  <div className="post-likes">{post.likes || 0} likes</div>

                  {post.content && (
                    <div className="post-content-area">
                      <span className="post-content-author">
                        {post.authorEmail?.split("@")[0]}
                      </span>
                      <span>{post.content}</span>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </div>

        <div className="feed-right-col">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "20px",
            }}
          >
            <div
              className="post-avatar"
              style={{ width: "44px", height: "44px" }}
            >
              {user?.email?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: "14px" }}>
                {user?.email?.split("@")[0]}
              </div>
              <div style={{ color: "var(--gray-500)", fontSize: "14px" }}>
                Samajika User
              </div>
            </div>
          </div>
          <div
            style={{
              color: "var(--gray-500)",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            Suggested for you
          </div>
        </div>
      </div>
    </div>
  );
};
