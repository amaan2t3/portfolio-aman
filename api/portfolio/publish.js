import { vercelHandler } from '../../server/vercelHandler.js';

// Keep publishing as an explicit Vercel function route. This prevents a
// frontend SPA fallback from serving index.html for /api/portfolio/publish.
export default vercelHandler;
