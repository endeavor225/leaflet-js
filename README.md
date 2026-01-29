# 🗺️ Application Leaflet Interactive

Une application de cartographie interactive construite avec React et Leaflet, offrant des fonctionnalités de géolocalisation et de recherche de lieux.

## ✨ Fonctionnalités

- 🗺️ **Cartes multiples** : Basculez entre différentes couches de cartes
  - Google Streets
  - Google Satellite
  - Google Traffic
  - OpenStreetMap
  - Satellite Esri

- 📍 **Géolocalisation** : Localisez votre position actuelle avec animation de zoom fluide
- 🔍 **Recherche de lieux** : Recherchez n'importe quel endroit avec autocomplétion en temps réel
- 🎯 **Marqueurs interactifs** : Affichez des marqueurs avec des popups informatifs
- 📏 **Échelle dynamique** : Affichage de l'échelle de distance en bas à gauche
- 🎨 **Interface moderne** : Design transparent avec effet de flou (glassmorphism)

## 🚀 Installation

1. Clonez le dépôt :

```bash
git clone <votre-repo>
cd leaflet
```

2. Installez les dépendances :

```bash
npm install
```

3. Lancez l'application en mode développement :

```bash
npm run dev
```

4. Ouvrez votre navigateur à l'adresse : `http://localhost:5173`

## 📦 Dépendances principales

- **React** : Bibliothèque UI
- **Leaflet** : Bibliothèque de cartographie interactive (via CDN)
- **Vite** : Outil de build rapide

## 🛠️ Étapes d'intégration

### 1. Initialisation du projet React avec Vite

```bash
npm create vite@latest leaflet -- --template react
cd leaflet
npm install
```

### 2. Configuration du fichier `index.html`

Ajoutez les liens CDN de Leaflet dans `index.html` (pas besoin de `npm install leaflet`) :

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>leaflet</title>

    <!-- CSS Leaflet -->
    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
      crossorigin=""
    />
    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet-control-geocoder/dist/Control.Geocoder.css"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>

  <!-- JS Leaflet -->
  <script
    src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
    crossorigin=""
  ></script>
</html>
```

### 3. Configuration du fichier `App.css`

Créez les styles globaux pour la carte :

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#root {
  width: 100%;
  height: 100vh;
}

#map {
  width: 100%;
  height: 100%;
}
```

### 4. Modification du fichier `index.css`

Supprimez les styles par défaut qui interfèrent avec Leaflet :

```css
body {
  margin: 0;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu",
    "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 5. Création du composant `App.jsx`

#### 5.1 Initialisation de base de la carte

```jsx
import { useEffect, useRef } from "react";
import "./App.css";

function App() {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("map").setView([7.845244, -5.611735], 7);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    return () => {
      map.remove();
    };
  }, []);

  return <div id="map" style={{ width: "100%", height: "100vh" }}></div>;
}

export default App;
```

#### 5.2 Ajout des couches de cartes multiples

```jsx
// Couche Google Streets
const googleStreets = L.tileLayer(
  "http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
  {
    maxZoom: 20,
    subdomains: ["mt0", "mt1", "mt2", "mt3"],
  },
).addTo(map);

// Couche Google Satellite
const googleSat = L.tileLayer(
  "http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}",
  {
    maxZoom: 20,
    subdomains: ["mt0", "mt1", "mt2", "mt3"],
  },
);

// Couche OpenStreetMap
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors",
  minZoom: 5,
  maxZoom: 18,
});

// Contrôle des couches
const baseLayers = {
  "Google Streets": googleStreets,
  "Google Satellite": googleSat,
  OpenStreetMap: osm,
};

L.control.layers(baseLayers).addTo(map);
```

#### 5.3 Ajout du contrôle de zoom à droite

```jsx
var map = L.map("map", {
  zoomControl: false,
}).setView([7.845244, -5.611735], 7);

L.control
  .zoom({
    position: "topright",
  })
  .addTo(map);
```

#### 5.4 Ajout de l'échelle en bas à gauche

```jsx
L.control
  .scale({
    position: "bottomleft",
    imperial: false,
    metric: true,
  })
  .addTo(map);
