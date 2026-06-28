# Blog Platform

A simple full-stack blog platform with user registration, authentication, post creation, and comments.

## Backend Setup

1. Open a terminal in `backend/`
2. Run `npm install`
3. Create a `.env` file with:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/blog-platform
   JWT_SECRET=your_secret_here
   PORT=5000
   ```
4. Start the API:
   ```bash
   npm run dev
   ```

## Frontend Setup

1. Open a terminal in `frontend/`
2. Run `npm install`
3. Start the app:
   ```bash
   npm run dev
   ```

## Advanced Features Included

- User registration and login with JWT authentication
- Current user retrieval and auth persistence
- Create, edit, and delete posts for the logged-in author
- Search and pagination of posts
- View comments and add comments on posts
- Delete your own comments
- View only your own posts with "My Posts"

## Notes

- Backend runs on `http://localhost:5000`
- Frontend runs on `http://localhost:5173`
- If you need a custom backend URL, set `VITE_API_URL` in `frontend/.env`
