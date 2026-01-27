import axios from "axios";

export const searchPlaces = async (query) => {
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
    query
  )}&key=${process.env.GOOGLE_API_KEY}`;

  const response = await axios.get(url);
  const data = await response.json();

  return data.results.map((place) => ({
    place_id: place.place_id,
    name: place.name,
    address: place.formatted_address,
    rating: place.rating,
  }));
};