```

#### 5.5 Ajout de la fonctionnalité de géolocalisation

```jsx
let locationMarker = null;

function onLocationFound(e) {
  var radius = e.accuracy;

  if (locationMarker) {
    map.removeLayer(locationMarker);
  }

  map.flyTo(e.latlng, 18, {
    duration: 2,
    easeLinearity: 0.25,
  });

  L.circle(e.latlng, {
    radius: radius / 10,
    color: "#3388ff",
    fillColor: "#3388ff",
    fillOpacity: 0.15,
    weight: 2,
  }).addTo(map);

  locationMarker = L.marker(e.latlng, {
    icon: L.icon({
      iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41],
    }),
  })
    .addTo(map)
    .bindPopup(
      `<strong>📍 Votre position</strong><br>` +
        `Précision: ±${Math.round(radius)} mètres<br>` +
        `Coordonnées: ${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}`,
    )
    .openPopup();
}

// Bouton de localisation
const locateControl = L.Control.extend({
  options: {
    position: "topright",
  },
  onAdd: function (map) {
    const btn = L.DomUtil.create("button", "leaflet-bar leaflet-control");
    btn.innerHTML = "📍";
    btn.style.fontSize = "20px";
    btn.style.width = "48px";
    btn.style.height = "36px";
    btn.style.backgroundColor = "white";
    btn.style.cursor = "pointer";
    btn.title = "Se localiser";

    L.DomEvent.disableClickPropagation(btn);
    L.DomEvent.on(btn, "click", function () {
      map.locate({ setView: false, maxZoom: 16 });
    });

    return btn;
  },
});

