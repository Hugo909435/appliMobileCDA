/**
 * Convertit un nom de ville en coordonnées GPS via l'API Nominatim (OpenStreetMap).
 * @param {string} city
 * @returns {Promise<{latitude: number, longitude: number}>}
 */
export async function geocodeCity(city) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;

  const response = await fetch(url, {
    headers: { 'User-Agent': 'RocRocCar/1.0 (mobile app)' },
  });

  if (!response.ok) {
    throw new Error(`Erreur réseau lors du géocodage (${response.status})`);
  }

  const data = await response.json();

  if (!data || data.length === 0) {
    throw new Error(`Ville introuvable : "${city}"`);
  }

  return {
    latitude: parseFloat(data[0].lat),
    longitude: parseFloat(data[0].lon),
  };
}
