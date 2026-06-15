// DATA REAL: Conciertos en Sudamérica (los pasados se filtran automáticamente)
const CONCERTS = [
    {
        id: 1,
        title: "Oasis - Live '25 Tour",
        genre: "Rock",
        date: "2025-11-15", // Concierto pasado: será filtrado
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
        date: "2026-11-21", // Concierto futuro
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
    },
    {
        id: 3,
        title: "Coldplay - Music of the Spheres Tour",
        genre: "Rock",
        date: "2026-09-12", // Concierto futuro
        city: "Buenos Aires, Argentina",
        venue: "Estadio River Plate",
        lat: -34.5453,
        lng: -58.4498,
        image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
        tickets: {
            "Platea Alta": 90,
            "Campo General": 120,
            "Platea Media Preferencial": 180,
            "Campo Delantero": 220
        },
        ticketProvider: "AllAccess Argentina",
        purchaseUrl: "https://www.allaccess.com.ar/"
    },
    {
        id: 4,
        title: "Shakira - Las Mujeres Ya No Lloran Tour",
        genre: "Pop",
        date: "2026-10-05", // Concierto futuro
        city: "Bogotá, Colombia",
        venue: "Estadio El Campín",
        lat: 4.6458,
        lng: -74.0775,
        image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=600&q=80",
        tickets: {
            "Norte Alta": 85,
            "Oriental Baja": 130,
            "Occidental Alta": 175,
            "Cancha VIP": 230
        },
        ticketProvider: "TuBoleta Colombia",
        purchaseUrl: "https://www.tuboleta.com/"
    },
    {
        id: 5,
        title: "Dua Lipa - Radical Optimism Tour",
        genre: "Pop",
        date: "2026-12-05", // Concierto futuro
        city: "São Paulo, Brasil",
        venue: "Allianz Parque",
        lat: -23.5275,
        lng: -46.6786,
        image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=600&q=80",
        tickets: {
            "Cadeira Superior": 95,
            "Pista Comum": 140,
            "Cadeira Inferior": 165,
            "Pista Premium": 250
        },
        ticketProvider: "Ticketmaster Brasil",
        purchaseUrl: "https://www.ticketmaster.com.br/"
    }
];

// INITIALIZE SUPABASE CLIENT
const supabaseUrl = "https://udbiqqxaeifksdqaltau.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVkYmlxcXhhZWlma3NkcWFsdGF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE1MjQ0MTUsImV4cCI6MjA5NzEwMDQxNX0.yuN4geQYwxX1t8p5wo5XvWTQr9UlZNmCbNx9PJY6Olg";
const supabase = window.supabase ? window.supabase.createClient(supabaseUrl, supabaseKey) : null;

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

// Helper para obtener solo conciertos futuros
function getFutureConcerts() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return CONCERTS.filter(event => {
        const eventDate = new Date(event.date + "T00:00:00");
        return eventDate >= today;
    });
}

// INITIALIZE APP
document.addEventListener("DOMContentLoaded", () => {
    renderEvents(getFutureConcerts());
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

    // Formulario de Registro Supabase
    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
        signupForm.addEventListener("submit", handleSignup);
    }
}


// Render Event Catalogue
function renderEvents(events) {
    eventsContainer.innerHTML = "";
    if (events.length === 0) {
        eventsContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No se encontraron eventos futuros que coincidan con la búsqueda.</p>`;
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

    const filtered = getFutureConcerts().filter(event => {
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

// Manejar el registro con Supabase
async function handleSignup(e) {
    e.preventDefault();
    const nombreInput = document.getElementById("signup-nombre");
    const emailInput = document.getElementById("signup-email");
    const messageDiv = document.getElementById("signup-message");
    const submitBtn = e.target.querySelector(".signup-submit-btn");

    if (!nombreInput || !emailInput || !messageDiv) return;

    const nombre = nombreInput.value.trim();
    const email = emailInput.value.trim();

    messageDiv.className = "signup-message";
    messageDiv.textContent = "Registrando...";

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0.7";
    }

    try {
        if (!supabase) {
            throw new Error("El cliente de Supabase no está disponible. Asegúrate de tener conexión a Internet y que el SDK se cargue correctamente.");
        }

        const { data, error } = await supabase
            .from('signups')
            .insert([
                { nombre: nombre, email: email, fuente: 'EventFinder Web' }
            ]);

        if (error) throw error;

        // Éxito
        messageDiv.className = "signup-message success";
        messageDiv.textContent = "¡Te has registrado con éxito!";
        nombreInput.value = "";
        emailInput.value = "";
    } catch (err) {
        console.error("Error al registrar en Supabase:", err);
        messageDiv.className = "signup-message error";
        messageDiv.textContent = `Error: ${err.message || 'No se pudo completar el registro'}`;
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.style.opacity = "1";
        }
    }
}

