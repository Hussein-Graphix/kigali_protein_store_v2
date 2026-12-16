const seedListings = [
  {
    id: "local-1", type: "service", category: "Home services", title: "Thoughtful plumbing, done right",
    description: "Demo service listing. Confirm qualifications, availability, scope, and price directly before making any arrangements.",
    location: "Kigali, Rwanda", price: "Demo", unit: "sample listing", name: "Umufasha demo provider", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "local-2", type: "job", category: "Design & tech", title: "Junior designer, small studio",
    description: "Demo vacancy for layout testing only. This is not a real or currently available job.",
    location: "Kigali, Rwanda · Sample", price: "Demo", unit: "sample role", name: "Umufasha demo employer", avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "local-3", type: "request", category: "Tutoring", title: "Looking for a patient math tutor",
    description: "Demo request for layout testing only. This is not a real request or a contactable person.",
    location: "Gasabo, Rwanda · Sample", price: "Demo", unit: "sample budget", name: "Umufasha demo requester", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "local-4", type: "service", category: "Food & events", title: "Little gatherings, lovely food",
    description: "Demo service listing for layout testing only. Ask about food safety, availability, and pricing when using a real provider.",
    location: "Kigali, Rwanda · Sample", price: "Demo", unit: "sample details", name: "Umufasha demo caterer", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "local-5", type: "job", category: "Home services", title: "Weekend garden helper",
    description: "Demo vacancy for layout testing only. This is not a real or currently available job.",
    location: "Huye, Rwanda · Sample", price: "Demo", unit: "sample role", name: "Umufasha demo employer", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "local-6", type: "service", category: "Wellness", title: "A slower kind of yoga",
    description: "Demo service listing for layout testing only. This is not a real or verified provider.",
    location: "Kigali, Rwanda · Sample", price: "Demo", unit: "sample details", name: "Umufasha demo provider", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=720&q=80", posted: "Sample demo", sample: true
  },
  {
    id: "sample-architect", type: "service", category: "Construction & building", title: "Residential design and permit drawings",
    description: "Sample architect profile. Concept design, construction drawings, and permit application support for homes in Kigali.",
    location: "Kigali", price: "Let's talk", unit: "per project", name: "Kigali Design Studio", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=720&q=80", posted: "Sample profile", sample: true
  },
  {
    id: "sample-engineer", type: "service", category: "Construction & building", title: "Structural engineering consultation",
    description: "Sample structural engineer profile. Ask for current registration details before arranging structural reviews, site inspections, or project modification advice.",
    location: "Kigali", price: "Let's talk", unit: "per consultation", name: "Imena Engineering", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=720&q=80", posted: "Sample profile", sample: true
  },
  {
    id: "sample-contractor", type: "service", category: "Construction & building", title: "Home construction and renovation team",
    description: "Sample contractor profile. Coordinate residential construction, refurbishment, and finishing work.",
    location: "Kigali", price: "Let's talk", unit: "per project", name: "Ubumwe Contractors", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=720&q=80", posted: "Sample profile", sample: true
  },
  {
    id: "sample-mason", type: "service", category: "Construction & building", title: "Masonry and blockwork",
    description: "Sample mason profile. Foundations, blockwork, boundary walls, and repairs for residential projects.",
    location: "Kigali", price: "Let's talk", unit: "per project", name: "Kigali Masonry", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1590725140246-20acdaad4fd5?auto=format&fit=crop&w=720&q=80", posted: "Sample profile", sample: true
  },
  {
    id: "sample-surveyor", type: "service", category: "Construction & building", title: "Land and construction surveying",
    description: "Sample surveyor profile. Boundary, site, and setting-out surveys to support your next building project.",
    location: "Kigali", price: "Let's talk", unit: "per survey", name: "Imanzi Survey Services", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80", verified: false, rating: "Sample", photo: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=720&q=80", posted: "Sample profile", sample: true
  }
];

const storageKeys = {
  listings: "nearfolk-listings",
  saved: "nearfolk-saved",
  applications: "nearfolk-applications",
  readNotifications: "umufasha-read-notifications"
};
const languageStorageKey = "umufundi-language";
const themeStorageKey = "umufasha-theme";
const translations = window.UMUFASHA_TRANSLATIONS || window.UMUFUNDI_TRANSLATIONS || {};
const languageSelector = document.querySelector("#language-select");
const localizedTextNodes = new WeakMap();
const localizedAttributes = new WeakMap();
const supportedLanguages = ["en", "rw", "fr"];
let currentLanguage = "en";
const listingCategories = [
  "Construction & building", "Land & property", "Home services", "Identity & civil status",
  "Health", "Education", "Transport & driving", "Business & tax", "Local government",
  "Diaspora & museums", "Design & tech", "Tutoring", "Food & events", "Wellness", "Other"
];
const readStored = (key, fallback) => {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    return stored === null ? fallback : stored;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
};
let listings = readStored(storageKeys.listings, seedListings);
let saved = readStored(storageKeys.saved, []);
let applications = readStored(storageKeys.applications, []);
const storedReadNotifications = readStored(storageKeys.readNotifications, []);
let readNotificationIds = new Set(Array.isArray(storedReadNotifications)
  ? storedReadNotifications.filter((id) => typeof id === "string")
  : []);
let sharedNotifications = [];
let notificationsError = false;
let notificationsRefreshPromise = null;
let currentView = "all";
let currentCategory = "All";
let onlyVerified = false;
let savedOnly = false;
let sortNewest = true;
let activeListingId = null;
let toastTimer;

const grid = document.querySelector("#listing-grid");
const modalBackdrop = document.querySelector("#modal-backdrop");
const modalContent = document.querySelector("#modal-content");
const toast = document.querySelector("#toast");
const notificationButton = document.querySelector(".notification-button");
const loginButton = document.querySelector(".header-login");
const joinButton = document.querySelector(".header-join");
const avatarButton = document.querySelector(".avatar-button");
const avatarImage = avatarButton.querySelector("img");
const defaultAvatarUrl = avatarImage.src;
const authConfig = window.UMUFASHA_SUPABASE_CONFIG || window.NEARFOLK_SUPABASE_CONFIG || {};
let authClient = null;
let authUser = null;
let isAdmin = false;
let sharedListings = [];
let sharedListingsRequest = 0;
let pendingApplicationListing = null;
let pendingJobPost = false;

const publicServiceTopics = [
  { id: "family", icon: "♡", category: "Family & civil status", title: "Birth, marriage & family records", summary: "Explore information about civil registration and family records.", examples: "Birth and marriage records, death registration, and family documents." },
  { id: "identity", icon: "ID", category: "Identity & population", title: "Identity & population", summary: "Find the right official channel for identity and population services.", examples: "Identity records, corrections, replacements, and population registration." },
  { id: "immigration", icon: "↗", category: "Immigration & consular", title: "Immigration & consular", summary: "Check current guidance for travel and consular service topics.", examples: "Passports, visas, permits, legalization, and consular support." },
  { id: "land", icon: "▱", category: "Land & property", title: "Land & property", summary: "Explore land and property information from the responsible authority.", examples: "Land records, title information, transfers, and property permits." },
  { id: "transport", icon: "⌁", category: "Transport & road safety", title: "Transport & road safety", summary: "Find official information for transport and road-related services.", examples: "Driving tests and licences, vehicle inspection, and transport permits." },
  { id: "health-education", icon: "+", category: "Health & education", title: "Health & education", summary: "Browse public-service topics related to health and learning.", examples: "Health-related applications, qualification equivalency, and education services." },
  { id: "business", icon: "▤", category: "Trade & business", title: "Trade & business", summary: "Check official guidance for business, trade, and regulatory services.", examples: "Licensing, inspections, import permits, and business regulation." },
  { id: "justice-local", icon: "◇", category: "Justice & local services", title: "Justice & local services", summary: "Find the responsible institution for justice and local-service topics.", examples: "Notary and justice services, local authority information, and utilities." },
  { id: "construction", icon: "⌂", category: "Construction & building", title: "Construction & building", summary: "Check current guidance for construction and property-related services.", examples: "Building permits, inspections, occupancy guidance, and land-related services." },
  { id: "agriculture", icon: "✿", category: "Agriculture & environment", title: "Agriculture & environment", summary: "Explore public-service topics related to agriculture and the environment.", examples: "Permits, inspections, laboratory or field services, and regulated inputs." },
  { id: "culture", icon: "◉", category: "Culture, tourism & sports", title: "Culture, tourism & sports", summary: "Find official information for culture, tourism, and sports-related services.", examples: "Heritage, museum access, tourism permits, and sports recommendations." },
  { id: "utilities", icon: "⌁", category: "Utilities & organizations", title: "Utilities & organizations", summary: "Explore local services and organizational topics with the relevant authority.", examples: "Water and electricity requests, community services, and organization registration where offered." }
];

const cvStorageKey = "umufasha-cv";
const profileBucket = "umufasha-user-files";
const applicationBucket = "umufasha-application-files";
const heroSlides = [
  {
    title: "Construction",
    description: "Building better, together.",
    caption: "BUILDING & CONSTRUCTION",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1100&q=85",
    alt: "Construction professionals working on a building"
  },
  {
    title: "Interior design",
    description: "Spaces made for living.",
    caption: "INTERIOR DESIGN",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85",
    alt: "Warm contemporary living room designed with natural materials"
  },
  {
    title: "Project management",
    description: "Every detail, moving forward.",
    caption: "PROJECT MANAGEMENT",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85",
    alt: "Project team collaborating around a table"
  },
  {
    title: "Real estate & housing",
    description: "Find a place to call home.",
    caption: "REAL ESTATE & HOUSING",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85",
    alt: "Modern home with an inviting outdoor living space"
  }
];
const maxAvatarBytes = 5 * 1024 * 1024;
const maxCvBytes = 10 * 1024 * 1024;

if (window.supabase && authConfig.url && authConfig.anonKey) {
  try {
    authClient = window.supabase.createClient(authConfig.url, authConfig.anonKey);
  } catch (error) {
    console.error("Could not initialize Supabase authentication.", error);
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function translateText(value) {
  if (currentLanguage === "en") return value;
  const entry = translations[value];
  return entry ? entry[currentLanguage === "rw" ? 0 : 1] || value : value;
}

function translateDom(root = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const current = node.nodeValue;
    const previous = localizedTextNodes.get(node);
    const source = previous && current === previous.rendered ? previous.source : current;
    const match = source.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match) continue;
    const rendered = `${match[1]}${translateText(match[2])}${match[3]}`;
    node.nodeValue = rendered;
    localizedTextNodes.set(node, { source, rendered });
  }
  const elements = root.querySelectorAll ? [root, ...root.querySelectorAll("*")] : [];
  for (const element of elements) {
    if (!element.getAttribute) continue;
    for (const attribute of ["aria-label", "placeholder", "title"]) {
      if (!element.hasAttribute(attribute)) continue;
      const current = element.getAttribute(attribute);
      let values = localizedAttributes.get(element);
      if (!values) {
        values = new Map();
        localizedAttributes.set(element, values);
      }
      const previous = values.get(attribute);
      const source = previous && current === previous.rendered ? previous.source : current;
      const rendered = translateText(source);
      element.setAttribute(attribute, rendered);
      values.set(attribute, { source, rendered });
    }
  }
}

