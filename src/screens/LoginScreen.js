import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { auth } from '../config/firebase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) { Alert.alert('Erreur', 'Veuillez remplir tous les champs.'); return; }
    setLoading(true);
    try {
      if (isRegister) await auth.createUserWithEmailAndPassword(email, password);
      else await auth.signInWithEmailAndPassword(email, password);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View className="flex-1 bg-slate-100 items-center justify-center px-6">

        <View className="items-center mb-8">
          <Text className="text-3xl font-extrabold text-primary tracking-tight">RocRocCar</Text>
          <Text className="text-sm text-gray-500 mt-1">Covoiturage simple et rapide</Text>

        </View>

        <View className="w-full bg-white rounded-2xl p-6 shadow-sm">
          <Text className="text-xl font-bold text-gray-900 text-center mb-5">
            {isRegister ? 'Créer un compte' : 'Connexion'}
          </Text>

          <TextInput
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-3"
            placeholder="Email"
            placeholderTextColor="#9ca3af"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4"
            placeholder="Mot de passe"
            placeholderTextColor="#9ca3af"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity
            className="bg-primary rounded-xl py-3.5 items-center"
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="white" />
              : <Text className="text-white font-bold text-base">{isRegister ? "S'inscrire" : 'Se connecter'}</Text>
            }
          </TouchableOpacity>
        </View>

        <TouchableOpacity className="mt-5" onPress={() => setIsRegister(!isRegister)}>
          <Text className="text-primary text-sm font-medium">
            {isRegister ? 'Déjà un compte ? Se connecter' : "Pas de compte ? S'inscrire"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-3 bg-slate-200 rounded-xl py-3 px-6 items-center"
          onPress={() => { setEmail('test@example.com'); setPassword('password'); }}
          activeOpacity={0.8}
        >
          <Text className="text-slate-600 text-xs font-semibold">Connexion rapide (test)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-2 bg-slate-200 rounded-xl py-3 px-6 items-center"
          onPress={() => { setEmail('test2@example.com'); setPassword('password'); }}
          activeOpacity={0.8}
        >
          <Text className="text-slate-600 text-xs font-semibold">Connexion rapide (test2)</Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}
