import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { auth } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!displayName.trim() || !email.trim()) { Alert.alert('Erreur', "Le nom et l'email ne peuvent pas être vides."); return; }
    setLoading(true);
    try {
      const u = auth.currentUser;
      if (displayName.trim() !== u.displayName) await u.updateProfile({ displayName: displayName.trim() });
      if (email.trim() !== u.email) await u.updateEmail(email.trim());
      setEditing(false);
      Alert.alert('Succès', 'Profil mis à jour.');
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: () => auth.signOut() },
    ]);
  };

  const initiale = (user?.displayName ?? user?.email ?? 'U').charAt(0).toUpperCase();

  return (
    <ScrollView className="flex-1 bg-slate-100">
      <View className="px-5 pt-14 pb-10 gap-4">

        {/* Avatar */}
        <View className="items-center mb-2">
          <View className="w-20 h-20 rounded-full bg-indigo-100 items-center justify-center">
            <Text className="text-3xl font-bold text-primary">{initiale}</Text>
          </View>
        </View>

        {/* Champs */}
        <View className="bg-white rounded-2xl px-4">
          <View className="py-4 gap-1">
            <Text className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Nom affiché</Text>
            {editing
              ? <TextInput className="text-base text-gray-900 border-b-2 border-primary pb-1" value={displayName} onChangeText={setDisplayName} autoCapitalize="words" />
              : <Text className="text-base font-medium text-gray-900">{user?.displayName || '—'}</Text>
            }
          </View>

          <View className="h-px bg-slate-100" />

          <View className="py-4 gap-1">
            <Text className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Email</Text>
            {editing
              ? <TextInput className="text-base text-gray-900 border-b-2 border-primary pb-1" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              : <Text className="text-base font-medium text-gray-900">{user?.email || '—'}</Text>
            }
          </View>
        </View>

        {/* Actions */}
        {editing ? (
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 border border-slate-300 rounded-2xl py-3.5 items-center" onPress={() => { setDisplayName(user?.displayName ?? ''); setEmail(user?.email ?? ''); setEditing(false); }} disabled={loading}>
              <Text className="text-sm font-semibold text-gray-500">Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-primary rounded-2xl py-3.5 items-center" onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color="white" /> : <Text className="text-sm font-bold text-white">Enregistrer</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity className="bg-primary rounded-2xl py-3.5 items-center" onPress={() => setEditing(true)}>
            <Text className="text-sm font-bold text-white">Modifier le profil</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity className="bg-red-50 rounded-2xl py-3.5 items-center" onPress={handleLogout}>
          <Text className="text-sm font-bold text-red-600">Se déconnecter</Text>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}
