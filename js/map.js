// Duck, NC Family Vacation — interactive map (Leaflet + OpenStreetMap)
// Pins are approximate; each popup links to a Google Maps text search so
// directions always resolve to the real place even if a pin is a little off.

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('map')) return;

  const home = { lat: 36.1650, lng: -75.7540 };

  const map = L.map('map', { scrollWheelZoom: false }).setView([36.20, -75.77], 11);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const icons = {
    home:   makeIcon('#22424f', '\u{1F3E0}'),
    food:   makeIcon('#d97a5f', '\u{1F374}'),
    play:   makeIcon('#3c7a89', '\u{1F3D6}'),
    sight:  makeIcon('#8a6522', '\u{1F441}'),
    beach:  makeIcon('#2a5b67', '\u{1F30A}')
  };

  function makeIcon(color, emoji) {
    return L.divIcon({
      className: 'duck-pin',
      html: `<div style="background:${color};width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.35);border:2px solid #fff;">
               <span style="transform:rotate(45deg);font-size:15px;">${emoji}</span>
             </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 29],
      popupAnchor: [0, -28]
    });
  }

  function gmaps(query) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  }

  function popupHTML(name, blurb, query) {
    return `<b>${name}</b><br>${blurb}<br><a href="${gmaps(query)}" target="_blank" rel="noopener">Get directions →</a>`;
  }

  // Group per category so checkboxes can toggle them
  const groups = {
    home: L.layerGroup().addTo(map),
    beach: L.layerGroup().addTo(map),
    food: L.layerGroup().addTo(map),
    play: L.layerGroup().addTo(map),
    sight: L.layerGroup().addTo(map)
  };

  const places = [
    // Home
    { cat: 'home', lat: 36.1650, lng: -75.7540, name: 'The House', blurb: '1398 Duck Road, Duck, NC 27949 — home base for the week.', q: '1398 Duck Road, Duck, NC 27949' },

    // Beach & water
    { cat: 'beach', lat: 36.1663, lng: -75.7555, name: 'Duck Town Park & Boardwalk', blurb: 'Soundfront park, playground, and a 3/4-mile boardwalk — great for sunset.', q: 'Duck Town Park, Duck NC' },
    { cat: 'beach', lat: 36.1600, lng: -75.7480, name: 'Duck Beach Access', blurb: 'Public oceanfront access with parking, close to the house.', q: 'Duck NC public beach access' },
    { cat: 'beach', lat: 36.1735, lng: -75.7565, name: 'Kitty Hawk Kites — Duck', blurb: 'Kayak, paddleboard & bike rentals; lessons on the sound.', q: 'Kitty Hawk Kites Duck NC' },
    { cat: 'beach', lat: 35.9585, lng: -75.6284, name: "Jockey's Ridge State Park", blurb: 'Largest natural sand dune on the East Coast — sandboarding, kites, epic sunsets. ~35 min.', q: "Jockey's Ridge State Park, Nags Head NC" },
    { cat: 'beach', lat: 35.9124, lng: -75.5901, name: "Jennette's Pier", blurb: 'Fishing pier with an aquarium-run nature center. ~35 min.', q: "Jennette's Pier, Nags Head NC" },

    // Sights / activities
    { cat: 'sight', lat: 36.3762, lng: -75.8347, name: 'Currituck Beach Lighthouse', blurb: 'Climb 220 steps for the view. ~25 min north in Corolla.', q: 'Currituck Beach Lighthouse, Corolla NC' },
    { cat: 'sight', lat: 36.3765, lng: -75.8340, name: 'Whalehead Club', blurb: '1920s waterfowl-hunting mansion, tours available. Corolla.', q: 'Whalehead Club, Corolla NC' },
    { cat: 'sight', lat: 36.3745, lng: -75.8330, name: 'OBX Center for Wildlife Education', blurb: 'Free exhibits on Outer Banks wildlife — good rainy-day stop.', q: 'Outer Banks Center for Wildlife Education, Corolla NC' },
    { cat: 'sight', lat: 36.4300, lng: -75.8500, name: 'Corolla Wild Horse Tours', blurb: '4x4 beach tour to see the wild Spanish Mustangs. Book ahead in August.', q: 'Corolla Wild Horse Tour, Corolla NC' },
    { cat: 'sight', lat: 36.0142, lng: -75.6685, name: 'Wright Brothers National Memorial', blurb: 'Where the first flight happened. ~30 min in Kill Devil Hills.', q: 'Wright Brothers National Memorial, Kill Devil Hills NC' },
    { cat: 'sight', lat: 35.9101, lng: -75.7166, name: 'Elizabethan Gardens', blurb: 'Beautiful gardens on Roanoke Island. ~45 min.', q: 'Elizabethan Gardens, Manteo NC' },
    { cat: 'sight', lat: 35.9057, lng: -75.6976, name: 'NC Aquarium on Roanoke Island', blurb: 'Sea turtles, sharks & touch tanks. ~45 min.', q: 'North Carolina Aquarium on Roanoke Island' },

    // Play / rainy-day / fun
    { cat: 'play', lat: 36.1665, lng: -75.7557, name: "Duck's Cottage", blurb: 'Coffee, books & a cozy porch right on the boardwalk.', q: "Duck's Cottage, Duck NC" },
    { cat: 'play', lat: 36.1590, lng: -75.7515, name: 'Scarborough Faire & Lane', blurb: 'Shops, ice cream, and browsing in the middle of town.', q: 'Scarborough Faire Duck NC' },
    { cat: 'play', lat: 36.0280, lng: -75.6720, name: 'Mini Golf & Arcades (Kill Devil Hills)', blurb: 'A cluster of family mini-golf courses and go-karts. ~30 min.', q: 'mini golf Kill Devil Hills NC' },

    // Food
    { cat: 'food', lat: 36.1740, lng: -75.7550, name: 'Duck Donuts (Original)', blurb: 'The one that started it all — made-to-order donuts.', q: 'Duck Donuts, Duck NC' },
    { cat: 'food', lat: 36.1745, lng: -75.7560, name: 'The Paper Canoe', blurb: 'Waterfront, upscale coastal — good pick for the anniversary dinner.', q: 'The Paper Canoe, Duck NC' },
    { cat: 'food', lat: 36.1520, lng: -75.7490, name: 'Aqua Restaurant & Spa', blurb: 'Sound-side dining with a view, also has a spa if anyone needs a break.', q: 'Aqua Restaurant, Duck NC' },
    { cat: 'food', lat: 36.1650, lng: -75.7542, name: 'Duck Deli', blurb: 'Casual sandwiches & pizza, easy with kids.', q: 'Duck Deli, Duck NC' },
    { cat: 'food', lat: 36.1560, lng: -75.7500, name: 'N.C. Coast Grill & Bar', blurb: 'Local seafood, laid-back patio.', q: 'NC Coast Grill and Bar, Duck NC' },
    { cat: 'food', lat: 36.1655, lng: -75.7538, name: 'Roadside Bar & Grill', blurb: 'Burgers, wings, sports on TV — good low-key group dinner.', q: 'Roadside Bar and Grill, Duck NC' },
    { cat: 'food', lat: 36.0630, lng: -75.7060, name: "John's Drive-In", blurb: 'Famous milkshakes and fish baskets. Kitty Hawk, ~15 min.', q: "John's Drive-In, Kitty Hawk NC" },
    { cat: 'food', lat: 36.3790, lng: -75.8290, name: 'Corolla Village BBQ', blurb: 'Casual BBQ near the lighthouse. ~25 min.', q: 'Corolla Village BBQ, Corolla NC' },
    { cat: 'food', lat: 35.9430, lng: -75.6480, name: "Basnight's Lone Cedar Cafe", blurb: 'Local seafood institution, family-owned. ~40 min in Nags Head.', q: "Basnight's Lone Cedar Cafe, Nags Head NC" },
  ];

  places.forEach(p => {
    const marker = L.marker([p.lat, p.lng], { icon: icons[p.cat] });
    marker.bindPopup(popupHTML(p.name, p.blurb, p.q));
    marker.addTo(groups[p.cat]);
  });

  map.setView([home.lat, home.lng], 12);

  // Layer toggles
  document.querySelectorAll('.map-controls input[type="checkbox"]').forEach(box => {
    box.addEventListener('change', () => {
      const g = groups[box.dataset.layer];
      if (!g) return;
      if (box.checked) map.addLayer(g); else map.removeLayer(g);
    });
  });

  document.getElementById('recenter-btn')?.addEventListener('click', () => {
    map.setView([home.lat, home.lng], 12);
  });
});
