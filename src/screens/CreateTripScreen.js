import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { db, auth } from '../config/firebase';
import { geocodeCity } from '../utils/geocode';

function CityInput({ value, onChangeText, placeholder }) {
  const [suggestions, setSuggestions] = useState([]);
  const debounceRef = useRef(null);

  const fetchSuggestions = (text) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (text.length < 2) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&format=json&limit=5&addressdetails=1`,
          { headers: { 'User-Agent': 'RocRocCar/1.0 (mobile app)' } }
        );
        const data = await res.json();
        setSuggestions(
          data.map((item) => ({
            display: item.display_name,
            value: item.address?.city || item.address?.town || item.address?.village || item.address?.municipality || item.name,
          }))
        );
      } catch (_) {
        setSuggestions([]);
      }
    }, 400);
  };

  const handleChange = (text) => {
    onChangeText(text);
    fetchSuggestions(text);
  };

  const handleSelect = (item) => {
    onChangeText(item.value);
    setSuggestions([]);
  };

  return (
    <View>
      <TextInput
        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900"
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        value={value}
        onChangeText={handleChange}
      />
      {suggestions.length > 0 && (
        <View className="bg-white border border-slate-200 rounded-xl mt-1 overflow-hidden">
          {suggestions.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`px-4 py-3 ${index < suggestions.length - 1 ? 'border-b border-slate-100' : ''}`}
              onPress={() => handleSelect(item)}
              activeOpacity={0.7}
            >
              <Text className="text-sm text-gray-800" numberOfLines={1}>{item.display}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

export default function CreateTripScreen({ navigation }) {
  const [departureLabel, setDepartureLabel] = useState('');
  const [destinationLabel, setDestinationLabel] = useState('');
  const [departureDate, setDepartureDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(false);
  const [lastTrip, setLastTrip] = useState(null);

  const onDateChange = (event, selected) => {
    setShowDatePicker(false);
    if (event.type === 'dismissed') return;
    const date = selected ?? departureDate;
    setDepartureDate(date);
    if (Platform.OS === 'android') setShowTimePicker(true);
  };

  const onTimeChange = (event, selected) => {
    setShowTimePicker(false);
    if (event.type === 'dismissed') return;
    setDepartureDate(selected ?? departureDate);
  };

  const handleSubmit = async () => {
    if (!departureLabel.trim() || !destinationLabel.trim()) {
      Alert.alert('Champs manquants', "Veuillez remplir la ville de départ et d'arrivée.");
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Erreur', 'Vous devez être connecté pour publier un trajet.');
      return;
    }

    setLoading(true);
    try {
      const [departureCoords, arrivalCoords] = await Promise.all([
        geocodeCity(departureLabel.trim()),
        geocodeCity(destinationLabel.trim()),
      ]);

      const tripData = {
        driverId: user.uid,
        driverName: user.displayName ?? user.email.split('@')[0],
        departureLabel: departureLabel.trim(),
        destinationLabel: destinationLabel.trim(),
        departureDateTime: departureDate.toLocaleDateString('fr-FR', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        }),
        departureLat: departureCoords.latitude,
        departureLng: departureCoords.longitude,
        destinationLat: arrivalCoords.latitude,
        destinationLng: arrivalCoords.longitude,
        seatsTotal: seats,
        seatsAvailable: seats,
        createdAt: new Date(),
      };

      await db.collection('trips').add(tripData);

      setLastTrip({
        departureLabel: departureLabel.trim(),
        destinationLabel: destinationLabel.trim(),
        departureCoords,
        arrivalCoords,
      });

      setDepartureLabel('');
      setDestinationLabel('');
      setDepartureDate(new Date());
      setSeats(1);

      Alert.alert('Trajet publié !', 'Votre trajet est visible par tous les voyageurs.');
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  };

  const openMap = () => {
    if (!lastTrip) return;
    navigation.navigate('Map', {
      departureCoords: lastTrip.departureCoords,
      arrivalCoords: lastTrip.arrivalCoords,
      departureLabel: lastTrip.departureLabel,
      destinationLabel: lastTrip.destinationLabel,
    });
  };

  return (
    <ScrollView className="flex-1 bg-slate-100" keyboardShouldPersistTaps="handled">
      <View className="px-5 pt-14 pb-10 gap-4">

        <View>
          <Text className="text-2xl font-bold text-gray-900">Publier un trajet</Text>
          <Text className="text-sm text-gray-500 mt-0.5">Partagez votre route avec d'autres voyageurs</Text>
        </View>

        <View className="bg-white rounded-2xl p-4 gap-4">
          <Text className="text-xs font-bold text-primary uppercase tracking-widest">Itinéraire</Text>

          <View className="gap-1.5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ville de départ *</Text>
            <CityInput placeholder="Ex : Paris" value={departureLabel} onChangeText={setDepartureLabel} />
          </View>

          <View className="gap-1.5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ville d'arrivée *</Text>
            <CityInput placeholder="Ex : Lyon" value={destinationLabel} onChangeText={setDestinationLabel} />
          </View>
        </View>

        <View className="bg-white rounded-2xl p-4 gap-4">
          <Text className="text-xs font-bold text-primary uppercase tracking-widest">Date & Heure</Text>

          <View className="flex-row gap-2">
            <TouchableOpacity className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" onPress={() => setShowDatePicker(true)} activeOpacity={0.8}>
              <Text className="text-xs text-gray-400 mb-0.5">Date</Text>
              <Text className="text-sm text-gray-900">
                {departureDate.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3" onPress={() => setShowTimePicker(true)} activeOpacity={0.8}>
              <Text className="text-xs text-gray-400 mb-0.5">Heure</Text>
              <Text className="text-sm text-gray-900">
                {departureDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={departureDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              minimumDate={new Date()}
              onChange={onDateChange}
              locale="fr-FR"
            />
          )}
          {showTimePicker && (
            <DateTimePicker
              value={departureDate}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={onTimeChange}
              locale="fr-FR"
            />
          )}
        </View>

        <View className="bg-white rounded-2xl p-4 gap-4">
          <Text className="text-xs font-bold text-primary uppercase tracking-widest">Places disponibles</Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-gray-700">Nombre de places</Text>
            <View className="flex-row items-center gap-4">
              <TouchableOpacity
                className="w-9 h-9 bg-slate-100 rounded-full items-center justify-center"
                onPress={() => setSeats((s) => Math.max(1, s - 1))}
                activeOpacity={0.8}
              >
                <Text className="text-lg font-bold text-gray-700">−</Text>
              </TouchableOpacity>
              <Text className="text-lg font-bold text-gray-900 w-6 text-center">{seats}</Text>
              <TouchableOpacity
                className="w-9 h-9 bg-slate-100 rounded-full items-center justify-center"
                onPress={() => setSeats((s) => Math.min(8, s + 1))}
                activeOpacity={0.8}
              >
                <Text className="text-lg font-bold text-gray-700">+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity className="bg-primary rounded-2xl py-4 items-center" onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
          {loading
            ? <ActivityIndicator color="white" />
            : <Text className="text-white font-bold text-base">Publier le trajet</Text>
          }
        </TouchableOpacity>

        {lastTrip && (
          <TouchableOpacity className="bg-white border border-primary rounded-2xl py-4 items-center" onPress={openMap} activeOpacity={0.85}>
            <Text className="text-primary font-bold text-base">Voir sur la carte</Text>
          </TouchableOpacity>
        )}

      </View>
    </ScrollView>
  );
}
