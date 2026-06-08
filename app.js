// DATA REAL: Conciertos oficialmente confirmados en Sudamérica
const CONCERTS = [
    {
        id: 1,
        title: "Oasis - Live '25 Tour",
        genre: "Rock",
        date: "2025-11-15",
        city: "Buenos Aires, Argentina",
        venue: "Estadio River Plate",
        lat: -34.5453,
        lng: -58.4498,
        image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=600&q=80",
        tickets: {
            "Platea Sívori Alta": 145,
            "Campo General 1 y 2": 170,
            "Platea San Martín/Belgrano Alta": 240,
            "Platea Sívori Media": 245,
            "Platea San Martín/Belgrano Preferencial": 295
        },
        ticketProvider: "AllAccess Argentina",
        purchaseUrl: "https://www.allaccess.com.ar/event/oasis"
    },
    {
        id: 2,
        title: "Ed Sheeran - Loop Tour",
        genre: "Pop",
        date: "2026-11-21",
        city: "Santiago, Chile",
        venue: "Estadio Bicentenario de La Florida",
        lat: -33.5222,
        lng: -70.5972,
        image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80",
        tickets: {
            "Platea Royal": 110,
            "Cancha Frontal (Admisión General)": 135,
            "Pacífico Sur": 165,
            "Platea Zafiro": 195,
            "Pacífico Centro": 250
        },
        ticketProvider: "Ticketmaster Chile",
        purchaseUrl: "https://www.ticketmaster.cl/event/ed-sheeran-santiago"
    }
];

// STATE MANAGEMENT
let selectedEvent = null;
let userCoords = null; // { lat, lng }

// DOM ELEMENTS
const eventsContainer = document.getElementById("events-container");
const searchBar = document.getElementById("search-bar");
const genreFilter = document.getElementById("genre-filter");
const searchBtn = document.getElementById("search-btn");

const noSelectionPrompt = document.getElementById("no-selection-prompt");
const calculationForm = document.getElementById("calculation-form");
const geoStatus = document.getElementById("geo-status");
const geoBtn = document.getElementById("geo-btn");

const ticketZoneSelect = document.getElementById("ticket-zone");
const transportModeSelect = document.getElementById("transport-mode");
const stayNightsSelect = document.getElementById("stay-nights");

const distanceVal = document.getElementById("distance-val");
const costTicket = document.getElementById("cost-ticket");
const costTransport = document.getElementById("cost-transport");
const costStay = document.getElementById("cost-stay");
const costTotal = document.getElementById("cost-total");
const buyTicketsBtn = document.getElementById("buy-tickets-btn");

// INITIALIZE APP
document.addEventListener("DOMContentLoaded", () => {
    renderEvents(CONCERTS);
    setupEventListeners();
});

// Setup All Interactive Listeners
function setupEventListeners() {
    searchBtn.addEventListener("click", handleSearch);
    searchBar.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleSearch();
    });
    genreFilter.addEventListener("change", handleSearch);

    geoBtn.addEventListener("click", requestUserLocation);

    ticketZoneSelect.addEventListener("change", updateCalculations);
    transportModeSelect.addEventListener("change", updateCalculations);
    stayNightsSelect.addEventListener("change", updateCalculations);
}

