# MeloStream - Music Streaming Platform

MeloStream is a full-stack, responsive music streaming web application that allows users to discover music, play tracks seamlessly, and manage their favorite songs. Artists can also upload their own music to share with the community.

## 🎵 Features

- **Seamless Music Playback:** A persistent bottom audio player that continues playing music as you navigate through different pages. Includes volume control, seek bar, and play/pause functionality.
- **Discover Music:** Browse featured tracks and playlists curated for you on the home page.
- **Library Management:** Add tracks to your "Liked Songs" and manage private playlists.
- **Artist Dashboard:** Special roles for artists to seamlessly upload and publish their own audio tracks (MP3, WAV, etc.) to the platform.
- **Cloud Storage:** Audio files are securely uploaded and streamed via ImageKit cloud storage.
- **Authentication:** Secure user and artist authentication using JWT (JSON Web Tokens).

## 🛠️ Technology Stack

### Frontend
- **React.js & Vite:** Fast, modern frontend framework for a smooth single-page application experience.
- **Context API:** Global state management for continuous audio playback across routes.
- **Lucide React:** Beautiful, consistent iconography.
- **Vanilla CSS:** Custom-styled components with CSS variables for theming and dark mode aesthetics.

### Backend
- **Node.js & Express.js:** Robust server-side framework for handling RESTful API requests.
- **MongoDB & Mongoose:** NoSQL database for flexible data modeling of Users, Tracks, and Playlists.
- **ImageKit:** High-performance cloud storage and CDN for hosting audio files.
- **JWT (JSON Web Tokens):** For stateless, secure user authentication.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB connection string
- ImageKit account (for cloud storage)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Backend_Project
   ```

2. **Backend Setup:**
   ```bash
   cd Backend
   npm install
   ```
   Create a `.env` file in the `Backend` directory and add the following:
   ```env
   PORT=3000
   JWT_SECRET=your_jwt_secret
   IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
   MONGO_URI=your_mongodb_connection_string
   ```
   Start the backend server:
   ```bash
   npm run dev
   ```

3. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   ```
   Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

## 📁 Project Structure

- `/frontend` - Contains the React user interface, Context providers for the audio player, and API service wrappers.
- `/Backend` - Contains the Express server, MongoDB models, authentication routes, and ImageKit integration controllers.

## 💡 Usage

- **Listeners:** Create an account to start listening to demo tracks or music uploaded by artists. Click the heart icon to save tracks to your library.
- **Artists:** Register as an "artist" role to unlock the Upload feature. Upload your audio files in standard formats, and they will immediately be available in the public catalog.
