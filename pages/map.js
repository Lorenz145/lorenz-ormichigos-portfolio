const mapElement = document.getElementById("mymap");

if (mapElement && !window.L) {
    const status = document.getElementById("locationStatus");
    if (status) {
        status.textContent = "The map library could not be loaded. Check your internet connection and reload.";
    }
}

if (mapElement && window.L) {
    const categories = {
        home: "My Home",
        school: "School",
        food: "Food & Dining",
        church: "Church",
        store: "Stores",
        venue: "Venues & Arena",
        police: "Police Station",
        fire: "Fire Station"
    };

    // Sample Camp Phillips locations; replace names and coordinates to customize the map.
    const locations = [
        {
            id: "home",
            name: "My Home",
            category: "home",
            lat: 8.33622417068314,
            lng: 124.82463955824701,
            description: "My home in the Camp Phillips area."
        },
        {
            id: "school",
            name: "Camp Phillips Central Elementary School",
            category: "school",
            lat: 8.330112,
            lng: 124.813914,
            description: "Elementary school in the Camp Phillips area."
        },
        {
            id: "food-hub",
            name: "Camp Phillips Food Hub",
            category: "food",
            lat: 8.329425,
            lng: 124.812681,
            description: "Local dining near the Camp Phillips commercial area."
        },
        {
            id: "chapel",
            name: "San Isidro Labrador Chapel",
            category: "church",
            lat: 8.332604,
            lng: 124.815226,
            description: "Neighborhood chapel serving the local community."
        },
        {
            id: "covered-court",
            name: "Agusan Canyon Covered Court",
            category: "venue",
            lat: 8.323918,
            lng: 124.809742,
            description: "Community sports and gathering venue."
        },
        {
            id: "corner-store",
            name: "Plantation Corner Store",
            category: "store",
            lat: 8.328732,
            lng: 124.817296,
            description: "Neighborhood convenience store."
        },
        {
            id: "mini-mart",
            name: "Camp Phillips Mini Mart",
            category: "store",
            lat: 8.331506,
            lng: 124.811742,
            description: "Small grocery and convenience store."
        },
        {
            id: "community-arena",
            name: "Plantation Community Arena",
            category: "venue",
            lat: 8.326215,
            lng: 124.820008,
            description: "Local venue for community events."
        },
        {
            id: "cafe",
            name: "Canyon Sweets and Coffee",
            category: "food",
            lat: 8.332218,
            lng: 124.808926,
            description: "Casual cafe near the Agusan Canyon area."
        },
        {
            id: "eatery",
            name: "Plantation Eatery",
            category: "food",
            lat: 8.329987,
            lng: 124.819174,
            description: "Neighborhood eatery around Camp Phillips."
        },
        {
            id: "police-outpost",
            name: "Agusan Canyon Police Outpost",
            category: "police",
            lat: 8.324867,
            lng: 124.811285,
            description: "Local police outpost serving the area."
        },
        {
            id: "fire-point",
            name: "Camp Phillips Volunteer Fire Point",
            category: "fire",
            lat: 8.327142,
            lng: 124.814182,
            description: "Community fire-response point."
        }
    ];

    const map = L.map(mapElement, {
        scrollWheelZoom: false
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const searchInput = document.getElementById("locationSearch");
    const dropdown = document.getElementById("locationDropdown");
    const clearButton = document.getElementById("clearMapFilters");
    const status = document.getElementById("locationStatus");
    const categoryButtons = Array.from(document.querySelectorAll(".map-legend-button"));
    const enabledCategories = new Set(Object.keys(categories));
    const markerRecords = locations.map((location) => {
        const popup = document.createElement("div");
        popup.className = "map-popup";

        const title = document.createElement("h4");
        title.textContent = location.name;

        const badge = document.createElement("span");
        badge.className = `map-popup-category category-${location.category}`;
        badge.textContent = categories[location.category];

        const description = document.createElement("p");
        description.textContent = location.description;

        popup.append(title, badge, description);

        const marker = L.marker([location.lat, location.lng], {
            icon: L.divIcon({
                className: "map-marker-icon",
                html: `<span class="map-marker-dot category-${location.category}"></span>`,
                iconSize: location.category === "home" ? [30, 30] : [24, 24],
                iconAnchor: location.category === "home" ? [15, 15] : [12, 12]
            }),
            zIndexOffset: location.category === "home" ? 1000 : 0
        });

        marker.bindPopup(popup);
        marker.on("click", () => {
            dropdown.value = location.id;
        });

        const option = document.createElement("option");
        option.value = location.id;
        option.textContent = location.name;
        dropdown.appendChild(option);

        return { location, marker };
    });

    const locationById = new Map(markerRecords.map((record) => [record.location.id, record]));
    const allBounds = L.latLngBounds(locations.map(({ lat, lng }) => [lat, lng]));

    function matchingRecords() {
        const query = searchInput.value.trim().toLocaleLowerCase();

        return markerRecords.filter(({ location }) => {
            if (!enabledCategories.has(location.category)) {
                return false;
            }

            return !query || [
                location.name,
                categories[location.category],
                location.description
            ].some((value) => value.toLocaleLowerCase().includes(query));
        });
    }

    function showMatchingLocations(zoomToMatches) {
        const matches = matchingRecords();

        markerRecords.forEach(({ location, marker }) => {
            const shouldShow = matches.some((record) => record.location.id === location.id);
            if (shouldShow && !map.hasLayer(marker)) {
                marker.addTo(map);
            } else if (!shouldShow && map.hasLayer(marker)) {
                map.removeLayer(marker);
            }
        });

        dropdown.value = "";
        status.textContent = matches.length
            ? `Showing ${matches.length} of ${locations.length} locations.`
            : "No locations match the current filters.";

        if (!zoomToMatches) {
            return;
        }

        if (matches.length === 1) {
            const { lat, lng } = matches[0].location;
            map.flyTo([lat, lng], 16, { duration: 0.7 });
        } else if (matches.length > 1) {
            map.fitBounds(L.latLngBounds(matches.map(({ location }) => [location.lat, location.lng])), {
                padding: [36, 36],
                maxZoom: 15
            });
        } else {
            map.setView([8.3305, 124.816], 13);
        }
    }

    searchInput.addEventListener("input", () => showMatchingLocations(true));

    dropdown.addEventListener("change", () => {
        const record = locationById.get(dropdown.value);
        if (!record) {
            searchInput.value = "";
            enabledCategories.clear();
            Object.keys(categories).forEach((category) => enabledCategories.add(category));
            categoryButtons.forEach((button) => button.setAttribute("aria-pressed", "true"));
            showMatchingLocations(true);
            return;
        }

        searchInput.value = "";
        enabledCategories.add(record.location.category);
        categoryButtons.forEach((button) => {
            button.setAttribute("aria-pressed", enabledCategories.has(button.dataset.category) ? "true" : "false");
        });
        showMatchingLocations(false);
        dropdown.value = record.location.id;
        map.flyTo([record.location.lat, record.location.lng], 17, { duration: 0.8 });
        record.marker.openPopup();
    });

    categoryButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const category = button.dataset.category;
            if (enabledCategories.has(category)) {
                enabledCategories.delete(category);
            } else {
                enabledCategories.add(category);
            }

            button.setAttribute("aria-pressed", enabledCategories.has(category) ? "true" : "false");
            showMatchingLocations(true);
        });
    });

    clearButton.addEventListener("click", () => {
        searchInput.value = "";
        dropdown.value = "";
        enabledCategories.clear();
        Object.keys(categories).forEach((category) => enabledCategories.add(category));
        categoryButtons.forEach((button) => button.setAttribute("aria-pressed", "true"));
        markerRecords.forEach(({ marker }) => marker.addTo(map));
        status.textContent = `Showing all ${locations.length} locations.`;
        map.fitBounds(allBounds, { padding: [36, 36], maxZoom: 15 });
        searchInput.focus();
    });

    showMatchingLocations(false);
    map.fitBounds(allBounds, { padding: [36, 36], maxZoom: 15 });

    window.addEventListener("resize", () => map.invalidateSize());
}