// Render Event Catalogue
function renderEvents(events) {
    eventsContainer.innerHTML = "";
    if (events.length === 0) {
        eventsContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No se encontraron eventos que coincidan con la búsqueda.</p>`;
        return;
    }

    events.forEach(event => {
        const card = document.createElement("div");
        card.className = `event-card ${selectedEvent && selectedEvent.id === event.id ? 'selected' : ''}`;
        card.innerHTML = `
            <div class="event-img" style="background-image: url('${event.image}')">
                <span class="event-tag">${event.genre}</span>
            </div>
            <div class="event-info">
                <div class="event-date">${formatDate(event.date)}</div>
                <div class="event-title">${event.title}</div>
                <div class="event-location">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    ${event.venue}, ${event.city}
                </div>
                <div class="event-price-range">Entradas desde: <span>$${Math.min(...Object.values(event.tickets))} USD</span></div>
            </div>
        `;
        card.addEventListener("click", () => selectEvent(event, card));
        eventsContainer.appendChild(card);
    });
}

// Search and Filter Events
function handleSearch() {
    const query = searchBar.value.toLowerCase().trim();
    const genre = genreFilter.value;

    const filtered = CONCERTS.filter(event => {
        const matchesQuery = event.title.toLowerCase().includes(query) || 
                             event.city.toLowerCase().includes(query) ||
                             event.venue.toLowerCase().includes(query);
        const matchesGenre = genre === "all" || event.genre === genre;
        return matchesQuery && matchesGenre;
    });

    renderEvents(filtered);
}

// Select Event for Estimations
function selectEvent(event, cardElement) {
    selectedEvent = event;
    
    // Highlight the card
    document.querySelectorAll(".event-card").forEach(card => card.classList.remove("selected"));
    cardElement.classList.add("selected");

    // Populate ticket zones
    ticketZoneSelect.innerHTML = "";
    Object.entries(event.tickets).forEach(([zone, price]) => {
        const option = document.createElement("option");
        option.value = price;
        option.textContent = `${zone} - $${price} USD`;
        ticketZoneSelect.appendChild(option);
    });

    // Show form, hide prompt
    noSelectionPrompt.style.display = "none";
    calculationForm.style.display = "flex";

    // Update purchase button text and link
    if (buyTicketsBtn) {
        buyTicketsBtn.href = event.purchaseUrl;
        buyTicketsBtn.textContent = `Comprar en ${event.ticketProvider}`;
    }

    // Scroll to estimator on small screens
    if (window.innerWidth < 992) {
        document.getElementById("estimator").scrollIntoView({ behavior: "smooth" });
    }

    updateCalculations();
}

// Get User Location
function requestUserLocation() {
    geoStatus.textContent = "📍 Detectando ubicación...";
    
    if (!navigator.geolocation) {
        setFallbackLocation("Geolocalización no soportada por el navegador.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            userCoords = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            geoStatus.textContent = `📍 Ubicación detectada (${userCoords.lat.toFixed(2)}, ${userCoords.lng.toFixed(2)})`;
            updateCalculations();
        },
        (error) => {
            console.warn("Error de geolocalización, usando Santiago de Chile por defecto", error);
            // Default location: Santiago Centro
            userCoords = { lat: -33.4489, lng: -70.6693 };
            geoStatus.textContent = `📍 Santiago, CL (Por defecto: ${userCoords.lat.toFixed(2)}, ${userCoords.lng.toFixed(2)})`;
            updateCalculations();
        },
        { enableHighAccuracy: true, timeout: 5000 }
    );
}

function setFallbackLocation(reason) {
    // Default fallback to Santiago de Chile
    userCoords = { lat: -33.4489, lng: -70.6693 };
    geoStatus.textContent = `📍 Santiago, CL (Por defecto)`;
    updateCalculations();
}

// Haversine formula to calculate distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
        
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Update Calculations and Totals
function updateCalculations() {
    if (!selectedEvent) return;

    // Calculate distance
    let distance = 0;
    if (userCoords) {
        distance = calculateDistance(userCoords.lat, userCoords.lng, selectedEvent.lat, selectedEvent.lng);
        distanceVal.textContent = `${distance.toFixed(0)} km`;
    } else {
        distanceVal.textContent = "Requiere ubicación";
    }

    // Costs
    const ticketCost = parseFloat(ticketZoneSelect.value) || 0;
    
    // Transport Cost
    const transportMode = transportModeSelect.value;
    let transportCost = 0;

    if (userCoords) {
        if (transportMode === "car") {
            // Combustible aproximado: $0.12 USD por km
            transportCost = distance * 0.12;
        } else if (transportMode === "uber") {
            // Tarifa Uber estimada: $0.75 USD por km
            transportCost = Math.max(5, distance * 0.75);
        } else if (transportMode === "bus") {
            // Autobús: Tarifa por km más baja o fija si es muy lejos
            transportCost = distance < 200 ? 15 : distance * 0.06;
        } else if (transportMode === "flight") {
            if (distance < 300) {
                // Si la distancia es muy corta, no conviene avión
                transportCost = distance * 0.75; // Equivalente a Uber/Taxi
            } else {
                transportCost = 120 + (distance * 0.05); // Vuelo comercial base
            }
        }
    }

    // Accommodation Cost ($50 USD per night)
    const nights = parseInt(stayNightsSelect.value) || 0;
    const stayCost = nights * 50;

    // Totals
    const totalCost = ticketCost + transportCost + stayCost;

    // Render prices in USD
    costTicket.textContent = `$${ticketCost.toFixed(2)} USD`;
    costTransport.textContent = `$${transportCost.toFixed(2)} USD`;
    costStay.textContent = `$${stayCost.toFixed(2)} USD`;
    costTotal.textContent = `$${totalCost.toFixed(2)} USD`;
}

// Helper to format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', options);
}