function initializeLanguage() {
  try {
    const savedLanguage = localStorage.getItem(languageStorageKey);
    if (supportedLanguages.includes(savedLanguage)) currentLanguage = savedLanguage;
  } catch (error) {
    console.warn("Could not read the selected language from local storage.", error);
  }
  languageSelector.value = currentLanguage;
  document.documentElement.lang = currentLanguage;
  document.title = translateText("Umufasha — Services, skills and opportunity");
  translateDom();
  languageSelector.addEventListener("change", () => {
    currentLanguage = supportedLanguages.includes(languageSelector.value) ? languageSelector.value : "en";
    document.documentElement.lang = currentLanguage;
    document.title = translateText("Umufasha — Services, skills and opportunity");
    try {
      localStorage.setItem(languageStorageKey, currentLanguage);
    } catch (error) {
      console.warn("Could not save the selected language.", error);
    }
    translateDom();
    updateNotificationButton();
    renderListings();
  });
}

function updateThemeButton(theme) {
  const button = document.querySelector(".theme-toggle");
  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = translateText(`Switch to ${nextTheme} mode`);
  button.setAttribute("aria-label", label);
  button.title = label;
  button.setAttribute("aria-pressed", String(theme === "dark"));
}

function initializeTheme() {
  let theme = "light";
  try {
    const storedTheme = localStorage.getItem(themeStorageKey);
    if (storedTheme === "light" || storedTheme === "dark") theme = storedTheme;
  } catch (error) {
    console.warn("Could not read the selected theme from local storage.", error);
  }
  document.documentElement.dataset.theme = theme;
  updateThemeButton(theme);
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  updateThemeButton(theme);
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch (error) {
    console.warn("Could not save the selected theme.", error);
  }
}

function initializeHeroCarousel() {
  const hero = document.querySelector(".hero-art");
  if (!hero) return;
  const image = hero.querySelector(".hero-image");
  const title = hero.querySelector("[data-hero-title]");
  const description = hero.querySelector("[data-hero-description]");
  const caption = hero.querySelector("[data-hero-caption]");
  const carouselControls = document.querySelector(".hero-carousel-controls");
  const carousel = hero.closest(".hero");
  const dots = [...carouselControls.querySelectorAll("[data-hero-slide]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;
  let timer = null;
  let transitionTimer = null;
  let paused = false;

  const showSlide = (index) => {
    activeIndex = (index + heroSlides.length) % heroSlides.length;
    const slide = heroSlides[activeIndex];
    image.classList.add("is-transitioning");
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      image.src = slide.image;
      image.alt = slide.alt;
      title.textContent = slide.title;
      description.textContent = slide.description;
      caption.textContent = slide.caption;
      image.classList.remove("is-transitioning");
      dots.forEach((dot, dotIndex) => dot.setAttribute("aria-pressed", String(dotIndex === activeIndex)));
      translateDom(hero);
    }, 180);
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (!paused && !reducedMotion.matches && !document.hidden) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), 6500);
    }
  };

  carousel.addEventListener("pointerenter", () => { paused = true; stop(); });
  carousel.addEventListener("pointerleave", () => { paused = false; start(); });
  carousel.addEventListener("focusin", () => { paused = true; stop(); });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      paused = false;
      start();
    }
  });
  carouselControls.querySelectorAll("[data-hero-step]").forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(activeIndex + Number(button.dataset.heroStep));
      start();
    });
  });
  dots.forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(Number(button.dataset.heroSlide));
      start();
    });
  });
  document.addEventListener("visibilitychange", start);
  reducedMotion.addEventListener("change", start);
  start();
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    showToast("Your browser couldn't save this change. Check your storage settings.");
    return false;
  }
}

function showToast(message) {
  toast.textContent = message;
  translateDom(toast);
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function typeName(type) {
  return translateText(({ service: "Service", job: "Job", request: "Request" })[type] || "Listing");
}

function getAllListings() {
  return [...sharedListings, ...listings];
}

function mapSharedListing(row) {
  return {
    ...row,
    id: String(row.id),
    name: row.name || "Umufasha team",
    avatar: defaultAvatarUrl,
    verified: false,
    rating: "New here",
    photo: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=720&q=80",
    posted: row.created_at ? new Date(row.created_at).toLocaleDateString() : "Just now",
    owner: row.created_by === authUser?.id ? "you" : ""
  };
}

async function refreshSharedListings() {
  if (!authClient) return;
  const requestId = ++sharedListingsRequest;
  try {
    const { data, error } = await authClient
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });
    if (requestId !== sharedListingsRequest) return;
    if (error) throw error;
    sharedListings = (data || []).map(mapSharedListing);
    renderListings();
  } catch (error) {
    if (requestId !== sharedListingsRequest) return;
    console.error("Could not load shared service and job listings.", error);
    showToast("Shared listings could not load. Check the Supabase setup and try again.");
  }
}

