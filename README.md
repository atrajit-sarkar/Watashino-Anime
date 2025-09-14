# 私の Anime (Watashino Anime) 🎌

A comprehensive anime streaming platform with social features, built with modern web technologies and Firebase integration.

## 🌟 Features

### 🎬 Core Streaming Features
- **Video Streaming**: High-quality anime streaming with Google Drive integration
- **Episode Management**: Sequential episode navigation and progress tracking
- **Custom Video Player**: Built-in controls with time tracking and quality settings
- **Anime Library**: Extensive collection with search and filtering capabilities

### 👥 Social Features
- **Watch Parties**: Synchronized viewing with real-time chat
- **Friend System**: Add friends, send requests, and manage connections
- **Real-time Notifications**: Live updates for social interactions
- **Discussion Forums**: Episode discussions and community engagement
- **User Reviews**: Rate and review anime episodes

### 🎨 User Experience
- **Anime Avatar System**: Choose from 50+ anime character avatars
- **Dark/Light Theme**: Toggle between themes with smooth transitions
- **Analytics Dashboard**: Personal viewing statistics and achievements
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Anime-inspired Animations**: Character-specific effects and power-up animations

### 🔐 Authentication & Profile
- **Firebase Authentication**: Secure user registration and login
- **Profile Customization**: Personalized profiles with anime avatars
- **Watch History**: Track completed series and progress
- **Achievement System**: Unlock badges and milestones

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Firebase (Authentication & Firestore)
- **Video Hosting**: Google Drive integration
- **Styling**: Custom CSS with CSS Grid & Flexbox
- **Animations**: Custom keyframe animations with anime-inspired effects

## 📁 Project Structure

```
Watashino Anime/
├── index.html                 # Homepage with hero section and featured anime
├── blueprint.md              # Project specifications and requirements
├── test.html                 # Testing page for development
├── README.md                 # Project documentation
├── pages/                    # All application pages
│   ├── about.html           # About page with platform information
│   ├── animes.html          # Anime library and search
│   ├── profile.html         # User profile with analytics
│   ├── discover.html        # Social discovery and community
│   ├── anime-detail.html    # Individual anime streaming page
│   └── watch-party.html     # Synchronized watch parties
├── css/                     # Stylesheet modules
│   ├── style.css           # Main styles and layout
│   └── animations.css      # Anime-inspired animations and effects
└── js/                     # JavaScript modules
    ├── firebase-config.js  # Firebase configuration
    ├── auth.js            # Authentication management
    ├── main.js            # Core application logic
    ├── animations.js      # Animation controllers
    └── social.js          # Social features manager
```

## 🚀 Setup Instructions

### 1. Clone/Download the Project
```bash
git clone <repository-url>
cd "Watashino Anime"
```

### 2. Firebase Configuration
The project is pre-configured with Firebase credentials in `js/firebase-config.js`:
- Authentication enabled for email/password and Google
- Firestore database with collections for users, animes, and social data
- Real-time updates for notifications and chat

### 3. Local Development
Since this is a static web application, you can run it using:

**Option A: Live Server (Recommended)**
1. Install VS Code extension "Live Server"
2. Right-click on `index.html`
3. Select "Open with Live Server"

**Option B: Python HTTP Server**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Option C: Node.js HTTP Server**
```bash
npx http-server
```

### 4. Access the Application
Open your browser and navigate to:
- Live Server: `http://127.0.0.1:5500`
- Python/Node: `http://localhost:8000`

## 🎮 Usage Guide

### Getting Started
1. **Homepage**: Browse featured anime and trending content
2. **Sign Up**: Create an account using email or Google authentication
3. **Profile Setup**: Choose your anime avatar and customize your profile
4. **Explore**: Browse the anime library in the "Animes" section