new locateControl().addTo(map);
map.on("locationfound", onLocationFound);
```

#### 5.6 Ajout de la barre de recherche avec suggestions

```jsx
const searchControl = L.Control.extend({
  options: {
    position: "topleft",
  },
  onAdd: function (map) {
    const container = L.DomUtil.create("div", "search-control");
    container.style.padding = "10px";
    container.style.backgroundColor = "rgba(255, 255, 255, 0.9)";
    container.style.borderRadius = "25px";
    container.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
    container.style.backdropFilter = "blur(10px)";

    const input = L.DomUtil.create("input", "search-input", container);
    input.type = "text";
    input.placeholder = "Chercher un endroit...";
    input.style.padding = "8px 15px";
    input.style.width = "300px";
    input.style.border = "none";
    input.style.borderRadius = "20px";
    input.style.fontSize = "14px";
    input.style.outline = "none";
    input.style.backgroundColor = "transparent";

    const suggestionsList = L.DomUtil.create(
      "ul",
      "suggestions-list",
      container,
    );
    suggestionsList.style.listStyle = "none";
    suggestionsList.style.padding = "0";
    suggestionsList.style.margin = "5px 0 0 0";
    suggestionsList.style.maxHeight = "200px";
    suggestionsList.style.overflowY = "auto";
    suggestionsList.style.display = "none";
    suggestionsList.style.backgroundColor = "white";
    suggestionsList.style.borderRadius = "10px";

    L.DomEvent.disableClickPropagation(container);

    const goToPlace = (lat, lon, name) => {
      map.flyTo([parseFloat(lat), parseFloat(lon)], 15, { duration: 2 });
      if (locationMarker) {
        map.removeLayer(locationMarker);
      }
      locationMarker = L.marker([parseFloat(lat), parseFloat(lon)])
        .addTo(map)
        .bindPopup(name)
        .openPopup();
      input.value = name;
      suggestionsList.innerHTML = "";
      suggestionsList.style.display = "none";
    };

    L.DomEvent.on(input, "input", function (e) {
      const query = input.value.trim();
      suggestionsList.innerHTML = "";

      if (query.length > 2) {
        fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`,
        )
          .then((res) => res.json())
          .then((data) => {
            if (data.length > 0) {
              suggestionsList.style.display = "block";
              data.forEach((result) => {
                const li = L.DomUtil.create("li", "", suggestionsList);
                li.textContent = result.display_name.substring(0, 50);
                li.style.padding = "8px 15px";
                li.style.cursor = "pointer";
                li.style.borderBottom = "1px solid #eee";
                li.style.fontSize = "13px";

                L.DomEvent.on(li, "click", function () {
                  goToPlace(result.lat, result.lon, result.display_name);
                });

                li.onmouseover = () => {
                  li.style.backgroundColor = "#f0f0f0";
                };
                li.onmouseout = () => {
                  li.style.backgroundColor = "transparent";
                };
              });
            }
          });
      }
    });

    return container;
  },
});

new searchControl().addTo(map);
```

### 6. Lancement de l'application

```bash
npm run dev
```

## 📂 Structure du projet

```
leaflet/
├── src/
│   ├── App.jsx          # Composant principal avec la carte
│   ├── App.css          # Styles de l'application
│   ├── index.css        # Styles globaux
│   └── main.jsx         # Point d'entrée React
├── index.html           # Template HTML avec CDN Leaflet
├── package.json         # Dépendances du projet
└── README.md           # Documentation
```

## 🎮 Utilisation

### Changer de couche de carte

Utilisez le contrôle des couches en haut à droite pour basculer entre les différentes vues de carte.

### Se localiser

Cliquez sur le bouton 📍 en haut à droite pour centrer la carte sur votre position actuelle.

### Rechercher un lieu

1. Tapez le nom d'un lieu dans la barre de recherche en haut à gauche
2. Sélectionnez une suggestion dans la liste déroulante
3. La carte se déplacera automatiquement vers le lieu sélectionné avec une animation fluide

## 🌐 API utilisées

- **Nominatim OpenStreetMap** : API de géocodage pour la recherche de lieux
- **Google Maps API** : Couches de tuiles Google
- **Esri ArcGIS** : Couche satellite
- **Leaflet CDN** : Bibliothèque de cartographie (unpkg.com)

## 🔧 Configuration

La carte est initialisée avec les coordonnées par défaut :

- **Latitude** : 7.845244
- **Longitude** : -5.611735
- **Zoom** : 7

Vous pouvez modifier ces valeurs dans `App.jsx` :

```javascript
var map = L.map("map", {
  zoomControl: false,
}).setView([VOTRE_LAT, VOTRE_LON, VOTRE_ZOOM);
```

## 📝 Notes importantes

- **Leaflet via CDN** : Pas besoin d'installer Leaflet avec npm, tout est chargé via CDN
- L'application nécessite une connexion internet pour charger les tuiles de carte et le CDN Leaflet
- La géolocalisation nécessite l'autorisation du navigateur
- Les requêtes à l'API Nominatim sont limitées (politique d'utilisation équitable)

## 🐛 Résolution de problèmes courants

### La carte ne s'affiche pas

- Vérifiez que les CDN Leaflet sont bien chargés dans `index.html`
- Assurez-vous que les styles CSS sont bien appliqués
- Vérifiez la console pour les erreurs de chargement CDN

### Erreur "L is not defined"

- Le script Leaflet CDN n'est pas chargé correctement
- Solution : vérifiez que les balises `<script>` Leaflet sont présentes dans `index.html`

### Erreur "Map container not found"

- La carte tente de s'initialiser avant que le DOM soit prêt
- Solution : utilisez `useEffect` et `useRef` pour gérer le cycle de vie

### Erreur "Map container is already initialized"

- La carte est initialisée plusieurs fois
- Solution : ajoutez une vérification avec `useRef` avant l'initialisation

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou soumettre une pull request.

## 📄 Licence

Ce projet est sous licence MIT.

## 👨‍💻 Auteur

Abraham

## 🙏 Remerciements

- [Leaflet](https://leafletjs.com/) - Pour la bibliothèque de cartographie
- [OpenStreetMap](https://www.openstreetmap.org/) - Pour les données cartographiques
- [Nominatim](https://nominatim.org/) - Pour l'API de géocodage
- [Vite](https://vitejs.dev/) - Pour l'outil de build rapide
- [unpkg](https://unpkg.com/) - Pour le CDN Leaflet