function getAllNotifications() {
  return [...sharedNotifications]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function updateNotificationButton() {
  const unreadCount = getAllNotifications().filter((notification) => !readNotificationIds.has(notification.id)).length;
  const badge = notificationButton.querySelector(".notification-count");
  notificationButton.querySelector(".notification-live").textContent = unreadCount
    ? `${unreadCount} ${translateText("unread notifications")}`
    : "";
  badge.hidden = unreadCount === 0;
  badge.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
  notificationButton.setAttribute("aria-label", unreadCount
    ? `${translateText("Notifications")}, ${unreadCount} ${translateText("unread")}`
    : translateText("Notifications"));
}

function refreshListingNotifications() {
  if (!authClient) return Promise.resolve();
  if (notificationsRefreshPromise) return notificationsRefreshPromise;
  notificationsRefreshPromise = (async () => {
    try {
      const { data, error } = await authClient
        .from("listing_notifications")
        .select("id, event_type, listing_title, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      sharedNotifications = data || [];
      notificationsError = false;
    } catch (error) {
      if (!notificationsError) {
        console.error("Could not load job notifications. Run the latest Supabase setup SQL.", error);
      }
      notificationsError = true;
    } finally {
      notificationsRefreshPromise = null;
      updateNotificationButton();
    }
  })();
  return notificationsRefreshPromise;
}

async function openNotifications() {
  if (authClient) await refreshListingNotifications();
  const notifications = getAllNotifications();
  const nextReadIds = [...new Set([...readNotificationIds, ...notifications.map((item) => item.id)])];
  readNotificationIds = new Set(nextReadIds);
  persist(storageKeys.readNotifications, nextReadIds);
  updateNotificationButton();

  const notificationRows = notifications.map((notification) => {
    const isApproved = notification.event_type === "job_approved";
    const label = translateText(isApproved ? "Job approved" : "New job posted");
    const createdAt = new Date(notification.created_at);
    const dateLabel = Number.isNaN(createdAt.getTime()) ? "" : createdAt.toLocaleString(currentLanguage);
    return `<article class="notification-item">
      <span class="notification-item-icon" aria-hidden="true">${isApproved ? "✓" : "↗"}</span>
      <div><h3>${escapeHTML(label)}</h3><p>${escapeHTML(notification.listing_title)}</p>
      ${dateLabel ? `<time datetime="${escapeHTML(notification.created_at)}">${escapeHTML(dateLabel)}</time>` : ""}</div>
    </article>`;
  }).join("");
  const statusMessage = notificationsError
    ? `<p class="notification-message" role="status">${escapeHTML(translateText("Shared job alerts are unavailable. Run the latest Supabase setup SQL and check your connection."))}</p>`
    : notifications.length
      ? ""
      : `<p class="notification-message">${escapeHTML(translateText(authClient ? "No job updates yet. Approved job posts will appear here." : "No notifications yet. Shared job alerts appear after Supabase is configured."))}</p>`;
  openModal(`
    <p class="modal-eyebrow">UMUFASHA UPDATES</p>
    <h2 id="modal-title">${escapeHTML(translateText("Notifications"))}</h2>
    <p class="modal-intro">${escapeHTML(translateText("New jobs and approved job posts appear here."))}</p>
    <div class="notification-list">${notificationRows}</div>
    ${statusMessage}`);
}

function getFilteredListings() {
  const query = document.querySelector("#search-input").value.trim().toLowerCase();
  const location = document.querySelector("#location-input").value.trim().toLowerCase();
  const filtered = getAllListings().filter((listing) => {
    const matchesView = currentView === "all" ||
      listing.type === (currentView === "internship" ? "job" : currentView);
    const matchesInternship = currentView !== "internship" ||
      String(listing.employment_type || "").trim().toLowerCase() === "internship";
    const matchesCategory = currentCategory === "All" || listing.category === currentCategory;
    const matchesQuery = !query || [listing.title, listing.description, listing.category, listing.name].join(" ").toLowerCase().includes(query);
    const matchesLocation = !location || listing.location.toLowerCase().includes(location);
    return matchesView && matchesInternship && matchesCategory && matchesQuery && matchesLocation && (!onlyVerified || listing.verified) && (!savedOnly || saved.includes(listing.id));
  });
  return sortNewest ? filtered : filtered.reverse();
}

function renderListings() {
  const filtered = getFilteredListings();
  grid.innerHTML = filtered.map((listing) => {
    const id = escapeHTML(listing.id);
    const isSaved = saved.includes(listing.id);
    return `
      <article class="listing-card" data-listing-id="${id}" tabindex="0" aria-label="View ${escapeHTML(listing.title)}">
        <div class="card-photo">
          <img src="${escapeHTML(listing.photo)}" alt="" loading="lazy">
          <span class="type-label ${escapeHTML(listing.type)}">${escapeHTML(typeName(listing.type))}</span>
          ${listing.sample ? '<span class="sample-label">Sample</span>' : ""}
          ${listing.status === "pending" && listing.owner === "you" ? '<span class="sample-label">Pending review</span>' : ""}
          <button class="save-button${isSaved ? " saved" : ""}" data-action="save" data-id="${id}" aria-label="${isSaved ? "Remove saved listing" : "Save listing"}" aria-pressed="${isSaved}">${isSaved ? "♥" : "♡"}</button>
        </div>
        <div class="card-content">
          <p class="card-category">${escapeHTML(translateText(listing.category))}${listing.sample ? ` · ${escapeHTML(translateText("Sample profile"))}` : ""}</p>
          <h3 class="card-title">${escapeHTML(listing.title)}</h3>
          <p class="card-description">${escapeHTML(listing.description)}</p>
          ${listing.type === "job" && (listing.employment_type || listing.application_deadline) ? `<p class="job-card-meta">${listing.employment_type ? escapeHTML(listing.employment_type) : ""}${listing.employment_type && listing.application_deadline ? " · " : ""}${listing.application_deadline ? `Apply by ${escapeHTML(listing.application_deadline)}` : ""}</p>` : ""}
          <div class="card-footer">
            <div class="provider"><img class="provider-avatar" src="${escapeHTML(listing.avatar)}" alt=""><div><div class="provider-name">${escapeHTML(listing.name)}${listing.verified ? '<span class="provider-verified" aria-label="Verified provider"> ✓</span>' : ""}</div><div class="card-location">⌖ ${escapeHTML(listing.location)}</div></div></div>
            <div class="card-price">${escapeHTML(listing.price)}<span>${escapeHTML(listing.unit)}</span></div>
          </div>
          ${listing.category === "Construction & building" ? '<button class="permit-card-link" data-action="permit-guide">View Rwanda permit guide <span aria-hidden="true">↗</span></button>' : ""}
        </div>
      </article>`;
  }).join("");
  document.querySelector("#empty-state").hidden = filtered.length !== 0;
  document.querySelector("#load-more").hidden = filtered.length === 0;
  document.querySelector("#all-count").textContent = String(getAllListings().length);
  document.querySelector("#clear-search").hidden = !document.querySelector("#search-input").value && !document.querySelector("#location-input").value && !savedOnly;
  document.querySelector("#results-label").textContent = savedOnly
    ? currentLanguage === "rw" ? `Amatangazo wabikije: ${filtered.length}` : currentLanguage === "fr" ? `${filtered.length} annonce${filtered.length > 1 ? "s" : ""} enregistrée${filtered.length > 1 ? "s" : ""}` : `${filtered.length} saved listing${filtered.length === 1 ? "" : "s"}`
    : currentLanguage === "rw" ? `Amatangazo yo hafi: ${filtered.length}` : currentLanguage === "fr" ? `${filtered.length} annonce${filtered.length > 1 ? "s" : ""} locale${filtered.length > 1 ? "s" : ""} à découvrir` : `${filtered.length} local listing${filtered.length === 1 ? "" : "s"} to explore`;
  translateDom(grid);
  translateDom(document.querySelector("#results-label"));
}

function updateView(view) {
  currentView = view;
  savedOnly = false;
  closeWorkMenu();
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  const viewTitles = {
    all: ["LOCAL WORK & OPPORTUNITIES", "Opportunities around you"],
    service: ["SKILLS & LOCAL SERVICES", "Local services"],
    job: ["JOBS & CAREERS", "Work opportunities"],
    internship: ["INTERNSHIPS & EARLY CAREERS", "Internship opportunities"],
    request: ["COMMUNITY REQUESTS", "Local requests"]
  };
  const [kicker, title] = viewTitles[view] || viewTitles.all;
  document.querySelectorAll(".main-nav .nav-link").forEach((button) => button.classList.remove("active"));
  const activeNavLink = [...document.querySelectorAll(".main-nav .nav-link")].find((button) => button.dataset.view === view);
  if (activeNavLink) activeNavLink.classList.add("active");
  document.querySelector(".nav-dropdown-toggle").classList.toggle("active", view === "job" || view === "internship");
  document.querySelector("#listing-kicker").textContent = translateText(kicker);
  document.querySelector("#listing-title").innerHTML = `${escapeHTML(translateText(title))}<span class="heading-period">.</span>`;
  document.querySelector("#listings").scrollIntoView({ behavior: "smooth", block: "start" });
  renderListings();
}

function closeWorkMenu() {
  const button = document.querySelector(".nav-dropdown-toggle");
  const menu = document.querySelector("#work-menu");
  menu.hidden = true;
  button.setAttribute("aria-expanded", "false");
}

function toggleWorkMenu(button) {
  const menu = document.querySelector("#work-menu");
  const expanded = button.getAttribute("aria-expanded") === "true";
  menu.hidden = expanded;
  button.setAttribute("aria-expanded", String(!expanded));
}

function renderServiceDirectory() {
  const query = document.querySelector("#service-search").value.trim().toLowerCase();
  const matches = publicServiceTopics.filter((topic) =>
    [topic.category, topic.title, topic.summary, topic.examples].join(" ").toLowerCase().includes(query)
  );
  const directoryGrid = document.querySelector("#service-directory-grid");
  directoryGrid.innerHTML = matches.length
    ? matches.map((topic) => `
      <button class="service-topic-card" type="button" data-action="service-guide" data-service-id="${escapeHTML(topic.id)}">
        <span class="service-topic-icon" aria-hidden="true">${escapeHTML(topic.icon)}</span>
        <span class="service-topic-category">${escapeHTML(topic.category)}</span>
        <strong>${escapeHTML(topic.title)}</strong>
        <span class="service-topic-summary">${escapeHTML(topic.summary)}</span>
        <span class="service-topic-link">View guidance <span aria-hidden="true">↗</span></span>
      </button>`).join("")
    : '<p class="directory-empty">No service topics match that search. Try another keyword.</p>';
  translateDom(directoryGrid);
}

function showServiceGuide(serviceId) {
  const topic = publicServiceTopics.find((item) => item.id === serviceId);
  if (!topic) {
    showToast("That service topic could not be found.");
    return;
  }
  openModal(`
    <div class="service-guide">
      <p class="modal-eyebrow">PUBLIC SERVICE TOPIC · ${escapeHTML(topic.category)}</p>
      <h2 id="modal-title">${escapeHTML(topic.title)}</h2>
      <p class="modal-intro">${escapeHTML(topic.summary)}</p>
      <div class="service-guide-block">
        <h3>Examples to explore</h3>
        <p>${escapeHTML(topic.examples)}</p>
      </div>
      <div class="service-guide-block">
        <h3>Before you apply</h3>
        <ol>
          <li>Confirm that the service is currently offered and identify the responsible institution.</li>
          <li>Check eligibility, required documents, fees, and processing guidance on the official channel.</li>
          <li>Apply only through the institution's authorized channel and keep its reference or receipt.</li>
        </ol>
      </div>
      <div class="service-guide-note"><strong>Umufasha is an information directory.</strong> This topic is illustrative and may not correspond to a currently available online service. We do not submit applications, track agency status, take payments, or collect service documents.</div>
      <a class="button button-dark modal-submit service-official-link" href="https://irembo.gov.rw/" target="_blank" rel="noopener noreferrer">Check the official portal <span aria-hidden="true">↗</span></a>
    </div>`);
  modalBackdrop.querySelector(".modal").classList.add("modal-large");
}

function showCvBuilder() {
  const cv = readStored(cvStorageKey, {});
  openModal(`
    <p class="modal-eyebrow">YOUR PROFILE · SAVED ON THIS DEVICE</p>
    <h2 id="modal-title">Build your CV</h2>
    <p class="modal-intro">Share only the information you choose. This demo stores your CV in this browser, not in a shared employer database.</p>
    <form id="cv-form">
      <div class="form-field"><label for="cv-name">Name</label><input id="cv-name" name="name" maxlength="100" required value="${escapeHTML(cv.name || "")}" autocomplete="name"></div>
      <div class="form-field"><label for="cv-summary">Profile summary</label><textarea id="cv-summary" name="summary" maxlength="600" required placeholder="A short introduction based on your real experience.">${escapeHTML(cv.summary || "")}</textarea></div>
      <div class="form-field"><label for="cv-skills">Skills</label><textarea id="cv-skills" name="skills" maxlength="500" placeholder="List skills you can demonstrate.">${escapeHTML(cv.skills || "")}</textarea></div>
      <div class="form-field"><label for="cv-experience">Work experience</label><textarea id="cv-experience" name="experience" maxlength="1200" placeholder="Role, organization, and dates.">${escapeHTML(cv.experience || "")}</textarea></div>
      <div class="form-field"><label for="cv-education">Education & training</label><textarea id="cv-education" name="education" maxlength="800" placeholder="Course, institution, and year.">${escapeHTML(cv.education || "")}</textarea></div>
      <div class="form-field"><label for="cv-languages">Languages</label><input id="cv-languages" name="languages" maxlength="200" value="${escapeHTML(cv.languages || "")}" placeholder="Languages you speak"></div>
      <p class="form-hint">Only enter accurate information. Never include national ID numbers or sensitive documents in this demo CV.</p>
      <button class="button button-dark modal-submit" type="submit">Save and preview CV <span aria-hidden="true">↗</span></button>
      <button class="button button-outline modal-submit" type="button" data-action="dashboard">Upload a PDF CV and profile photo</button>
    </form>`);
}

function showCvPreview(cv) {
  const sections = [
    ["Profile", cv.summary],
    ["Skills", cv.skills],
    ["Work experience", cv.experience],
    ["Education & training", cv.education],
    ["Languages", cv.languages]
  ].filter(([, value]) => value && value.trim());
  openModal(`
    <div class="cv-preview">
      <p class="modal-eyebrow">UMUFASHA CV PREVIEW</p>
      <h2 id="modal-title">${escapeHTML(cv.name)}</h2>
      ${sections.map(([title, value]) => `<section class="cv-preview-section"><h3>${escapeHTML(title)}</h3><p>${escapeHTML(value)}</p></section>`).join("")}
      <div class="modal-actions cv-preview-actions">
        <button class="button button-outline" type="button" data-action="cv-builder">Edit CV</button>
        <button class="button button-dark" type="button" data-action="print-cv">Print / Save as PDF <span aria-hidden="true">↗</span></button>
      </div>
      <p class="form-hint">Your saved CV is stored only in this browser. You choose where and with whom to share it.</p>
    </div>`);
  modalBackdrop.querySelector(".modal").classList.add("modal-large");
}

function handleCvSubmit(form) {
  const data = new FormData(form);
  const cv = Object.fromEntries(["name", "summary", "skills", "experience", "education", "languages"]
    .map((field) => [field, String(data.get(field) || "").trim()]));
  if (!persist(cvStorageKey, cv)) return;
  showCvPreview(cv);
  showToast("Your CV was saved on this device.");
}

function setCategory(category) {
  currentCategory = category;
  document.querySelectorAll(".category-card").forEach((button) => button.classList.toggle("selected", button.dataset.category === category));
  const title = category === "All" ? "Opportunities around you" : category;
  document.querySelector("#listing-title").innerHTML = `${escapeHTML(translateText(title))}<span class="heading-period">.</span>`;
  renderListings();
  document.querySelector("#listings").scrollIntoView({ behavior: "smooth", block: "start" });
}

function showPermitGuide() {
  showServiceGuide("construction");
}

function openModal(content) {
  modalContent.innerHTML = content;
  modalBackdrop.querySelector(".modal").classList.remove("modal-large");
  translateDom(modalContent);
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalBackdrop.querySelector(".modal-close").focus();
}

function closeModal() {
  pendingApplicationListing = null;
  pendingJobPost = false;
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  activeListingId = null;
}

function authSetupMessage() {
  if (!window.supabase) return "The authentication library didn't load. Check your internet connection and reload.";
  if (!authConfig.url || !authConfig.anonKey) return "Add your Supabase project URL and publishable key to auth-config.js to enable account access.";
  return "Supabase authentication could not be initialized. Check the project URL and publishable key.";
}

function authRedirectUrl() {
  const redirect = new URL(window.location.href);
  redirect.search = "";
  redirect.hash = "";
  return redirect.toString();
}

function setAuthFeedback(message, success = false) {
  const feedback = document.querySelector("#auth-feedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle("is-success", success);
  feedback.hidden = !message;
}

function showAuthForm(mode = "login") {
  const isSignup = mode === "signup";
  const notice = authClient ? "" : `<p class="auth-notice" role="status">${escapeHTML(authSetupMessage())}</p>`;
  openModal(`
    <p class="modal-eyebrow">YOUR NEIGHBORHOOD, CONNECTED</p>
    <h2 id="modal-title">${isSignup ? "Create your account" : "Welcome back"}</h2>
    <p class="modal-intro">${isSignup ? "Join Umufasha and explore services and work opportunities." : "Log in to your Umufasha account."}</p>
    ${notice}
    <form id="auth-form" data-mode="${isSignup ? "signup" : "login"}">
      ${isSignup ? '<div class="form-field"><label for="auth-name">Your name</label><input id="auth-name" name="name" autocomplete="name" maxlength="80" required></div>' : ""}
      <div class="form-field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" autocomplete="email" required></div>
      <div class="form-field"><label for="auth-password">Password</label><input id="auth-password" name="password" type="password" autocomplete="${isSignup ? "new-password" : "current-password"}" minlength="8" required></div>
      ${isSignup ? "" : '<button class="auth-forgot" type="button" data-action="forgot-password">Forgot your password?</button>'}
      <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite" hidden></p>
      <button class="button button-dark modal-submit" type="submit">${isSignup ? "Create account" : "Log in"} <span aria-hidden="true">↗</span></button>
    </form>
    <div class="auth-divider"><span>or continue with</span></div>
    <div class="auth-providers">
      <button class="auth-provider" type="button" data-provider="google"><span class="auth-provider-mark" aria-hidden="true">G</span>Google</button>
      <button class="auth-provider" type="button" data-provider="facebook"><span class="auth-provider-mark facebook" aria-hidden="true">f</span>Facebook</button>
    </div>
    <p class="auth-switch">${isSignup ? "Already have an account?" : "New to Umufasha?"} <button type="button" data-action="${isSignup ? "show-auth-login" : "show-auth-signup"}">${isSignup ? "Log in" : "Create an account"}</button></p>`);
}

function showPasswordResetRequest() {
  openModal(`
    <p class="modal-eyebrow">ACCOUNT RECOVERY</p>
    <h2 id="modal-title">Reset your password</h2>
    <p class="modal-intro">Enter the email address on your account and we’ll send you a secure reset link.</p>
    ${authClient ? "" : `<p class="auth-notice" role="status">${escapeHTML(authSetupMessage())}</p>`}
    <form id="auth-reset-request-form">
      <div class="form-field"><label for="reset-email">Email address</label><input id="reset-email" name="email" type="email" autocomplete="email" required></div>
      <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite" hidden></p>
      <button class="button button-dark modal-submit" type="submit">Send reset link</button>
    </form>
    <p class="auth-switch"><button type="button" data-action="show-auth-login">Back to log in</button></p>`);
}

function showPasswordUpdateForm() {
  openModal(`
    <p class="modal-eyebrow">ACCOUNT RECOVERY</p>
    <h2 id="modal-title">Choose a new password</h2>
    <p class="modal-intro">Use at least 8 characters for your new password.</p>
    <form id="auth-update-form">
      <div class="form-field"><label for="new-password">New password</label><input id="new-password" name="password" type="password" autocomplete="new-password" minlength="8" required></div>
      <div class="form-field"><label for="confirm-password">Confirm new password</label><input id="confirm-password" name="confirm-password" type="password" autocomplete="new-password" minlength="8" required></div>
      <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite" hidden></p>
      <button class="button button-dark modal-submit" type="submit">Save new password</button>
    </form>`);
}

function setAuthenticatedUser(user) {
  if (authUser?.id !== user?.id) isAdmin = false;
  authUser = user;
  if (!user) avatarImage.src = defaultAvatarUrl;
  loginButton.dataset.action = user ? "logout" : "login";
  loginButton.textContent = translateText(user ? "Log out" : "Log in");
  joinButton.classList.toggle("auth-hidden", Boolean(user));
  avatarButton.classList.toggle("auth-hidden", !user);
  const displayName = user?.user_metadata?.display_name || user?.email || "your account";
  avatarButton.setAttribute("aria-label", `Open ${displayName}'s dashboard`);
  avatarButton.title = displayName;
}

async function checkAdminAccess(user) {
  if (!authClient || !user) {
    isAdmin = false;
    return;
  }
  const userId = user.id;
  try {
    const { data, error } = await authClient.rpc("is_umufasha_admin");
    if (error) throw error;
    if (authUser?.id !== userId) return;
    isAdmin = Boolean(data);
  } catch (error) {
    if (authUser?.id !== userId) return;
    isAdmin = false;
    console.error("Could not verify administrator access.", error);
  }
}

function initializeAuth() {
  setAuthenticatedUser(null);
  if (!authClient) return;
  authClient.auth.onAuthStateChange((event, session) => {
    setAuthenticatedUser(session?.user || null);
    void checkAdminAccess(session?.user || null);
    void refreshSharedListings();
    if (session?.user && event !== "TOKEN_REFRESHED") {
      setTimeout(() => {
        void ensureProfile(session.user).catch((error) => {
          console.error("Could not save your Supabase profile.", error);
          showToast("You're signed in, but your profile setup needs attention.");
        });
      }, 0);
    }
    if (event === "PASSWORD_RECOVERY") {
      showPasswordUpdateForm();
    }
  });
  authClient.auth.getSession().then(({ data, error }) => {
    if (error) throw error;
    setAuthenticatedUser(data.session?.user || null);
    return checkAdminAccess(data.session?.user || null);
  }).catch((error) => {
    console.error("Could not restore the Supabase session.", error);
    showToast("We couldn't restore your session. Please log in again.");
  });
}

async function submitAuthForm(form) {
  if (!authClient) {
    setAuthFeedback(authSetupMessage());
    return;
  }
  const values = new FormData(form);
  const email = String(values.get("email")).trim();
  const password = String(values.get("password"));
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  setAuthFeedback("");
  try {
    const result = form.dataset.mode === "signup"
      ? await authClient.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: String(values.get("name")).trim() },
          emailRedirectTo: authRedirectUrl()
        }
      })
      : await authClient.auth.signInWithPassword({ email, password });
    if (result.error) {
      setAuthFeedback(result.error.message);
      return;
    }
    if (form.dataset.mode === "signup" && !result.data.session) {
      setAuthFeedback("Check your email for a confirmation link to finish creating your account.", true);
      return;
    }
    setAuthenticatedUser(result.data.user);
    await checkAdminAccess(result.data.user);
    if (form.dataset.mode === "signup") {
      try {
        await saveProfile({
          id: result.data.user.id,
          display_name: String(values.get("name")).trim(),
          email: result.data.user.email || email
        });
      } catch (error) {
        console.error("The account was created, but its profile could not be saved.", error);
        setAuthFeedback(`Your account was created, but profile setup failed: ${error instanceof Error ? error.message : "Please try again from your dashboard."}`);
        return;
      }
    }
    const applicationListing = pendingApplicationListing;
    const shouldPostJob = pendingJobPost;
    pendingApplicationListing = null;
    pendingJobPost = false;
    closeModal();
    showToast(form.dataset.mode === "signup" ? "Your account is ready." : "Welcome back.");
    if (applicationListing) void showApplicationForm(applicationListing);
    else if (shouldPostJob) showCreateForm("job");
    else if (form.dataset.mode === "signup") void showDashboard();
  } catch (error) {
    console.error("Authentication request failed.", error);
    setAuthFeedback(error instanceof Error ? error.message : "Authentication failed. Please try again.");
  } finally {
    button.disabled = false;
  }
}

