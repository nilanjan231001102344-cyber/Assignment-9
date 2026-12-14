import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchBlogs(keyword = '') {
  const params = keyword.trim() ? { q: keyword.trim() } : {};
  const response = await apiClient.get('/blogs', { params });
  return Array.isArray(response.data) ? response.data : [];
}

export async function createBlog(blogPayload) {
  const response = await apiClient.post('/blogs', blogPayload);
  return response.data;
}

export async function updateBlog(id, blogPayload) {
  const response = await apiClient.put(`/blogs/${id}`, blogPayload);
  return response.data;
}

export async function deleteBlog(id) {
  await apiClient.delete(`/blogs/${id}`);
  return id;
}
