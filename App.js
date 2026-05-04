import './global.css';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchTripsScreen from './src/screens/SearchTripsScreen';
import CreateTripScreen from './src/screens/CreateTripScreen';
import MyTripsScreen from './src/screens/MyTripsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import TripMapScreen from './src/screens/TripMapScreen';

const TABS = [
  { name: 'Accueil',     label: 'Accueil',    icon: 'home-outline',        iconActive: 'home' },
  { name: 'Rechercher',  label: 'Rechercher', icon: 'search-outline',      iconActive: 'search' },
  { name: 'Publier',     label: 'Publier',    icon: 'add-circle-outline',  iconActive: 'add-circle' },
  { name: 'Mes trajets', label: 'Trajets',    icon: 'car-outline',         iconActive: 'car' },
  { name: 'Profil',      label: 'Profil',     icon: 'person-outline',      iconActive: 'person' },
];

const SCREENS = {
  Accueil:       HomeScreen,
  Rechercher:    SearchTripsScreen,
  Publier:       CreateTripScreen,
  'Mes trajets': MyTripsScreen,
  Profil:        ProfileScreen,
};

function MainApp() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('Accueil');
  const [mapParams, setMapParams] = useState(null);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-100">
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  if (!user) return <LoginScreen />;

  // Affiche la carte en plein écran (par-dessus les tabs)
  if (mapParams) {
    return (
      <TripMapScreen
        params={mapParams}
        onBack={() => setMapParams(null)}
      />
    );
  }

  const ActiveScreen = SCREENS[activeTab];
  const navigate = (screenName, params) => {
    if (screenName === 'Map') { setMapParams(params); return; }
    setActiveTab(screenName);
  };

  return (
    <View className="flex-1 bg-slate-100">
      <View className="flex-1">
        <ActiveScreen navigation={{ navigate }} />
      </View>

      {/* Tab bar */}
      <View
        className="flex-row bg-white border-t border-slate-100 pt-2 pb-6"
        style={{ shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 10 }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.name;
          return (
            <TouchableOpacity
              key={tab.name}
              className="flex-1 items-center justify-center gap-0.5 relative pt-1"
              onPress={() => setActiveTab(tab.name)}
              activeOpacity={0.7}
            >
              {isActive && (
                <View className="absolute top-0 w-6 h-0.5 rounded-full bg-primary" />
              )}
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={22}
                color={isActive ? '#4f46e5' : '#9ca3af'}
              />
              <Text className={`text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