async function submitPasswordReset(form) {
  if (!authClient) {
    setAuthFeedback(authSetupMessage());
    return;
  }
  const email = String(new FormData(form).get("email")).trim();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  setAuthFeedback("");
  try {
    const { error } = await authClient.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl() });
    if (error) {
      setAuthFeedback(error.message);
      return;
    }
    setAuthFeedback("If an account exists for that email, a password reset link is on its way.", true);
  } catch (error) {
    console.error("Password reset request failed.", error);
    setAuthFeedback(error instanceof Error ? error.message : "We couldn't request a reset link. Please try again.");
  } finally {
    button.disabled = false;
  }
}

async function submitPasswordUpdate(form) {
  if (!authClient) {
    setAuthFeedback(authSetupMessage());
    return;
  }
  const values = new FormData(form);
  const password = String(values.get("password"));
  if (password !== String(values.get("confirm-password"))) {
    setAuthFeedback("The passwords don't match.");
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  setAuthFeedback("");
  try {
    const { error } = await authClient.auth.updateUser({ password });
    if (error) {
      setAuthFeedback(error.message);
      return;
    }
    closeModal();
    showToast("Your password has been updated.");
  } catch (error) {
    console.error("Password update failed.", error);
    setAuthFeedback(error instanceof Error ? error.message : "We couldn't update your password. Please try again.");
  } finally {
    button.disabled = false;
  }
}

async function startOAuth(provider) {
  if (!authClient) {
    setAuthFeedback(authSetupMessage());
    return;
  }
  try {
    const { error } = await authClient.auth.signInWithOAuth({
      provider,
      options: { redirectTo: authRedirectUrl() }
    });
    if (error) setAuthFeedback(error.message);
  } catch (error) {
    console.error(`${provider} sign-in failed.`, error);
    setAuthFeedback(error instanceof Error ? error.message : "Social sign-in failed. Please try again.");
  }
}

async function signOut() {
  if (!authClient) {
    showAuthForm("login");
    setAuthFeedback(authSetupMessage());
    return;
  }
  try {
    const { error } = await authClient.auth.signOut();
    if (error) {
      showToast(error.message);
      return;
    }
    setAuthenticatedUser(null);
    closeModal();
    showToast("You've been logged out.");
  } catch (error) {
    console.error("Could not sign out.", error);
    showToast(error instanceof Error ? error.message : "We couldn't log you out. Please try again.");
  }
}

function showCreateForm(type = "service") {
  if (type === "job" && !authUser) {
    pendingJobPost = true;
    showAuthForm("login");
    setAuthFeedback("Log in or create an account to post a job.");
    return;
  }
  const isJob = type === "job";
  const heading = isJob ? "Post a job" : type === "request" ? "Tell your neighbors what you need" : "Share what you do";
  const description = isJob
    ? "Share a clear, detailed role with job seekers across Rwanda."
    : type === "request" ? "A clear request helps the right person find you." : "A little about your work goes a long way in your neighborhood.";
  openModal(`
    <p class="modal-eyebrow">${isJob ? "GROW YOUR TEAM" : "A GOOD THING STARTS HERE"}</p>
    <h2 id="modal-title">${heading}</h2>
    <p class="modal-intro">${description}</p>
    <form id="${isJob ? "job-listing-form" : "create-form"}" data-type="${escapeHTML(type)}">
      <div class="form-grid">
        ${isJob ? "" : `<div class="form-field"><label for="listing-type">I want to</label><select id="listing-type" name="type"><option value="service"${type === "service" ? " selected" : ""}>Offer a service</option><option value="request"${type === "request" ? " selected" : ""}>Ask for help</option></select></div>`}
        <div class="form-field"><label for="listing-category">Category</label><select id="listing-category" name="category">${listingCategories.map((category) => `<option>${escapeHTML(category)}</option>`).join("")}</select></div>
        <div class="form-field full"><label for="listing-title-input">${isJob ? "Job title" : "Give it a title"}</label><input id="listing-title-input" name="title" maxlength="${isJob ? 100 : 70}" required placeholder="${isJob ? "e.g. Construction project manager" : "e.g. Patient math tutor available"}"></div>
        <div class="form-field full"><label for="listing-description-input">${isJob ? "Role, responsibilities, and qualifications" : "A few more details"}</label><textarea id="listing-description-input" name="description" maxlength="${isJob ? 2000 : 600}" required placeholder="${isJob ? "Describe the role, responsibilities, required experience, and how to apply." : "What should your neighbors know?"}"></textarea></div>
        <div class="form-field"><label for="listing-location-input">District / sector</label><input id="listing-location-input" name="location" maxlength="${isJob ? 120 : 60}" required placeholder="e.g. Gasabo, Kigali"></div>
        <div class="form-field"><label for="listing-price-input">${isJob ? "Salary / compensation" : "Price or budget"}</label><input id="listing-price-input" name="price" maxlength="50" placeholder="${isJob ? "e.g. 500,000 RWF" : "e.g. From $20"}"></div>
        ${isJob ? `
          <div class="form-field"><label for="job-employment-type">Employment type</label><select id="job-employment-type" name="employment_type" required><option value="">Select employment type</option><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Temporary</option><option>Internship</option><option>Freelance</option></select></div>
        <div class="form-field"><label for="job-compensation-unit">Compensation period</label><select id="job-compensation-unit" name="unit"><option>per month</option><option>per year</option><option>per hour</option><option>Negotiable</option></select></div>
        <div class="form-field"><label for="job-deadline">Application deadline</label><input id="job-deadline" name="application_deadline" type="date" min="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="form-field full"><label for="job-employer">Employer / organization</label><input id="job-employer" name="name" maxlength="100" required value="${escapeHTML(authUser.user_metadata?.display_name || "")}" placeholder="Organization or company name"></div>` : ""}
      </div>
      <p class="form-hint">${isJob ? "Job posts are sent to Umufasha administrators for review before appearing publicly. Do not include sensitive personal information." : authUser && type !== "request" ? "Your listing will be sent to Umufasha administrators for review before it appears publicly." : "This listing is saved to this browser in the demo. Avoid sharing personal contact details publicly."} Construction profiles are sample listings; verify professional credentials before hiring.</p>
      <p class="auth-feedback" id="create-feedback" role="status" aria-live="polite" hidden></p>
      <button class="button button-dark modal-submit" type="submit">${isJob ? "Submit job for review" : "Publish listing"} <span>↗</span></button>
    </form>`);
  if (isJob) modalBackdrop.querySelector(".modal").classList.add("modal-large");
}

function showDetail(listing) {
  activeListingId = listing.id;
  const type = escapeHTML(listing.type);
  const applied = applications.includes(listing.id);
  openModal(`
    <img class="detail-photo" src="${escapeHTML(listing.photo)}" alt="">
    <div class="detail-topline"><span class="detail-badge ${type}">${escapeHTML(typeName(listing.type))}</span><span class="detail-category">${escapeHTML(listing.category)}</span></div>
    <h2 id="modal-title">${escapeHTML(listing.title)}</h2>
    ${listing.sample ? '<p class="auth-notice" role="note">Sample profile for demonstration only. This provider is not verified or available through this demo.</p>' : ""}
    <p class="detail-description">${escapeHTML(listing.description)}</p>
    ${listing.category === "Construction & building" ? '<div class="permit-guide-inline"><strong>Working on a building project?</strong><span>Review common Rwanda permit steps and professional requirements.</span><button class="text-link" type="button" data-action="permit-guide">Open permit guide <span aria-hidden="true">↗</span></button></div>' : ""}
    <div class="detail-facts"><span>⌖ ${escapeHTML(listing.location)}</span><span>◷ ${escapeHTML(listing.posted || "Just now")}</span>${listing.employment_type ? `<span>${escapeHTML(listing.employment_type)}</span>` : ""}${listing.application_deadline ? `<span>Apply by ${escapeHTML(listing.application_deadline)}</span>` : ""}<strong>${escapeHTML(listing.price)} ${escapeHTML(listing.unit || "")}</strong></div>
    <div class="detail-provider"><img src="${escapeHTML(listing.avatar)}" alt=""><div><strong>${escapeHTML(listing.name)}${listing.verified ? ' <span class="provider-verified">✓ Verified</span>' : ""}</strong><span>Neighbor · ★ ${escapeHTML(listing.rating || "New here")}</span></div></div>
    <button class="button button-dark modal-submit" type="button" data-action="apply-to-listing" data-id="${escapeHTML(listing.id)}"${applied ? " disabled" : ""}>${applied ? "Application sent" : listing.type === "job" ? "Apply for this job" : listing.type === "request" ? "Reply to request" : "Request this service"} <span>↗</span></button>`);
}

async function showApplicationForm(listing) {
  if (!authUser) {
    pendingApplicationListing = listing;
    showAuthForm("login");
    setAuthFeedback("Log in or create an account to continue with your application.");
    return;
  }
  openModal('<p class="modal-eyebrow">YOUR APPLICATION</p><h2 id="modal-title">Loading your profile…</h2>');
  try {
    const profile = await ensureProfile(authUser);
    openModal(`
      <p class="modal-eyebrow">YOUR APPLICATION</p>
      <h2 id="modal-title">${listing.type === "job" ? "Apply for this job" : listing.type === "request" ? "Reply to this request" : "Request this service"}</h2>
      <p class="modal-intro">Applying to <strong>${escapeHTML(listing.title)}</strong>. Complete your profile details and attach your PDF resume or required document.</p>
      <form id="application-form" data-listing-id="${escapeHTML(listing.id)}">
        <div class="form-grid">
          <div class="form-field"><label for="application-name">Full name</label><input id="application-name" name="display_name" maxlength="100" required value="${escapeHTML(profile.display_name || "")}" autocomplete="name"></div>
          <div class="form-field"><label for="application-email">Email address</label><input id="application-email" name="email" type="email" readonly required value="${escapeHTML(authUser.email || profile.email || "")}" autocomplete="email"></div>
          <div class="form-field"><label for="application-phone">Phone number</label><input id="application-phone" name="phone" type="tel" maxlength="40" required value="${escapeHTML(profile.phone || "")}" autocomplete="tel"></div>
          <div class="form-field"><label for="application-headline">Professional headline</label><input id="application-headline" name="headline" maxlength="120" required value="${escapeHTML(profile.headline || "")}" placeholder="e.g. Experienced electrician"></div>
          <div class="form-field full"><label for="application-bio">Profile summary / experience</label><textarea id="application-bio" name="bio" maxlength="1000" required>${escapeHTML(profile.bio || "")}</textarea></div>
          <div class="form-field full"><label for="application-message">Message to the employer / provider</label><textarea id="application-message" name="message" maxlength="2000" required placeholder="Introduce yourself and explain why you are a good fit."></textarea></div>
          <div class="form-field full"><label for="application-document">Required document (PDF, up to 10 MB)</label><input id="application-document" name="document" type="file" accept="application/pdf,.pdf" required></div>
        </div>
        <p class="form-hint">Your application details and document will be available to the Umufasha admin team. A notification email will be sent to husaynomar2020@gmail.com. Your document is stored privately.</p>
        <p class="auth-feedback" id="application-feedback" role="status" aria-live="polite" hidden></p>
        <button class="button button-dark modal-submit" type="submit">Send application</button>
      </form>`);
    modalBackdrop.querySelector(".modal").classList.add("modal-large");
  } catch (error) {
    console.error("Could not prepare your application.", error);
    openModal(`
      <p class="modal-eyebrow">YOUR APPLICATION</p>
      <h2 id="modal-title">Profile unavailable</h2>
      <p class="auth-notice" role="alert">${escapeHTML(error instanceof Error ? error.message : "Your profile could not be loaded.")}</p>
      <button class="button button-dark modal-submit" type="button" data-action="dashboard">Review your profile</button>`);
  }
}

async function submitApplication(form) {
  if (!authClient || !authUser) {
    showAuthForm("login");
    setAuthFeedback("Log in to send an application.");
    return;
  }
  const listing = getAllListings().find((item) => item.id === form.dataset.listingId);
  if (!listing) {
    showToast("This listing is no longer available.");
    return;
  }
  const values = new FormData(form);
  const file = values.get("document");
  const feedback = form.querySelector("#application-feedback");
  const button = form.querySelector('button[type="submit"]');
  if (!(file instanceof File) || !file.size) {
    feedback.textContent = "Choose a PDF document to continue.";
    feedback.hidden = false;
    return;
  }
  if (file.type !== "application/pdf" || file.size > maxCvBytes) {
    feedback.textContent = file.type !== "application/pdf"
      ? "The required document must be a PDF."
      : "The PDF must be 10 MB or smaller.";
    feedback.hidden = false;
    return;
  }
  button.disabled = true;
  feedback.hidden = true;
  let documentPath = "";
  let applicationSaved = false;
  try {
    const applicant = {
      display_name: String(values.get("display_name")).trim(),
      email: String(values.get("email")).trim(),
      phone: String(values.get("phone")).trim(),
      headline: String(values.get("headline")).trim(),
      bio: String(values.get("bio")).trim()
    };
    await saveProfile({ id: authUser.id, ...applicant });
    documentPath = `${authUser.id}/${crypto.randomUUID()}.pdf`;
    const { error: uploadError } = await authClient.storage.from(applicationBucket).upload(documentPath, file, {
      cacheControl: "3600",
      contentType: "application/pdf",
      upsert: false
    });
    if (uploadError) throw uploadError;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const { data, error } = await authClient.from("applications").insert({
      user_id: authUser.id,
      listing_id: uuidPattern.test(listing.id) ? listing.id : null,
      listing_title: listing.title,
      listing_type: listing.type,
      applicant_name: applicant.display_name,
      applicant_email: applicant.email,
      applicant_phone: applicant.phone,
      applicant_headline: applicant.headline,
      applicant_bio: applicant.bio,
      message: String(values.get("message")).trim(),
      document_path: documentPath
    }).select("id").single();
    if (error) throw error;
    applicationSaved = true;
    let emailError = null;
    try {
      const notification = await authClient.functions.invoke("notify-application", {
        body: { application_id: data.id }
      });
      emailError = notification.error;
    } catch (error) {
      emailError = error;
    }
    const nextApplications = [...new Set([...applications, listing.id])];
    persist(storageKeys.applications, nextApplications);
    applications = nextApplications;
    closeModal();
    showToast(emailError
      ? "Application saved to the admin inbox, but its email notification failed. Please contact Umufasha support."
      : "Application sent to the Umufasha admin inbox and email.");
    if (emailError) console.error("The application was saved, but its email notification failed.", emailError);
  } catch (error) {
    if (documentPath && !applicationSaved) {
      const { error: cleanupError } = await authClient.storage.from(applicationBucket).remove([documentPath]);
      if (cleanupError) console.error("Could not clean up an incomplete application document.", cleanupError);
    }
    console.error("Could not submit the application.", error);
    feedback.textContent = error instanceof Error ? error.message : "Your application could not be sent. Please try again.";
    feedback.hidden = false;
    button.disabled = false;
  }
}

async function submitContactForm(form) {
  const feedback = form.querySelector("#contact-feedback");
  const button = form.querySelector('button[type="submit"]');
  if (!authClient) {
    feedback.textContent = authSetupMessage();
    feedback.setAttribute("role", "alert");
    feedback.hidden = false;
    return;
  }
  const values = new FormData(form);
  const messageId = crypto.randomUUID();
  button.disabled = true;
  feedback.hidden = true;
  try {
    const { error } = await authClient.from("contact_messages").insert({
      id: messageId,
      name: String(values.get("name")).trim(),
      email: String(values.get("email")).trim(),
      topic: String(values.get("topic")).trim(),
      message: String(values.get("message")).trim()
    });
    if (error) throw error;

    let emailError = null;
    try {
      const notification = await authClient.functions.invoke("notify-contact", {
        body: { message_id: messageId }
      });
      emailError = notification.error;
    } catch (error) {
      emailError = error;
    }

    form.reset();
    feedback.setAttribute("role", "status");
    feedback.textContent = emailError
      ? "Your message was saved for the Umufasha team, but the email notification failed. You can also reach us at husaynomar2020@gmail.com."
      : "Thank you. Your message has been sent to the Umufasha team.";
    feedback.hidden = false;
    if (emailError) console.error("The contact message was saved, but its email notification failed.", emailError);
  } catch (error) {
    console.error("Could not submit the contact message.", error);
    feedback.textContent = error instanceof Error
      ? `Your message could not be submitted: ${error.message}`
      : "Your message could not be submitted. Please try again.";
    feedback.setAttribute("role", "alert");
    feedback.hidden = false;
  } finally {
    button.disabled = false;
  }
}

function profileSetupError(error) {
  const message = error instanceof Error ? error.message : String(error);
  openModal(`
    <p class="modal-eyebrow">ACCOUNT SETUP</p>
    <h2 id="modal-title">Your profile needs setup</h2>
    <p class="modal-intro">Your account is signed in, but Umufasha could not load its profile from Supabase.</p>
    <p class="auth-notice" role="alert">${escapeHTML(message)}</p>
    <p class="form-hint">Make sure the Umufasha profile table and private file bucket have been created using the setup SQL in the project README.</p>
    <button class="button button-dark modal-submit" type="button" data-action="dashboard">Try again</button>`);
}

async function saveProfile(profile) {
  if (!authClient || !authUser) throw new Error("Sign in before saving a profile.");
  const { data, error } = await authClient
    .from("profiles")
    .upsert({ ...profile, id: authUser.id }, { onConflict: "id" })
    .select("id, display_name, email, phone, headline, bio, avatar_path, cv_path, approval_status")
    .single();
  if (error) throw error;
  return data;
}

async function ensureProfile(user) {
  if (!authClient || !user) throw new Error("Sign in before opening your profile.");
  const { data, error } = await authClient
    .from("profiles")
    .select("id, display_name, email, phone, headline, bio, avatar_path, cv_path, approval_status")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return data;
  return saveProfile({
    id: user.id,
    display_name: user.user_metadata?.display_name || "",
    email: user.email || "",
    phone: user.user_metadata?.phone || ""
  });
}

async function getPrivateFileUrl(path, download = false) {
  if (!path) return "";
  const { data, error } = await authClient.storage
    .from(profileBucket)
    .createSignedUrl(path, 60 * 60, download ? { download: true } : {});
  if (error) throw error;
  return data.signedUrl;
}

function renderDashboard(profile, avatarUrl = "", cvUrl = "") {
  const myListings = getAllListings().filter((listing) => listing.owner === "you").length;
  const approvalNotice = profile.approval_status === "approved"
    ? ""
    : `<p class="auth-notice" role="status">${profile.approval_status === "rejected"
      ? "Your registration was not approved. You can still use Umufasha while you contact support."
      : "Your registration is awaiting administrator review. You can continue using Umufasha while it is pending."}</p>`;
  openModal(`
    <p class="modal-eyebrow">YOUR UMUFASHA</p><h2 id="modal-title">Your dashboard</h2>
    <p class="modal-intro">${escapeHTML(authUser.email || "Your account")}</p>
    ${approvalNotice}
    <form id="profile-form">
      <div class="profile-avatar-preview"><img src="${escapeHTML(avatarUrl || defaultAvatarUrl)}" alt="Your profile photo"><span>Only you can access your private profile files.</span></div>
      <div class="form-grid">
        <div class="form-field"><label for="profile-name">Full name</label><input id="profile-name" name="display_name" maxlength="100" required value="${escapeHTML(profile.display_name || "")}" autocomplete="name"></div>
        <div class="form-field"><label for="profile-phone">Phone (optional)</label><input id="profile-phone" name="phone" type="tel" maxlength="40" value="${escapeHTML(profile.phone || "")}" autocomplete="tel"></div>
        <div class="form-field full"><label for="profile-headline">Professional headline (optional)</label><input id="profile-headline" name="headline" maxlength="120" value="${escapeHTML(profile.headline || "")}" placeholder="e.g. Junior accountant"></div>
        <div class="form-field full"><label for="profile-bio">About you (optional)</label><textarea id="profile-bio" name="bio" maxlength="1000">${escapeHTML(profile.bio || "")}</textarea></div>
        <div class="form-field"><label for="profile-avatar">Profile photo (JPG, PNG, or WebP; up to 5 MB)</label><input id="profile-avatar" name="avatar" type="file" accept="image/jpeg,image/png,image/webp"></div>
        <div class="form-field"><label for="profile-cv">CV / resume (PDF; up to 10 MB)</label><input id="profile-cv" name="cv" type="file" accept="application/pdf"></div>
      </div>
      <p class="form-hint">Your photo and CV are private. They are stored in Supabase and are not shared with employers unless you choose to share them.</p>
      <button class="button button-dark modal-submit" type="submit">Save profile and uploads <span aria-hidden="true">↗</span></button>
      ${cvUrl ? `<a class="profile-cv-link" href="${escapeHTML(cvUrl)}" target="_blank" rel="noopener noreferrer">Open your uploaded CV <span aria-hidden="true">↗</span></a>` : ""}
      <p class="auth-feedback" id="profile-feedback" role="status" aria-live="polite" hidden></p>
    </form>
    <div class="dashboard-stats"><div class="dashboard-stat"><strong>${myListings}</strong><span>Your listings</span></div><div class="dashboard-stat"><strong>${applications.length}</strong><span>Applications</span></div><div class="dashboard-stat"><strong>${saved.length}</strong><span>Saved</span></div></div>
    <div class="dashboard-section"><h3>Your activity</h3><div class="dashboard-row"><span>Listings you've shared</span><strong>${myListings}</strong></div><div class="dashboard-row"><span>Messages and applications</span><strong>${applications.length}</strong></div><div class="dashboard-row"><span>Things you've saved</span><strong>${saved.length}</strong></div></div>
    <div class="dashboard-section modal-actions"><button class="button button-outline" data-action="show-saved">View saved</button><button class="button button-outline" data-action="cv-builder">Build a CV</button><button class="button button-dark" data-action="create-listing">Share a service <span>↗</span></button></div>
    ${isAdmin ? '<div class="dashboard-section"><button class="button button-dark admin-open-button" type="button" data-action="admin-console">Open admin console</button></div>' : ""}
    <p class="form-hint">Your profile and shared service/job listings are stored in Supabase. Saved items and applications remain local to this browser.</p>
    <button class="auth-forgot" type="button" data-action="logout">Log out</button>`);
  avatarImage.src = avatarUrl || defaultAvatarUrl;
}

async function showDashboard() {
  if (!authUser) {
    showAuthForm("login");
    return;
  }
  if (!authClient) {
    showToast(authSetupMessage());
    return;
  }
  await checkAdminAccess(authUser);
  openModal('<p class="modal-eyebrow">YOUR UMUFASHA</p><h2 id="modal-title">Loading your profile…</h2>');
  try {
    const profile = await ensureProfile(authUser);
    const [avatarUrl, cvUrl] = await Promise.all([
      getPrivateFileUrl(profile.avatar_path),
      getPrivateFileUrl(profile.cv_path, true)
    ]);
    renderDashboard(profile, avatarUrl, cvUrl);
  } catch (error) {
    console.error("Could not load your Supabase profile.", error);
    profileSetupError(error);
  }
}

function renderAdminConsole(registrations, adminListings, adminApplications, contactMessages) {
  const registrationRows = registrations.length
    ? registrations.map((profile) => `
      <article class="admin-row">
        <div><strong>${escapeHTML(profile.display_name || "New account")}</strong><span>${escapeHTML(profile.email)}</span><small>Joined ${escapeHTML(new Date(profile.created_at).toLocaleDateString())}</small></div>
        <div class="admin-row-actions"><span class="admin-status ${escapeHTML(profile.approval_status)}" aria-label="Registration status: ${escapeHTML(profile.approval_status)}">${escapeHTML(profile.approval_status)}</span>
          ${profile.approval_status !== "approved" ? `<button class="button button-outline" type="button" data-action="set-registration-status" data-id="${escapeHTML(profile.id)}" data-status="approved" aria-label="Approve registration for ${escapeHTML(profile.email)}">Approve</button>` : ""}
          ${profile.approval_status !== "rejected" ? `<button class="button button-outline" type="button" data-action="set-registration-status" data-id="${escapeHTML(profile.id)}" data-status="rejected" aria-label="Reject registration for ${escapeHTML(profile.email)}">Reject</button>` : ""}
        </div>
      </article>`).join("")
    : '<p class="form-hint">No registrations yet.</p>';
  const listingRows = adminListings.length
    ? adminListings.map((listing) => `
      <article class="admin-row">
        <div><strong>${escapeHTML(listing.title)}</strong><span>${escapeHTML(typeName(listing.type))} · ${escapeHTML(listing.location)}</span><small>${escapeHTML(listing.status)}</small></div>
        <div class="admin-row-actions">
          ${listing.status !== "published" ? `<button class="button button-outline" type="button" data-action="publish-admin-listing" data-id="${escapeHTML(listing.id)}" aria-label="Publish ${escapeHTML(listing.title)}">Publish</button>` : ""}
          <button class="button button-outline admin-remove-button" type="button" data-action="remove-admin-listing" data-id="${escapeHTML(listing.id)}" aria-label="Remove ${escapeHTML(listing.title)}">Remove</button>
        </div>
      </article>`).join("")
    : '<p class="form-hint">No shared service or job listings yet. Add the first one below.</p>';
  const applicationRows = adminApplications.length
    ? adminApplications.map((application) => `
      <article class="admin-row admin-application-row">
        <div>
          <strong>${escapeHTML(application.applicant_name)} · ${escapeHTML(application.listing_title)}</strong>
          <span>${escapeHTML(application.applicant_email)} · ${escapeHTML(application.applicant_phone)}</span>
          <span>${escapeHTML(application.applicant_headline)}</span>
          <p>${escapeHTML(application.message)}</p>
          <small>Submitted ${escapeHTML(new Date(application.created_at).toLocaleString())} · Email ${application.email_sent_at ? "sent" : "not sent"}</small>
        </div>
        <div class="admin-row-actions">
          ${application.document_url ? `<a class="button button-outline" href="${escapeHTML(application.document_url)}" target="_blank" rel="noopener noreferrer">Open PDF</a>` : `<span>${escapeHTML(application.document_error || "Document unavailable")}</span>`}
          <span class="admin-status ${escapeHTML(application.status)}">${escapeHTML(application.status)}</span>
          ${application.status !== "reviewed" ? `<button class="button button-outline" type="button" data-action="set-application-status" data-id="${escapeHTML(application.id)}" data-status="reviewed" aria-label="Mark ${escapeHTML(application.applicant_name)}'s application reviewed">Mark reviewed</button>` : ""}
          ${application.status !== "accepted" ? `<button class="button button-outline" type="button" data-action="set-application-status" data-id="${escapeHTML(application.id)}" data-status="accepted" aria-label="Accept ${escapeHTML(application.applicant_name)}'s application">Accept</button>` : ""}
          ${application.status !== "rejected" ? `<button class="button button-outline admin-remove-button" type="button" data-action="set-application-status" data-id="${escapeHTML(application.id)}" data-status="rejected" aria-label="Reject ${escapeHTML(application.applicant_name)}'s application">Reject</button>` : ""}
        </div>
      </article>`).join("")
    : '<p class="form-hint">No applications have been received.</p>';
  const contactRows = contactMessages.length
    ? contactMessages.map((message) => `
      <article class="admin-row">
        <div>
          <strong>${escapeHTML(message.name)} · ${escapeHTML(message.topic)}</strong>
          <span><a href="mailto:${escapeHTML(message.email)}">${escapeHTML(message.email)}</a></span>
          <p>${escapeHTML(message.message)}</p>
          <small>Received ${escapeHTML(new Date(message.created_at).toLocaleString())} · Email ${message.email_sent_at ? "sent" : "not sent"}</small>
        </div>
        <div class="admin-row-actions">
          <span class="admin-status ${escapeHTML(message.status)}">${escapeHTML(message.status)}</span>
          ${message.status !== "reviewed" ? `<button class="button button-outline" type="button" data-action="set-contact-status" data-id="${escapeHTML(message.id)}" data-status="reviewed" aria-label="Mark message from ${escapeHTML(message.name)} reviewed">Mark reviewed</button>` : ""}
          ${message.status !== "resolved" ? `<button class="button button-outline" type="button" data-action="set-contact-status" data-id="${escapeHTML(message.id)}" data-status="resolved" aria-label="Resolve message from ${escapeHTML(message.name)}">Resolve</button>` : ""}
        </div>
      </article>`).join("")
    : '<p class="form-hint">No contact messages have been received.</p>';
  openModal(`
    <p class="modal-eyebrow">UMUFASHA ADMINISTRATION</p>
    <h2 id="modal-title">Admin console</h2>
    <p class="modal-intro">Manage account registrations and shared service and job listings.</p>
    <section class="admin-section" aria-labelledby="admin-registrations-title">
      <h3 id="admin-registrations-title">Client registrations (${registrations.length})</h3>
      <div class="admin-list">${registrationRows}</div>
    </section>
    <section class="admin-section" aria-labelledby="admin-listings-title">
      <h3 id="admin-listings-title">Service and job listings (${adminListings.length})</h3>
      <div class="admin-list">${listingRows}</div>
    </section>
    <section class="admin-section" aria-labelledby="admin-applications-title">
      <h3 id="admin-applications-title">Application inbox (${adminApplications.length})</h3>
      <div class="admin-list">${applicationRows}</div>
    </section>
    <section class="admin-section" aria-labelledby="admin-contact-title">
      <h3 id="admin-contact-title">Contact inbox (${contactMessages.length})</h3>
      <div class="admin-list">${contactRows}</div>
    </section>
    <section class="admin-section" aria-labelledby="admin-add-listing-title">
      <h3 id="admin-add-listing-title">Add a shared listing</h3>
      <form id="admin-listing-form">
        <div class="form-grid">
          <div class="form-field"><label for="admin-listing-type">Listing type</label><select id="admin-listing-type" name="type" required><option value="service">Service</option><option value="job">Job</option></select></div>
          <div class="form-field"><label for="admin-listing-category">Category</label><select id="admin-listing-category" name="category">${listingCategories.map((category) => `<option>${escapeHTML(category)}</option>`).join("")}</select></div>
          <div class="form-field full"><label for="admin-listing-title">Title</label><input id="admin-listing-title" name="title" maxlength="100" required></div>
          <div class="form-field full"><label for="admin-listing-description">Description</label><textarea id="admin-listing-description" name="description" maxlength="2000" required></textarea></div>
          <div class="form-field"><label for="admin-listing-location">Location</label><input id="admin-listing-location" name="location" maxlength="120" required></div>
          <div class="form-field"><label for="admin-listing-price">Price or salary</label><input id="admin-listing-price" name="price" maxlength="50" value="Let's talk"></div>
          <div class="form-field"><label for="admin-listing-unit">Price unit</label><input id="admin-listing-unit" name="unit" maxlength="60" value="Negotiable"></div>
          <div class="form-field"><label for="admin-listing-name">Provider / employer</label><input id="admin-listing-name" name="name" maxlength="100" value="Umufasha team" required></div>
        </div>
        <p class="auth-feedback" id="admin-feedback" role="status" aria-live="polite" hidden></p>
        <button class="button button-dark modal-submit" type="submit">Add and publish listing</button>
      </form>
    </section>`);
  modalBackdrop.querySelector(".modal").classList.add("modal-large");
}

async function openAdminConsole() {
  if (!authClient || !authUser || !isAdmin) {
    showToast("Administrator access is required.");
    return;
  }
  openModal('<p class="modal-eyebrow">UMUFASHA ADMINISTRATION</p><h2 id="modal-title">Loading admin console…</h2>');
  try {
    const [profilesResult, listingsResult, applicationsResult, contactMessagesResult] = await Promise.all([
      authClient.from("profiles").select("id, display_name, email, approval_status, created_at").order("created_at", { ascending: false }),
      authClient.from("listings").select("id, type, title, location, status").order("created_at", { ascending: false }),
      authClient.from("applications").select("*").order("created_at", { ascending: false }),
      authClient.from("contact_messages").select("*").order("created_at", { ascending: false })
    ]);
    if (profilesResult.error) throw profilesResult.error;
    if (listingsResult.error) throw listingsResult.error;
    if (applicationsResult.error) throw applicationsResult.error;
    if (contactMessagesResult.error) throw contactMessagesResult.error;
    const adminApplications = await Promise.all((applicationsResult.data || []).map(async (application) => {
      try {
        const { data, error } = await authClient.storage
          .from(applicationBucket)
          .createSignedUrl(application.document_path, 60 * 60);
        if (error) throw error;
        return { ...application, document_url: data.signedUrl };
      } catch (error) {
        console.error(`Could not create a private link for application ${application.id}.`, error);
        return { ...application, document_error: "Document link unavailable" };
      }
    }));
    renderAdminConsole(profilesResult.data || [], listingsResult.data || [], adminApplications, contactMessagesResult.data || []);
  } catch (error) {
    console.error("Could not load the admin console.", error);
    openModal(`
      <p class="modal-eyebrow">UMUFASHA ADMINISTRATION</p>
      <h2 id="modal-title">Admin console unavailable</h2>
      <p class="auth-notice" role="alert">${escapeHTML(error instanceof Error ? error.message : "The admin data could not be loaded.")}</p>
      <p class="form-hint">Check that the latest Supabase setup SQL has been run and that this account is on the admin allowlist.</p>
      <button class="button button-dark modal-submit" type="button" data-action="admin-console">Try again</button>`);
  }
}

async function setRegistrationStatus(button) {
  if (!authClient || !isAdmin) return;
  button.disabled = true;
  try {
    const { error } = await authClient.rpc("admin_set_registration_status", {
      target_user_id: button.dataset.id,
      new_status: button.dataset.status
    });
    if (error) throw error;
    await openAdminConsole();
  } catch (error) {
    console.error("Could not update the registration status.", error);
    showToast(error instanceof Error ? error.message : "The registration status could not be updated.");
    button.disabled = false;
  }
}

async function submitAdminListing(form) {
  if (!authClient || !isAdmin) return;
  const values = new FormData(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { error } = await authClient.from("listings").insert({
      type: String(values.get("type")),
      category: String(values.get("category")),
      title: String(values.get("title")).trim(),
      description: String(values.get("description")).trim(),
      location: String(values.get("location")).trim(),
      price: String(values.get("price")).trim() || "Let's talk",
      unit: String(values.get("unit")).trim() || "Negotiable",
      name: String(values.get("name")).trim(),
      status: "published",
      created_by: authUser.id
    });
    if (error) throw error;
    await refreshSharedListings();
    await refreshListingNotifications();
    showToast("The shared listing was published.");
    await openAdminConsole();
  } catch (error) {
    console.error("Could not add the shared listing.", error);
    const feedback = form.querySelector("#admin-feedback");
    feedback.textContent = error instanceof Error ? error.message : "The listing could not be added.";
    feedback.hidden = false;
    button.disabled = false;
  }
}

async function updateAdminListing(button, changes) {
  if (!authClient || !isAdmin) return;
  button.disabled = true;
  try {
    const { error } = await authClient.from("listings").update(changes).eq("id", button.dataset.id);
    if (error) throw error;
    await refreshSharedListings();
    await refreshListingNotifications();
    await openAdminConsole();
  } catch (error) {
    console.error("Could not update the shared listing.", error);
    showToast(error instanceof Error ? error.message : "The listing could not be updated.");
    button.disabled = false;
  }
}

async function removeAdminListing(button) {
  if (!authClient || !isAdmin) return;
  button.disabled = true;
  try {
    const { error } = await authClient.from("listings").delete().eq("id", button.dataset.id);
    if (error) throw error;
    await refreshSharedListings();
    await refreshListingNotifications();
    await openAdminConsole();
  } catch (error) {
    console.error("Could not remove the shared listing.", error);
    showToast(error instanceof Error ? error.message : "The listing could not be removed.");
    button.disabled = false;
  }
}

async function updateApplicationStatus(button) {
  if (!authClient || !isAdmin) return;
  button.disabled = true;
  try {
    const { error } = await authClient.from("applications")
      .update({ status: button.dataset.status })
      .eq("id", button.dataset.id);
    if (error) throw error;
    await openAdminConsole();
  } catch (error) {
    console.error("Could not update the application status.", error);
    showToast(error instanceof Error ? error.message : "The application status could not be updated.");
    button.disabled = false;
  }
}

async function updateContactMessageStatus(button) {
  if (!authClient || !isAdmin) return;
  button.disabled = true;
  try {
    const { error } = await authClient.from("contact_messages")
      .update({ status: button.dataset.status })
      .eq("id", button.dataset.id);
    if (error) throw error;
    await openAdminConsole();
  } catch (error) {
    console.error("Could not update the contact message status.", error);
    showToast(error instanceof Error ? error.message : "The contact message status could not be updated.");
    button.disabled = false;
  }
}

function validateProfileFile(file, type) {
  if (!file) return;
  const imageTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };
  if (type === "avatar") {
    if (!imageTypes[file.type]) throw new Error("Choose a JPG, PNG, or WebP profile photo.");
    if (file.size > maxAvatarBytes) throw new Error("Your profile photo must be 5 MB or smaller.");
  } else {
    if (file.type !== "application/pdf") throw new Error("Choose a PDF file for your CV.");
    if (file.size > maxCvBytes) throw new Error("Your CV must be 10 MB or smaller.");
  }
}

async function uploadProfileFile(file, folder, extension) {
  const path = `${authUser.id}/${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await authClient.storage.from(profileBucket).upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: false
  });
  if (error) throw error;
  return path;
}

function setProfileFeedback(message, success = false) {
  const feedback = document.querySelector("#profile-feedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.classList.toggle("is-success", success);
  feedback.hidden = !message;
}

async function saveDashboardProfile(form) {
  if (!authClient || !authUser) {
    setProfileFeedback("Sign in again before saving profile files.");
    return;
  }
  const data = new FormData(form);
  const avatar = data.get("avatar");
  const cv = data.get("cv");
  const avatarFile = avatar instanceof File && avatar.size ? avatar : null;
  const cvFile = cv instanceof File && cv.size ? cv : null;
  const button = form.querySelector('button[type="submit"]');
  const uploadedPaths = [];
  let profileSaved = false;
  button.disabled = true;
  setProfileFeedback("");
  try {
    validateProfileFile(avatarFile, "avatar");
    validateProfileFile(cvFile, "cv");
    const profile = await ensureProfile(authUser);
    let avatarPath = profile.avatar_path;
    let cvPath = profile.cv_path;
    if (avatarFile) {
      avatarPath = await uploadProfileFile(avatarFile, "avatars", {
        "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"
      }[avatarFile.type]);
      uploadedPaths.push(avatarPath);
    }
    if (cvFile) {
      cvPath = await uploadProfileFile(cvFile, "cvs", "pdf");
      uploadedPaths.push(cvPath);
    }
    const avatarUrl = await getPrivateFileUrl(avatarPath);
    const cvUrl = await getPrivateFileUrl(cvPath, true);
    const savedProfile = await saveProfile({
      display_name: String(data.get("display_name")).trim(),
      email: authUser.email || "",
      phone: String(data.get("phone") || "").trim(),
      headline: String(data.get("headline") || "").trim(),
      bio: String(data.get("bio") || "").trim(),
      avatar_path: avatarPath,
      cv_path: cvPath
    });
    profileSaved = true;
    avatarImage.src = avatarUrl || defaultAvatarUrl;
    renderDashboard(savedProfile, avatarUrl, cvUrl);
    showToast("Your profile was saved to Supabase.");
    const previousPaths = [
      profile.avatar_path !== savedProfile.avatar_path ? profile.avatar_path : null,
      profile.cv_path !== savedProfile.cv_path ? profile.cv_path : null
    ].filter(Boolean);
    if (previousPaths.length) {
      const { error } = await authClient.storage.from(profileBucket).remove(previousPaths);
      if (error) {
        console.error("Could not remove replaced profile files.", error);
        showToast("Profile saved, but an older file could not be removed.");
      }
    }
  } catch (error) {
    if (!profileSaved && uploadedPaths.length) {
      const { error: cleanupError } = await authClient.storage.from(profileBucket).remove(uploadedPaths);
      if (cleanupError) console.error("Could not clean up incomplete profile uploads.", cleanupError);
    }
    console.error("Could not save your Supabase profile.", error);
    setProfileFeedback(error instanceof Error ? error.message : "Profile save failed. Please try again.");
  } finally {
    if (button.isConnected) button.disabled = false;
  }
}

function showInfo(title, body) {
  openModal(`<p class="modal-eyebrow">UMUFASHA COMMUNITY</p><h2 id="modal-title">${escapeHTML(title)}</h2><p class="modal-intro">${escapeHTML(body)}</p><div class="trust-card"><div class="trust-heading"><span class="shield-icon">✓</span><span>Meet first. Be thoughtful.</span></div><p>Get to know one another before making a payment. Keep conversations respectful, protect your personal information, and report anything that doesn't feel right.</p></div>`);
}

function toggleSaved(id) {
  const wasSaved = saved.includes(id);
  const nextSaved = wasSaved ? saved.filter((savedId) => savedId !== id) : [...saved, id];
  if (!persist(storageKeys.saved, nextSaved)) return;
  saved = nextSaved;
  showToast(wasSaved ? "Removed from your saved listings" : "Saved for later");
  renderListings();
  if (!modalBackdrop.hidden && activeListingId) {
    const active = getAllListings().find((listing) => listing.id === activeListingId);
    if (active) showDetail(active);
  }
}

async function handleCreate(form) {
  const data = new FormData(form);
  const type = form.dataset.type || String(data.get("type"));
  if (type === "job" && (!authClient || !authUser)) {
    pendingJobPost = true;
    showAuthForm("login");
    setAuthFeedback("Log in or create an account to post a job.");
    return;
  }
  if (authClient && authUser && type !== "request") {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const { error } = await authClient.from("listings").insert({
        type,
        category: String(data.get("category")),
        title: String(data.get("title")).trim(),
        description: String(data.get("description")).trim(),
        location: String(data.get("location")).trim(),
        price: String(data.get("price")).trim() || "Let's talk",
        unit: type === "job" ? String(data.get("unit")) : "Negotiable",
        name: type === "job" ? String(data.get("name")).trim() : authUser.user_metadata?.display_name || authUser.email || "Umufasha member",
        employment_type: type === "job" ? String(data.get("employment_type")) : null,
        application_deadline: type === "job" ? String(data.get("application_deadline")) || null : null,
        status: "pending",
        created_by: authUser.id
      });
      if (error) throw error;
      closeModal();
      await refreshSharedListings();
      showToast("Your listing was submitted for administrator review.");
      if (type === "job") updateView("job");
    } catch (error) {
      console.error("Could not submit the shared listing.", error);
      const feedback = form.querySelector("#create-feedback");
      feedback.textContent = error instanceof Error ? error.message : "The listing could not be submitted.";
      feedback.hidden = false;
      button.disabled = false;
    }
    return;
  }
  const newListing = {
    id: `user-${Date.now()}`, type, category: String(data.get("category")),
    title: String(data.get("title")).trim(), description: String(data.get("description")).trim(),
    location: String(data.get("location")).trim(), price: String(data.get("price")).trim() || "Let's talk",
    unit: type === "job" ? "flexible" : "negotiable", name: "You", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
    verified: false, rating: "New here", photo: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=720&q=80", posted: "Just now", owner: "you"
  };
  const nextListings = [newListing, ...listings];
  if (!persist(storageKeys.listings, nextListings)) return;
  listings = nextListings;
  closeModal();
  document.querySelector("#search-input").value = "";
  document.querySelector("#location-input").value = "";
  currentCategory = "All";
  document.querySelectorAll(".category-card").forEach((button) => button.classList.toggle("selected", button.dataset.category === "All"));
  updateView(type);
  showToast("Your listing is live on this device.");
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".nav-dropdown")) closeWorkMenu();
  const actionButton = event.target.closest("[data-action]");
  if (actionButton) {
    event.preventDefault();
    const { action, id } = actionButton.dataset;
    if (action === "toggle-work-menu") {
      toggleWorkMenu(actionButton);
      return;
    }
    if (action === "close-modal") {
      pendingApplicationListing = null;
      closeModal();
    }
    if (action === "theme-toggle") { toggleTheme(); return; }
    if (action === "save") { event.stopPropagation(); toggleSaved(id); }
    if (action === "create-listing") showCreateForm("service");
    if (action === "post-job") showCreateForm("job");
    if (action === "create-request") showCreateForm("request");
    if (action === "dashboard") showDashboard();
    if (action === "apply-to-listing") {
      const listing = getAllListings().find((item) => item.id === id);
      if (listing) void showApplicationForm(listing);
    }
    if (action === "show-saved") {
      savedOnly = true;
      currentView = "all";
      currentCategory = "All";
      closeWorkMenu();
      document.querySelectorAll(".main-nav .nav-link").forEach((button) => button.classList.remove("active"));
      document.querySelectorAll(".category-card").forEach((button) => button.classList.toggle("selected", button.dataset.category === "All"));
      document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === "all"));
          document.querySelector("#listing-kicker").textContent = translateText("YOUR LITTLE COLLECTION");
          document.querySelector("#listing-title").innerHTML = `${escapeHTML(translateText("Saved for later"))}<span class="heading-period">.</span>`;
      closeModal();
      renderListings();
      document.querySelector("#listings").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (action === "signup" || action === "login") showAuthForm(action);
    if (action === "show-auth-signup") showAuthForm("signup");
    if (action === "show-auth-login") showAuthForm("login");
    if (action === "forgot-password") showPasswordResetRequest();
    if (action === "admin-console") void openAdminConsole();
    if (action === "set-registration-status") void setRegistrationStatus(actionButton);
    if (action === "set-application-status") void updateApplicationStatus(actionButton);
    if (action === "set-contact-status") void updateContactMessageStatus(actionButton);
    if (action === "publish-admin-listing") void updateAdminListing(actionButton, { status: "published" });
    if (action === "remove-admin-listing" && window.confirm("Remove this shared listing? This cannot be undone.")) {
      void removeAdminListing(actionButton);
    }
    if (action === "logout") void signOut();
    if (action === "notifications") void openNotifications();
    if (action === "safety") showInfo("The Umufasha community promise", "We believe good work starts with a good conversation. Meet before making payments, keep your personal details private, and treat every neighbor with respect.");
    if (action === "help") showInfo("Help & support", "Need a hand? In a full Umufasha account, this is where you can reach our community support team.");
    if (action === "permit-guide") showPermitGuide();
    if (action === "service-guide") showServiceGuide(actionButton.dataset.serviceId);
    if (action === "cv-builder") {
      document.querySelectorAll(".main-nav .nav-link").forEach((button) => button.classList.remove("active"));
      document.querySelector('.main-nav [data-action="cv-builder"]').classList.add("active");
      showCvBuilder();
    }
    if (action === "print-cv") window.print();
    if (action === "browse-services") {
      document.querySelectorAll(".main-nav .nav-link").forEach((button) => button.classList.remove("active"));
      document.querySelector('.main-nav [data-action="browse-services"]').classList.add("active");
      document.querySelector("#public-services").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (action === "clear-filters") {
      document.querySelector("#search-input").value = "";
      document.querySelector("#location-input").value = "";
      currentView = "all";
      currentCategory = "All";
      closeWorkMenu();
      document.querySelectorAll(".main-nav .nav-link").forEach((button) => button.classList.remove("active"));
      onlyVerified = false;
      savedOnly = false;
      document.querySelector("#verified-filter").setAttribute("aria-pressed", "false");
      document.querySelectorAll(".category-card").forEach((button) => button.classList.toggle("selected", button.dataset.category === "All"));
      document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === "all"));
      renderListings();
    }
    if (action === "load-more") showToast("You’re viewing all matching demo listings.");
    return;
  }
  const providerButton = event.target.closest("[data-provider]");
  if (providerButton) { void startOAuth(providerButton.dataset.provider); return; }
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) { updateView(viewButton.dataset.view); return; }
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) { setCategory(categoryButton.dataset.category); return; }
  const card = event.target.closest(".listing-card");
  if (card) {
    const listing = getAllListings().find((item) => item.id === card.dataset.listingId);
    if (listing) showDetail(listing);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.querySelector(".nav-dropdown-toggle").getAttribute("aria-expanded") === "true") {
    closeWorkMenu();
    document.querySelector(".nav-dropdown-toggle").focus();
    return;
  }
  const card = event.target.closest(".listing-card");
  if (card && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    const listing = getAllListings().find((item) => item.id === card.dataset.listingId);
    if (listing) showDetail(listing);
  }
  if (event.key === "Escape" && !modalBackdrop.hidden) closeModal();
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  savedOnly = false;
  renderListings();
  document.querySelector("#listings").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelector("#search-input").addEventListener("input", renderListings);
