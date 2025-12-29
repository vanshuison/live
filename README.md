# LiveCircle

LiveCircle is a real-time location sharing and safety application designed for friends and family. It allows users to view each other's live location, battery status, and chat in real-time, all within a privacy-focused interface.

## Features

- 📍 **Real-time Location Tracking**: View friends' locations on an interactive map.
- 💬 **Live Chat**: Integrated messaging with typing indicators, read receipts, and date grouping.
- 🔋 **Battery Monitoring**: See your friends' battery levels to know if their phone is about to die.
- 🤖 **Gemini AI Integration**: Use the "Ask Gemini Map AI" feature to find places and get location-based recommendations.
- 🌗 **Dark Mode**: Fully supported dark and light themes.
- 🔒 **Privacy Controls**: Toggle location sharing on/off instantly.

## Tech Stack

- **Frontend**: React 19, Tailwind CSS
- **Maps**: Leaflet, React-Leaflet
- **AI**: Google Gemini API (via `@google/genai`)
- **Icons**: Lucide React
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

You need a Google GenAI API Key to use the AI search features.

### Setup

1.  Clone the repository:
    ```bash
    git clone https://github.com/fightbackff-oss/Live-Circles.git
    ```
2.  Create a `.env` file in the root directory based on `.env.example`:
    ```bash
    cp .env.example .env
    ```
3.  Add your API key to the `.env` file:
    ```
    API_KEY=your_google_api_key_here
    ```
4.  Install dependencies (if running locally with a bundler) or open in your compatible development environment.

## License

MIT
