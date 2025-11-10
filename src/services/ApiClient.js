// src/services/ApiClient.js
import axios from 'axios';

const ApiClient = axios.create({
  baseURL: 'http://localhost:5001', // ← Should point to json-server
  headers: {
    'Content-Type': 'application/json',
  },
});

let sessionId = null;

export const setSessionId = (id) => {
  sessionId = id;
  if (id) {
    ApiClient.defaults.headers.common['X-Session-ID'] = id;
  } else {
    delete ApiClient.defaults.headers.common['X-Session-ID'];
  }
};

export default ApiClient;