const axios = require('axios');

// Search GMB (server-side Places API)
 exports.searchGMB = async (req, res) => {
 const { input } = req.query;
 
   if (!input) {
       return res.status(400).json({ error: 'Input text is required' });
   }
 
   try {
       // We use the "Place Autocomplete" endpoint
       const response = await axios.get('https://maps.googleapis.com/maps/api/place/autocomplete/json', {
           params: {
               input: input,
               key: process.env.GOOGLE_API_KEY,
               // Optional: Restrict results to specific types (e.g., cities, addresses)
               types: 'establishment',
               // Optional: Restrict to a specific country (e.g., US)
               // components: 'country:us' 
           }
       });
 
       // Send back only the predictions list
       res.json(response.data);
 
   } catch (error) {
       console.log('Google API Error:', error.message);
       res.status(500).json({ error: 'Failed to fetch places' });
   }
};