document.querySelector("#location-input").addEventListener("input", renderListings);
document.querySelector("#service-search").addEventListener("input", renderServiceDirectory);
document.querySelector("#verified-filter").addEventListener("click", (event) => {
  onlyVerified = !onlyVerified;
  event.currentTarget.setAttribute("aria-pressed", String(onlyVerified));
  renderListings();
});
document.querySelector("#clear-search").addEventListener("click", () => {
  document.querySelector("#search-input").value = "";
  document.querySelector("#location-input").value = "";
  savedOnly = false;
  renderListings();
});
document.querySelector("#sort-button").addEventListener("click", (event) => {
  sortNewest = !sortNewest;
  event.currentTarget.dataset.sort = sortNewest ? "recent" : "price";
  event.currentTarget.querySelector("span").textContent = translateText(sortNewest ? "Most recent" : "Earlier posts");
  translateDom(event.currentTarget);
  renderListings();
});
modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener("submit", async (event) => {
  if (event.target.id === "auth-form") {
    event.preventDefault();
    await submitAuthForm(event.target);
    return;
  }
  if (event.target.id === "auth-reset-request-form") {
    event.preventDefault();
    await submitPasswordReset(event.target);
    return;
  }
  if (event.target.id === "auth-update-form") {
    event.preventDefault();
    await submitPasswordUpdate(event.target);
    return;
  }
  if (event.target.id === "create-form" || event.target.id === "job-listing-form") {
    event.preventDefault();
    await handleCreate(event.target);
    return;
  }
  if (event.target.id === "admin-listing-form") {
    event.preventDefault();
    await submitAdminListing(event.target);
    return;
  }
  if (event.target.id === "cv-form") {
    event.preventDefault();
    handleCvSubmit(event.target);
    return;
  }
  if (event.target.id === "profile-form") {
    event.preventDefault();
    await saveDashboardProfile(event.target);
    return;
  }
  if (event.target.id === "application-form") {
    event.preventDefault();
    await submitApplication(event.target);
    return;
  }
  if (event.target.id === "contact-form") {
    event.preventDefault();
    await submitContactForm(event.target);
  }
});

initializeLanguage();
initializeTheme();
initializeAuth();
initializeHeroCarousel();
void refreshSharedListings();
void refreshListingNotifications();
window.setInterval(() => {
  if (!document.hidden) void refreshListingNotifications();
}, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) void refreshListingNotifications();
});
window.addEventListener("storage", (event) => {
  if (event.key === storageKeys.readNotifications) {
    const storedIds = readStored(storageKeys.readNotifications, []);
    readNotificationIds = new Set(Array.isArray(storedIds)
      ? storedIds.filter((id) => typeof id === "string")
      : []);
    updateNotificationButton();
  }
});
updateNotificationButton();
renderListings();
renderServiceDirectory();
