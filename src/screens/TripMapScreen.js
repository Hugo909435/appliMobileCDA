import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

/**
 * Récupère l'itinéraire routier entre deux points via OSRM.
 * @returns {Promise<{latitude: number, longitude: number}[]>}
 */
async function fetchRoute(departure, arrival) {
  const url = `${OSRM_URL}/${departure.longitude},${departure.latitude};${arrival.longitude},${arrival.latitude}?overview=full&geometries=geojson`;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Erreur OSRM (${response.status})`);

  const data = await response.json();

  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error("Aucun itinéraire trouvé entre ces deux points.");
  }

  return data.routes[0].geometry.coordinates.map(([lon, lat]) => ({
    latitude: lat,
    longitude: lon,
  }));
}

/**
 * Calcule la région de la carte pour afficher les deux marqueurs.
 */
function computeRegion(departure, arrival) {
  const minLat = Math.min(departure.latitude, arrival.latitude);
  const maxLat = Math.max(departure.latitude, arrival.latitude);
  const minLon = Math.min(departure.longitude, arrival.longitude);
  const maxLon = Math.max(departure.longitude, arrival.longitude);

  const latDelta = (maxLat - minLat) * 1.6 || 0.05;
  const lonDelta = (maxLon - minLon) * 1.6 || 0.05;

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta: Math.max(latDelta, 0.05),
    longitudeDelta: Math.max(lonDelta, 0.05),
  };
}

export default function TripMapScreen({ params, onBack }) {
  const { departureCoords, arrivalCoords, departureLabel, destinationLabel } = params;

  const mapRef = useRef(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const region = computeRegion(departureCoords, arrivalCoords);

  useEffect(() => {
    fetchRoute(departureCoords, arrivalCoords)
      .then(setRouteCoords)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.8}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {departureLabel} → {destinationLabel}
          </Text>
          {!loading && !error && (
            <Text style={styles.headerSub}>Itinéraire routier</Text>
          )}
        </View>
      </View>

      {/* Carte */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        showsUserLocation
        showsCompass
        showsScale
      >
        {/* Marqueur départ */}
        <Marker
          coordinate={departureCoords}
          title="Départ"
          description={departureLabel}
          pinColor="#4f46e5"
        />

        {/* Marqueur arrivée */}
        <Marker
          coordinate={arrivalCoords}
          title="Arrivée"
          description={destinationLabel}
          pinColor="#059669"
        />

        {/* Tracé de l'itinéraire */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="#4f46e5"
            strokeWidth={4}
            lineDashPattern={undefined}
          />
        )}
      </MapView>

      {/* Overlay chargement */}
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={styles.overlayText}>Calcul de l'itinéraire...</Text>
        </View>
      )}

      {/* Overlay erreur */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Légende */}
      {!loading && !error && (
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#4f46e5' }]} />
            <Text style={styles.legendLabel}>{departureLabel}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#059669' }]} />
            <Text style={styles.legendLabel}>{destinationLabel}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingTop: 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  backArrow: { fontSize: 18, color: '#4f46e5', fontWeight: '700' },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a2e' },
  headerSub: { fontSize: 12, color: '#6b7280', marginTop: 1 },
  map: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  overlayText: { fontSize: 14, color: '#4f46e5', fontWeight: '600' },
  errorBanner: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    padding: 14,
  },
  errorText: { color: '#dc2626', fontSize: 13, fontWeight: '600', textAlign: 'center' },
  legend: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 13, fontWeight: '600', color: '#374151' },
});
