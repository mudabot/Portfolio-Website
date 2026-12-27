/* Site settings. Change PORTFOLIO_API_BASE when the API is deployed
   (for example "https://your-api.onrender.com"). Local default below. */
const __isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
window.PORTFOLIO_API_BASE = window.PORTFOLIO_API_BASE || (__isLocal ? "http://127.0.0.1:8000" : "");
