import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { db, auth } from '../config/firebase';

const TABS = ['Conducteur', 'Passager'];

function TripCard({ trip, navigation }) {
  const hasCoords = trip.departureLat && trip.destinationLat;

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
        {trip.seatsAvailable !== undefined && (
          <View className="bg-indigo-50 border border-indigo-200 rounded-lg px-2.5 py-1 ml-2">
            <Text className="text-xs font-bold text-primary">
              {trip.seatsAvailable} place{trip.seatsAvailable > 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </View>
      <Text className="text-sm text-gray-500 mb-3">{trip.departureDateTime}</Text>
      {hasCoords && (
        <TouchableOpacity
          className="bg-indigo-50 border border-indigo-200 rounded-xl py-2.5 items-center"
          onPress={openMap}
          activeOpacity={0.8}
        >
          <Text className="text-primary font-semibold text-sm">Voir sur la carte</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function MyTripsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState(0);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    setTrips([]);

    if (activeTab === 0) {
      const unsub = db.collection('trips')
        .where('driverId', '==', user.uid)
        .onSnapshot(
          (snap) => {
            setTrips(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoading(false);
          },
          (e) => { Alert.alert('Erreur', e.message); setLoading(false); }
        );
      return unsub;
    } else {
      const unsub = db.collection('bookings')
        .where('userId', '==', user.uid)
        .onSnapshot(
          async (snap) => {
            if (snap.empty) { setTrips([]); setLoading(false); return; }
            const tripIds = snap.docs.map((d) => d.data().tripId);
            try {
              const tripDocs = await Promise.all(
                tripIds.map((id) => db.collection('trips').doc(id).get())
              );
              setTrips(tripDocs.filter((d) => d.exists).map((d) => ({ id: d.id, ...d.data() })));
            } catch (e) {
              Alert.alert('Erreur', e.message);
            } finally {
              setLoading(false);
            }
          },
          (e) => { Alert.alert('Erreur', e.message); setLoading(false); }
        );
      return unsub;
    }
  }, [activeTab]);

  return (
    <View className="flex-1 bg-slate-100">
      <View className="px-5 pt-14 pb-4">
        <Text className="text-2xl font-bold text-gray-900">Mes trajets</Text>
        <Text className="text-sm text-gray-500 mt-0.5 mb-4">Gérez vos trajets publiés et réservés</Text>

        <View className="flex-row bg-indigo-100 rounded-xl p-1 gap-1">
          {TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab}
              className={`flex-1 py-2 rounded-lg items-center ${activeTab === i ? 'bg-primary' : ''}`}
              onPress={() => setActiveTab(i)}
              activeOpacity={0.8}
            >
              <Text className={`text-sm font-bold ${activeTab === i ? 'text-white' : 'text-primary'}`}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          ListEmptyComponent={
            <View className="bg-white rounded-2xl p-8 items-center gap-2">
              <Text className="text-base font-semibold text-gray-700">Aucun trajet</Text>
              <Text className="text-sm text-gray-400 text-center">
                {activeTab === 0
                  ? "Vous n'avez pas encore publié de trajet."
                  : "Vous n'avez pas encore de réservation."}
              </Text>
            </View>
          }
          renderItem={({ item }) => <TripCard trip={item} navigation={navigation} />}
        />
      )}
    </View>
  );
}
