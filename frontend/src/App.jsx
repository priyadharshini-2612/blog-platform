import { useEffect, useState } from 'react';
import {
  loginUser,
  registerUser,
  getCurrentUser,
  fetchPosts,
  fetchPost,
  fetchMyPosts,
  createPost,
  updatePost,
  deletePost,
  fetchComments,
  addComment,
  deleteComment,
} from './api';

function App() {
  const [page, setPage] = useState('posts');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('blog-token') || '');
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState('');
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showMine, setShowMine] = useState(false);
  const [isEditingPost, setIsEditingPost] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem('blog-token', token);
    } else {
      localStorage.removeItem('blog-token');
    }
  }, [token]);

  useEffect(() => {
    if (token && !user) {
      loadCurrentUser();
    }
  }, [token]);

  useEffect(() => {
    if (page === 'posts') {
      loadPosts();
    }
  }, [pageNumber, searchTerm, showMine, page]);

  const loadCurrentUser = async () => {
    const data = await getCurrentUser(token);
    if (data?.id) {
      setUser(data);
    } else {
      setToken('');
      setUser(null);
    }
  };

  const loadPosts = async () => {
    if (showMine && token) {
      const data = await fetchMyPosts(token);
      setPosts(data?.posts || data || []);
      setTotalPosts(Array.isArray(data) ? data.length : data?.total || 0);
      return;
    }

    const data = await fetchPosts({ search: searchTerm, page: pageNumber, limit: 8 });
    setPosts(data?.posts || []);
    setTotalPosts(data?.total || 0);
  };

  const closeMessage = () => setMessage('');

  const handleRegister = async (event) => {
    event.preventDefault();
    const form = event.target;
    const userData = {
      name: form.name.value,
      email: form.email.value,
      password: form.password.value,
    };

    const data = await registerUser(userData);
    if (data?.token) {
      setToken(data.token);
      setUser(data.user);
      setPage('posts');
      setMessage('Registered successfully');
      loadPosts();
      form.reset();
    } else {
      setMessage(data?.message || 'Registration failed');
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    const form = event.target;
    const data = await loginUser({ email: form.email.value, password: form.password.value });
    if (data?.token) {
      setToken(data.token);
      setUser(data.user);
      setPage('posts');
      setMessage('Logged in successfully');
      loadPosts();
      form.reset();
    } else {
      setMessage(data?.message || 'Login failed');
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setPage('posts');
    setShowMine(false);
    setMessage('Logged out');
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();
    const title = event.target.title.value;
    const content = event.target.content.value;
    const data = await createPost({ title, content, token });
    if (data?._id) {
      setMessage('Post created');
      loadPosts();
      event.target.reset();
    } else {
      setMessage(data?.message || 'Unable to create post');
    }
  };

  const openPost = async (post) => {
    const data = await fetchPost(post._id);
    if (!data?._id) {
      setMessage(data?.message || 'Post not found');
      return;
    }

    setSelectedPost(data);
    setPage('post');
    setIsEditingPost(false);
    const commentsData = await fetchComments(post._id);
    setComments(commentsData || []);
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    const text = event.target.text.value;
    const data = await addComment({ postId: selectedPost._id, text, token });
    if (data?._id) {
      setMessage('Comment added');
      event.target.reset();
      openPost(selectedPost);
    } else {
      setMessage(data?.message || 'Unable to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    const data = await deleteComment({ commentId, token });
    if (data?.message === 'Comment deleted') {
      setMessage('Comment deleted');
      openPost(selectedPost);
    } else {
      setMessage(data?.message || 'Unable to delete comment');
    }
  };

  const handleDeletePost = async () => {
    if (!selectedPost) return;
    const data = await deletePost({ postId: selectedPost._id, token });
    if (data?.message === 'Post deleted') {
      setMessage('Post deleted');
      setPage('posts');
      loadPosts();
    } else {
      setMessage(data?.message || 'Unable to delete post');
    }
  };

  const handleEditPost = async (event) => {
    event.preventDefault();
    const title = event.target.title.value;
    const content = event.target.content.value;
    const data = await updatePost({ postId: selectedPost._id, title, content, token });
    if (data?._id) {
      setMessage('Post updated');
      setSelectedPost(data);
      setIsEditingPost(false);
      loadPosts();
    } else {
      setMessage(data?.message || 'Unable to update post');
    }
  };

  const canEditPost = selectedPost && user && selectedPost.author?._id === user.id;

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero-content">
          <div>
            <p className="eyebrow">Blog Platform</p>
            <h1>Create, share, and engage with stories that matter.</h1>
            <p className="hero-copy">
              Build a modern blogging system with authentication, post management, and rich community interaction.
            </p>
            <div className="hero-actions">
              <button onClick={() => setPage('posts')}>Explore Posts</button>
              {!user && <button className="ghost" onClick={() => setPage('register')}>Start Writing</button>}
            </div>
          </div>
          <div className="hero-panel">
            <div className="stats-card">
              <p className="stats-label">Active users</p>
              <h2>520+</h2>
            </div>
            <div className="stats-card">
              <p className="stats-label">Posts created</p>
              <h2>1,420+</h2>
            </div>
            <div className="stats-card">
              <p className="stats-label">Comments shared</p>
              <h2>3,125+</h2>
            </div>
          </div>
        </div>
        <nav className="top-nav">
          <strong>BlogDeck</strong>
          <div>
            <button onClick={() => { setPage('posts'); setShowMine(false); }}>Feed</button>
            {user && <button onClick={() => { setPage('posts'); setShowMine((value) => !value); }}>{showMine ? 'All Posts' : 'My Posts'}</button>}
            {!user && <button onClick={() => setPage('login')}>Login</button>}
            {!user && <button onClick={() => setPage('register')}>Register</button>}
            {user && <button onClick={handleLogout}>Logout</button>}
          </div>
        </nav>
      </header>

      <main>
        {message && (
          <div className="message" onClick={closeMessage}>
            {message} — click to dismiss
          </div>
        )}

        {page === 'register' && !user && (
          <section className="card form-card">
            <h2>Create your account</h2>
            <p>Create an account to publish posts, comment, and manage your blog content.</p>
            <form onSubmit={handleRegister}>
              <label>
                Name
                <input name="name" required />
              </label>
              <label>
                Email
                <input type="email" name="email" required />
              </label>
              <label>
                Password
                <input type="password" name="password" required />
              </label>
              <button type="submit">Register</button>
            </form>
          </section>
        )}

        {page === 'login' && !user && (
          <section className="card form-card">
            <h2>Welcome back</h2>
            <p>Sign in to access your posts, comments, and the full writing experience.</p>
            <form onSubmit={handleLogin}>
              <label>
                Email
                <input type="email" name="email" required />
              </label>
              <label>
                Password
                <input type="password" name="password" required />
              </label>
              <button type="submit">Login</button>
            </form>
          </section>
        )}

        {page === 'posts' && (
          <section className="content-grid">
            <div className="primary-column">
              <div className="card search-card">
                <div className="post-toolbar">
                  <input
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setPageNumber(1); }}
                    placeholder="Search posts by title or content"
                  />
                  <div className="pill-group">
                    <span className="pill">{showMine ? 'My Posts' : 'All Posts'}</span>
                    <span className="pill">{totalPosts} results</span>
                  </div>
                </div>
              </div>

              {user && !showMine && (
                <div className="card highlight-card">
                  <h3>Write a new story</h3>
                  <form onSubmit={handleCreatePost}>
                    <label>
                      Title
                      <input name="title" required />
                    </label>
                    <label>
                      Content
                      <textarea name="content" rows="4" required />
                    </label>
                    <button type="submit">Publish</button>
                  </form>
                </div>
              )}

              <div className="card posts-card">
                <div className="card-header">
                  <div>
                    <h2>{showMine ? 'My posts' : 'Latest posts'}</h2>
                    <p className="muted">Click any post to read details and join the discussion.</p>
                  </div>
                  <span className="badge">Trending</span>
                </div>
                {posts.length === 0 ? (
                  <p>No posts yet.</p>
                ) : (
                  <ul className="post-grid">
                    {posts.map((post) => (
                      <li key={post._id} className="post-card" onClick={() => openPost(post)}>
                        <div>
                          <strong>{post.title}</strong>
                          <p>{post.content.slice(0, 140)}...</p>
                        </div>
                        <small>
                          By {post.author?.name || 'Unknown'} • {new Date(post.createdAt).toLocaleDateString()}
                        </small>
                      </li>
                    ))}
                  </ul>
                )}
                {!showMine && totalPosts > 8 && (
                  <div className="pagination">
                    <button disabled={pageNumber <= 1} onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}>
                      Previous
                    </button>
                    <span>Page {pageNumber}</span>
                    <button disabled={pageNumber * 8 >= totalPosts} onClick={() => setPageNumber((prev) => prev + 1)}>
                      Next
                    </button>
                  </div>
                )}
              </div>
            </div>

            <aside className="secondary-column">
              <div className="card profile-card">
                <h3>{user ? `Hello, ${user.name}` : 'Welcome reader'}</h3>
                <p>{user ? 'Manage content and share your ideas.' : 'Sign in to create posts and join conversations.'}</p>
                {user ? (
                  <button onClick={() => setShowMine(true)}>View My Posts</button>
                ) : (
                  <button onClick={() => setPage('login')}>Login</button>
                )}
              </div>
              <div className="card tips-card">
                <h3>Pro tip</h3>
                <p>Use clear titles and short paragraphs so readers can scan your posts quickly.</p>
              </div>
            </aside>
          </section>
        )}

        {page === 'post' && selectedPost && (
          <section className="card detail-card">
            <button className="back-button" onClick={() => setPage('posts')}>← Back</button>
            <div className="post-header">
              <div>
                <h2>{selectedPost.title}</h2>
                <small>
                  By {selectedPost.author?.name} • {new Date(selectedPost.createdAt).toLocaleDateString()}
                </small>
              </div>
              {canEditPost && (
                <div className="post-controls">
                  <button onClick={() => setIsEditingPost((prev) => !prev)}>{isEditingPost ? 'Cancel' : 'Edit'}</button>
                  <button onClick={handleDeletePost}>Delete</button>
                </div>
              )}
            </div>

            {isEditingPost ? (
              <form className="edit-card" onSubmit={handleEditPost}>
                <label>
                  Title
                  <input name="title" defaultValue={selectedPost.title} required />
                </label>
                <label>
                  Content
                  <textarea name="content" rows="6" defaultValue={selectedPost.content} required />
                </label>
                <button type="submit">Save Changes</button>
              </form>
            ) : (
              <div className="post-body">
                <p>{selectedPost.content}</p>
              </div>
            )}

            <div className="comment-section">
              <h3>Comments</h3>
              {comments.length === 0 ? <p>No comments yet.</p> : (
                <ul className="comments-list">
                  {comments.map((comment) => (
                    <li key={comment._id} className="comment-card">
                      <div className="comment-row">
                        <strong>{comment.author?.name || 'User'}</strong>
                        {user?.id === comment.author?._id && (
                          <button className="inline-delete" onClick={() => handleDeleteComment(comment._id)}>
                            Delete
                          </button>
                        )}
                      </div>
                      <p>{comment.text}</p>
                    </li>
                  ))}
                </ul>
              )}

              {user ? (
                <form className="comment-form" onSubmit={handleAddComment}>
                  <label>
                    Add a comment
                    <textarea name="text" rows="3" required />
                  </label>
                  <button type="submit">Submit Comment</button>
                </form>
              ) : (
                <p>Login to add comments.</p>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
