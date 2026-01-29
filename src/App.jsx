import { useState, useEffect, useRef } from "react";

function App() {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) return; // Vérifier que la carte n'a pas déjà été initialisée

    // ==================== INITIALISATION DE LA CARTE ====================
    var map = L.map("map", {
      zoomControl: false,
    }).setView([7.845244, -5.611735], 7);

    // Ajouter le contrôle de zoom à droite
    L.control
      .zoom({
        position: "topright",
      })
      .addTo(map);

    // ==================== CONTRÔLE D'ÉCHELLE ====================
    // Ajouter l'échelle en bas à gauche
    L.control
      .scale({
        position: "bottomleft",
        imperial: false, // Désactive les miles, garde seulement les mètres/km
        metric: true,
      })
      .addTo(map);

    // ==================== DÉFINITION DES COUCHES DE TUILES ====================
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

    // Couche Google Traffic
    const googleTraffic = L.tileLayer(
      "https://{s}.google.com/vt/lyrs=m@221097413,traffic&x={x}&y={y}&z={z}",
      {
        maxZoom: 20,
        minZoom: 2,
        subdomains: ["mt0", "mt1", "mt2", "mt3"],
      },
    );

    // Couche OpenStreetMap
    const osm = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        minZoom: 5,
        maxZoom: 18,
      },
    );

    // Couche Satellite Esri
    const satelite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Tiles © Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
      },
    );

    // ==================== CONTRÔLE DES COUCHES ====================
    const baseLayers = {
      "Google Streets": googleStreets,
      "Google Satelite": googleSat,
      "Google Traffic": googleTraffic,
      OpenStreetMap: osm,
      Satelite: satelite,
    };

    // Ajouter le contrôle de changement de couches
    L.control.layers(baseLayers).addTo(map);

    // ==================== FONCTION ET CONTRÔLE DE LOCALISATION ====================
    // Stockage du marqueur de localisation
    let locationMarker = null;

    // Fonction appelée quand la position est trouvée
    function onLocationFound(e) {
      var radius = e.accuracy;

      // Supprimer l'ancien marqueur s'il existe
      if (locationMarker) {
        map.removeLayer(locationMarker);
      }

      // Animer le zoom vers la position avec flyTo
      map.flyTo(e.latlng, 18, {
        duration: 2,
        easeLinearity: 0.25,
      });

      // Créer un cercle montrant la zone de précision
      L.circle(e.latlng, {
        radius: radius,
        color: "#3388ff",
        fillColor: "#3388ff",
        fillOpacity: 0.15,
        weight: 2,
      }).addTo(map);

      // Créer et ajouter le nouveau marqueur avec une icône personnalisée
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

    // Création du contrôle de localisation personnalisé
    const locateControl = L.Control.extend({
      options: {
        position: "topright",
      },
      onAdd: function (map) {
        // Créer le bouton
        const btn = L.DomUtil.create("button", "leaflet-bar leaflet-control");
        btn.innerHTML = "📍";
        btn.style.fontSize = "20px";
        btn.style.width = "48px";
        btn.style.height = "36px";
        btn.style.padding = "0";
        btn.style.backgroundColor = "white";
        btn.style.border = "2px solid rgba(0,0,0,0.2)";
        btn.style.borderRadius = "4px";
        btn.style.cursor = "pointer";
        btn.title = "Se localiser";

        // Désactiver la propagation du clic
        L.DomEvent.disableClickPropagation(btn);

        // Ajouter l'événement de clic
        L.DomEvent.on(btn, "click", function () {
          map.locate({ setView: false, maxZoom: 16 });
        });
        return btn;
      },
    });

    // Ajouter le contrôle à la carte
    new locateControl().addTo(map);

    // Écouter l'événement de localisation trouvée
    map.on("locationfound", onLocationFound);

    // ==================== CONTRÔLE DE RECHERCHE ====================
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

        // Fonction pour naviguer vers un lieu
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

        // Événement de saisie pour les suggestions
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
                } else {
                  suggestionsList.style.display = "none";
                }
              });
          } else {
            suggestionsList.style.display = "none";
          }
        });

        // Événement Entrée
        L.DomEvent.on(input, "keypress", function (e) {
          if (e.keyCode === 13) {
            const query = input.value;
            if (query.trim()) {
              fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json`,
              )
                .then((res) => res.json())
                .then((data) => {
                  if (data.length > 0) {
                    const result = data[0];
                    goToPlace(result.lat, result.lon, result.display_name);
                  }
                });
            }
          }
        });

        return container;
      },
    });

    new searchControl().addTo(map);

    // ==================== SAUVEGARDE ET NETTOYAGE ====================
    // Sauvegarder la référence de la carte
    mapRef.current = map;

    // Fonction de nettoyage lors du démontage
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <div id="map" style={{ width: "100%", height: "100vh" }}></div>
    </>
  );
}

export default App;
