import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { db, auth } from '../config/firebase';

function TripCard({ trip, navigation, onBook, booking }) {
  const hasCoords = trip.departureLat && trip.destinationLat;
  const seats = trip.seatsAvailable ?? 1;

  const openMap = () => {
    navigation.navigate('Map', {
      departureCoords: { latitude: trip.departureLat, longitude: trip.departureLng },
      arrivalCoords: { latitude: trip.destinationLat, longitude: trip.destinationLng },
      departureLabel: trip.departureLabel,
      destinationLabel: trip.destinationLabel,
    });
  };

  return (
    <View className="bg-white rounded-2xl p-4 mb-3">
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-base font-bold text-gray-900 flex-1">
          {trip.departureLabel} → {trip.destinationLabel}
        </Text>
        <View className="bg-indigo-50 border border-indigo-200 rounded-lg px-2.5 py-1 ml-2">
          <Text className="text-xs font-bold text-primary">{seats} place{seats > 1 ? 's' : ''}</Text>
        </View>
      </View>
      <View className="gap-1 mb-3">
        <Text className="text-sm text-gray-500">{trip.departureDateTime}</Text>
        <Text className="text-sm text-gray-500">{trip.driverName}</Text>
        {trip.description ? <Text className="text-sm text-gray-500">{trip.description}</Text> : null}
      </View>
      <View className="flex-row gap-2">
        {hasCoords && (
          <TouchableOpacity
            className="flex-1 bg-indigo-50 border border-indigo-200 rounded-xl py-2.5 items-center"
            onPress={openMap}
            activeOpacity={0.8}
          >
            <Text className="text-primary font-semibold text-sm">Voir sur la carte</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          className="flex-1 bg-primary rounded-xl py-2.5 items-center"
          onPress={() => onBook(trip)}
          disabled={booking}
          activeOpacity={0.85}
        >
          {booking
            ? <ActivityIndicator color="white" size="small" />
            : <Text className="text-white font-bold text-sm">Réserver</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function SearchTripsScreen({ navigation }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);
  const unsubscribeRef = useRef(null);

  const subscribe = (fromVal, toVal) => {
    if (unsubscribeRef.current) unsubscribeRef.current();
    setLoading(true);

    let query = db.collection('trips');
    if (fromVal) query = query.where('departureLabel', '==', fromVal.trim());
    if (toVal) query = query.where('destinationLabel', '==', toVal.trim());

    unsubscribeRef.current = query.onSnapshot(
      (snap) => {
        const trips = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((t) => (t.seatsAvailable ?? 1) > 0);
        setResults(trips);
        setLoading(false);
      },
      (e) => {
        Alert.alert('Erreur', e.message);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    subscribe('', '');
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  const handleSearch = () => {
    subscribe(from, to);
  };

  const handleBook = async (trip) => {
    const user = auth.currentUser;
    if (!user) { Alert.alert('Erreur', 'Vous devez être connecté.'); return; }
    if (trip.driverId === user.uid) { Alert.alert('Erreur', 'Vous ne pouvez pas réserver votre propre trajet.'); return; }

    setBookingId(trip.id);
    try {
      const tripRef = db.collection('trips').doc(trip.id);
      await db.runTransaction(async (transaction) => {
        const tripDoc = await transaction.get(tripRef);
        if (!tripDoc.exists) throw new Error("Ce trajet n'existe plus.");
        const available = tripDoc.data().seatsAvailable ?? 1;
        if (available <= 0) throw new Error('Plus aucune place disponible.');
        transaction.update(tripRef, { seatsAvailable: available - 1 });
        transaction.set(db.collection('bookings').doc(), {
          tripId: trip.id,
          userId: user.uid,
          createdAt: new Date(),
        });
      });
      Alert.alert('Réservation confirmée !', `Votre place sur le trajet ${trip.departureLabel} → ${trip.destinationLabel} a été réservée.`);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setBookingId(null);
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      <View className="px-5 pt-14 pb-4">
        <Text className="text-2xl font-bold text-gray-900">Rechercher</Text>
        <Text className="text-sm text-gray-500 mt-0.5 mb-4">Trouvez votre prochain trajet</Text>

        <View className="bg-white rounded-2xl p-4 gap-4">
          <View className="gap-1.5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ville de départ</Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              placeholder="Ex : Paris" placeholderTextColor="#9ca3af"
              value={from} onChangeText={setFrom}
            />
          </View>
          <View className="gap-1.5">
            <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Ville d'arrivée</Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              placeholder="Ex : Lyon" placeholderTextColor="#9ca3af"
              value={to} onChangeText={setTo}
            />
          </View>
          <TouchableOpacity className="bg-primary rounded-xl py-3.5 items-center" onPress={handleSearch} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-sm">Rechercher</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          ListHeaderComponent={<Text className="text-xs text-gray-400 mb-2">{results.length} trajet(s) disponible(s)</Text>}
          ListEmptyComponent={
            <View className="bg-white rounded-2xl p-8 items-center gap-2">
              <Text className="text-base font-semibold text-gray-700">Aucun trajet disponible</Text>
              <Text className="text-sm text-gray-400 text-center">Essayez d'autres villes ou publiez le vôtre !</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TripCard
              trip={item}
              navigation={navigation}
              onBook={handleBook}
              booking={bookingId === item.id}
            />
          )}
        />
      )}
    </View>
  );
}
