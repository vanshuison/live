import React, { useEffect, useState, useRef } from 'react';
import { AppScreen, User } from './types';
import { apiService } from './services/mockService';
import { MapScreen } from './screens/MapScreen';
import { FriendsScreen } from './screens/FriendsScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { SetupScreen } from './screens/AuthScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ChatListScreen } from './screens/ChatListScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AddFriendScreen } from './screens/AddFriendScreen';
import { Icon } from './components/Icon';

// Silent MP3 Data URI
const SILENT_AUDIO_URI = "data:audio/mpeg;base64,SUQzBAAAAAABEVRGMgAAABgAAAAUAAAALwAAAAAAAAAAAAAA//4QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//uQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD//////////////////////////////////////////////////////////////////wAAAAA=";

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.AUTH);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [friends, setFriends] = useState<User[]>([]);
  const [activeChatFriend, setActiveChatFriend] = useState<User | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const wakeLockRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // 1. Check Session on Load
  useEffect(() => {
    const user = apiService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setScreen(AppScreen.MAP);
      loadFriends(user.id);
    } else {
      setScreen(AppScreen.ONBOARDING);
    }
  }, []);

  // 2. Load Data Helper
  const loadFriends = (userId: string) => {
    const list = apiService.getFriends(userId);
    setFriends(list);
  };

  // 3. Periodic Updates (Simulating Realtime Socket)
  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(() => {
      // Refresh friend locations from DB
      const updatedFriends = apiService.getFriends(currentUser.id);
      
      // Only update state if data actually changed (deep comparison would be better, but simplified here)
      // For now, we just set it to ensure smooth map movement
      setFriends(updatedFriends);
    }, 2000);

    return () => clearInterval(interval);
  }, [currentUser]);

  // Theme Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Location Tracking
  useEffect(() => {
    if (!currentUser || !('geolocation' in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            heading: position.coords.heading || 0,
            speed: position.coords.speed || 0
        };
        
        // Update Local State
        setCurrentUser(prev => prev ? ({
          ...prev,
          location: {
            ...coords,
            lastUpdated: Date.now()
          }
        }) : null);

        // Update DB
        apiService.updateUserLocation(currentUser, coords);
      },
      (err) => console.warn(err),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [currentUser?.id]); // Only re-bind if ID changes (rare)

  // Handlers
  const handleAuthComplete = async (name: string, phone: string) => {
    const user = await apiService.loginOrRegister(name, phone);
    setCurrentUser(user);
    loadFriends(user.id);
    
    // Play audio to enable background
    if (audioRef.current) audioRef.current.play().catch(() => {});
    
    setScreen(AppScreen.MAP);
  };

  const handleLogout = () => {
    apiService.logout();
    setCurrentUser(null);
    setScreen(AppScreen.ONBOARDING);
  };

  const openChat = (friend: User) => {
    setActiveChatFriend(friend);
    setScreen(AppScreen.CHAT);
  };

  // Bottom Nav
  const BottomNav = () => {
    if ([AppScreen.ONBOARDING, AppScreen.AUTH, AppScreen.CHAT, AppScreen.NOTIFICATIONS, AppScreen.ADD_FRIEND].includes(screen)) return null;
    if (!currentUser) return null;

    return (
      <div className="absolute bottom-0 left-0 w-full bg-white/90 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 pb-safe pt-2 flex justify-around items-center z-[500]">
        <button 
          onClick={() => setScreen(AppScreen.MAP)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.MAP ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="Map" size={24} />
          <span className="text-[10px] font-medium">Map</span>
        </button>
        
        <button 
          onClick={() => setScreen(AppScreen.FRIENDS)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.FRIENDS ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="Users" size={24} />
          <span className="text-[10px] font-medium">Friends</span>
        </button>

        <button 
          onClick={() => setScreen(AppScreen.CHATS)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.CHATS ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
          <Icon name="MessageCircle" size={24} />
          <span className="text-[10px] font-medium">Chat</span>
        </button>

        <button 
          onClick={() => setScreen(AppScreen.PROFILE)}
          className={`p-3 flex flex-col items-center gap-1 w-16 transition-colors ${screen === AppScreen.PROFILE ? 'text-emerald-500' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
        >
           <div className={`w-6 h-6 rounded-full overflow-hidden border ${screen === AppScreen.PROFILE ? 'border-emerald-500' : 'border-transparent'}`}>
             <img src={currentUser.avatarUrl} alt="Me" className="w-full h-full object-cover" />
           </div>
          <span className="text-[10px] font-medium">Me</span>
        </button>
      </div>
    );
  };

  return (
    <div className="w-full h-[100dvh] relative bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden flex flex-col transition-colors duration-300">
      
      <audio ref={audioRef} loop playsInline muted={false} src={SILENT_AUDIO_URI} className="hidden" />

      <div className="flex-1 relative overflow-hidden">
        
        {screen === AppScreen.ONBOARDING && (
          <OnboardingScreen onComplete={() => setScreen(AppScreen.AUTH)} />
        )}

        {screen === AppScreen.AUTH && (
          <SetupScreen onComplete={handleAuthComplete} />
        )}

        {currentUser && (
          <>
            {screen === AppScreen.MAP && (
              <MapScreen 
                currentUser={currentUser} 
                friends={friends} 
                onOpenChat={openChat}
                onOpenNotifications={() => setScreen(AppScreen.NOTIFICATIONS)}
                isDarkMode={isDarkMode}
              />
            )}
            
            {screen === AppScreen.FRIENDS && (
              <FriendsScreen 
                friends={friends} 
                onAddFriend={() => setScreen(AppScreen.ADD_FRIEND)}
              />
            )}

            {screen === AppScreen.CHATS && (
              <ChatListScreen 
                friends={friends} 
                onOpenChat={openChat} 
                currentUserId={currentUser.id}
              />
            )}
            
            {screen === AppScreen.PROFILE && (
              <ProfileScreen 
                user={currentUser} 
                onToggleSharing={() => setCurrentUser({...currentUser, isSharing: !currentUser.isSharing})}
                isDarkMode={isDarkMode}
                onToggleTheme={toggleTheme}
                onLogout={handleLogout}
              />
            )}

            {screen === AppScreen.CHAT && activeChatFriend && (
              <ChatScreen 
                currentUser={currentUser}
                friend={activeChatFriend} 
                onBack={() => {
                    setActiveChatFriend(null);
                    setScreen(AppScreen.CHATS);
                }} 
              />
            )}

            {screen === AppScreen.NOTIFICATIONS && (
              <NotificationsScreen onBack={() => setScreen(AppScreen.MAP)} />
            )}

            {screen === AppScreen.ADD_FRIEND && (
              <AddFriendScreen 
                currentUserId={currentUser.id}
                onBack={() => setScreen(AppScreen.FRIENDS)} 
              />
            )}
          </>
        )}

      </div>

      <BottomNav />
    </div>
  );
};

export default App;