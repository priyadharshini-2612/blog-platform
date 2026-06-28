const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const handleResponse = async (response) => {
  try {
    const data = await response.json();
    if (!response.ok) {
      return data;
    }
    return data;
  } catch (error) {
    return { message: 'Network error' };
  }
};

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

export const registerUser = (payload) =>
  fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const loginUser = (payload) =>
  fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const getCurrentUser = (token) =>
  fetch(`${API_URL}/auth/me`, {
    headers: authHeaders(token),
  }).then(handleResponse);

export const fetchPosts = ({ search = '', page = 1, limit = 8 } = {}) =>
  fetch(`${API_URL}/posts?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`).then(handleResponse);

export const fetchPost = (postId) =>
  fetch(`${API_URL}/posts/${postId}`).then(handleResponse);

export const fetchMyPosts = (token) =>
  fetch(`${API_URL}/posts/mine`, {
    headers: authHeaders(token),
  }).then(handleResponse);

export const createPost = ({ title, content, token }) =>
  fetch(`${API_URL}/posts`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ title, content }),
  }).then(handleResponse);

export const updatePost = ({ postId, title, content, token }) =>
  fetch(`${API_URL}/posts/${postId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ title, content }),
  }).then(handleResponse);

export const deletePost = ({ postId, token }) =>
  fetch(`${API_URL}/posts/${postId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  }).then(handleResponse);

export const fetchComments = (postId) =>
  fetch(`${API_URL}/posts/${postId}/comments`).then(handleResponse);

export const addComment = ({ postId, text, token }) =>
  fetch(`${API_URL}/posts/${postId}/comments`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ text }),
  }).then(handleResponse);

export const deleteComment = ({ commentId, token }) =>
  fetch(`${API_URL}/comments/${commentId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  }).then(handleResponse);
