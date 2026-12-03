import axios from 'axios';

const api = axios.create({
  baseURL: 'http://jsonplaceholder.typicode.com', // Replace with your API base URL
  timeout: 10000, // Set a timeout of 10 seconds
});

export default api;