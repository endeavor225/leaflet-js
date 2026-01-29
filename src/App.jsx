import { useState, useEffect, useRef } from "react";

function App() {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) return; // Vérifier que la carte n'a pas déjà été initialisée

    // ==================== INITIALISATION DE LA CARTE ====================
    var map = L.map("map").setView([7.845244, -5.611735], 7);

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
      map.flyTo(e.latlng, 16, {
        duration: 2,
        easeLinearity: 0.25,
      });

      // Créer et ajouter le nouveau marqueur
      locationMarker = L.marker(e.latlng)
        .addTo(map)
        .bindPopup("Vous êtes à " + radius + " mètres de ce point")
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