### Watching Anime
1. **Select Anime**: Click on any anime from the library
2. **Episode Navigation**: Use the episode list to select episodes
3. **Video Controls**: Custom player with pause, seek, and quality controls
4. **Progress Tracking**: Your progress is automatically saved

### Social Features
1. **Add Friends**: Search for users in the "Discover" section
2. **Watch Parties**: Create or join synchronized viewing sessions
3. **Chat**: Real-time messaging during watch parties
4. **Discussions**: Participate in episode discussions and reviews

### Customization
1. **Theme Toggle**: Switch between dark and light themes
2. **Avatar Selection**: Choose from various anime character categories
3. **Profile Analytics**: View your watching statistics and achievements

## 🎨 Anime Effects & Animations

The platform features extensive anime-inspired animations:

### Character-Specific Effects
- **Naruto**: Chakra flow and running animations
- **Goku**: Energy aura and floating effects
- **Luffy**: Stretching and rubber animations
- **Tanjiro**: Water breathing effects
- **Ichigo**: Sword slash animations

### Element-Based Effects
- **Fire**: Flickering flame animations
- **Water**: Flowing water effects
- **Lightning**: Electric strike animations
- **Energy**: Power-up transformations

### Interactive Elements
- **Hover Effects**: Character-specific responses
- **Battle Scenes**: Flash effects and speed lines
- **Transformations**: Power-up sequences
- **Emotion Effects**: Excitement, anger, and sadness animations

## 🔧 Configuration

### Firebase Settings
Located in `js/firebase-config.js`:
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyBkwF5WhqOS2I7BmhNxPNj5YP_iG02MsBM",
    authDomain: "watashino-anime.firebaseapp.com",
    projectId: "watashino-anime",
    // ... other config
};
```

### Video Integration
Videos are hosted on Google Drive with direct streaming URLs:
- High-quality video streaming
- Episode-based organization
- Automatic progress tracking

## 📱 Responsive Design

The platform is fully responsive with breakpoints:
- **Desktop**: 1200px+ (Full feature set)
- **Tablet**: 768px-1199px (Optimized layout)
- **Mobile**: 320px-767px (Mobile-first design)

### Mobile Features
- Touch-friendly navigation
- Swipe gestures for episode navigation
- Optimized video player controls
- Collapsible menus and sections

## 🛡️ Security Features

- **Firebase Authentication**: Secure user management
- **Input Validation**: XSS protection on all user inputs
- **Secure Routes**: Protected pages for authenticated users
- **Data Encryption**: All data transmitted securely via HTTPS

## 🎯 Performance Optimizations

- **Lazy Loading**: Images and content loaded on demand
- **CSS Optimization**: Modular stylesheets for faster loading
- **JavaScript Modules**: Feature-based code splitting
- **Animation Performance**: GPU-accelerated animations
- **Responsive Images**: Optimized image sizes for different devices

## 🐛 Troubleshooting

### Common Issues

**Videos not loading:**
- Check Google Drive video URLs
- Verify internet connection
- Ensure Firebase configuration is correct

**Authentication errors:**
- Confirm Firebase project settings
- Check browser console for error messages
- Verify API keys are valid

**Animations not working:**
- Ensure `prefers-reduced-motion` is not enabled
- Check browser support for CSS animations
- Verify animations.css is loaded correctly

### Browser Support
- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+

## 🤝 Contributing

This project was built as a comprehensive anime streaming platform demonstration. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is for educational and demonstration purposes. All anime content rights belong to their respective owners.

## 🎊 Acknowledgments

- **Anime Communities**: For inspiration and content suggestions
- **Firebase**: For providing robust backend services
- **Font Awesome**: For the comprehensive icon library
- **Google Fonts**: For the beautiful Poppins font family

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure all dependencies are properly loaded
4. Verify Firebase configuration

---

**Made with ❤️ for anime lovers worldwide** 🌸

*"The world isn't perfect, but it's there for us trying the best it can. That's what makes it so damn beautiful."* - Roy Mustang