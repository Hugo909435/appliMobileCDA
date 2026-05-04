import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const QUICK_ACTIONS = [
  { label: 'Rechercher\nun trajet',  icon: 'search-outline',     color: '#4f46e5', bgClass: 'bg-indigo-100', tab: 'Rechercher' },
  { label: 'Proposer\nun trajet',    icon: 'add-circle-outline', color: '#059669', bgClass: 'bg-emerald-100', tab: 'Publier'   },
];

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const firstName = user?.displayName?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'vous';

  return (
    <ScrollView className="flex-1 bg-slate-100">
      <View className="px-5 pt-14 pb-6 gap-6">

        {/* Header */}
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Bonjour, {firstName}</Text>
            <Text className="text-sm text-gray-500 mt-0.5">Où allez-vous aujourd'hui ?</Text>
          </View>
          <View className="w-11 h-11 rounded-full bg-indigo-100 items-center justify-center">
            <Ionicons name="person" size={20} color="#4f46e5" />
          </View>
        </View>

        {/* Accès rapides */}
        <View className="gap-2">
          <Text className="text-base font-bold text-gray-900">Accès rapides</Text>
          <View className="flex-row gap-3">
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.tab}
                className={`flex-1 ${action.bgClass} rounded-2xl p-5`}
                onPress={() => navigation.navigate(action.tab)}
                activeOpacity={0.8}
              >
                <Ionicons name={action.icon} size={28} color={action.color} />
                <Text className="text-sm font-bold mt-2.5 leading-5" style={{ color: action.color }}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </View>
    </ScrollView>
  );
}
