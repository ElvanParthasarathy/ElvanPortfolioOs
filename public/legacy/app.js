// --- 0. Force Scroll to Top on Refresh ---
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// --- 1. Handle Scroll (OPTIMIZED) ---
// Cache elements once to improve mobile performance
const navbar = document.querySelector(".navbar");
const progressBar = document.querySelector(".scroll-progress");

function handleScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (scrollTop > 10) {
    if (navbar) navbar.classList.add("scrolled");
  } else {
    if (navbar) navbar.classList.remove("scrolled");
  }

  if (progressBar) {
    progressBar.style.width = `${scrollPercent}%`;
  }
}

window.addEventListener("scroll", handleScroll);

// --- 2. Content Loading ---
function loadPage(page) {
  const content = document.getElementById("content");
  
  // 1. UPDATE NAV IMMEDIATELY (Instant Feedback)
  updateActiveNav(page);

  // A. Trigger Exit Animation
  content.style.opacity = "0";
  content.style.transform = "scale(0.99)"; 
  
  // Wait for the fade-out
  setTimeout(() => {
    fetch(`pages/${page}.html`)
      .then(res => {
        if (!res.ok) throw new Error("Page not found");
        return res.text();
      })
      .then(data => {
        // B. Swap Content
        content.innerHTML = data;
        
        // Scroll top instantly
        window.scrollTo(0, 0);
        
        // Prepare for Entry (Reset transform)
        content.style.transition = "none";
        content.style.transform = "scale(0.99)"; 
        
        // Force Reflow
        void content.offsetWidth;
        
        // C. Trigger Entry Animation
        content.style.transition = "opacity 0.4s ease-out, transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)";
        content.style.opacity = "1";
        content.style.transform = "scale(1)";
      })
      .catch(() => {
        if(page !== "home") loadPage("home");
      });
  }, 300); 
}

// --- 3. Active Nav Logic ---
function updateActiveNav(page) {
  const links = document.querySelectorAll(".nav-item");
  links.forEach(link => {
    link.classList.remove("active");
    const attr = link.getAttribute("data-page");
    if (attr === page) {
      link.classList.add("active");
    }
  });
}

function handleRouting() {
  const page = window.location.hash.replace("#", "") || "home";
  loadPage(page);
}

// --- 4. CLICK HANDLER (History Stack) ---
// Track navigation depth for back-button integration
window._legacyNavDepth = 0;

document.querySelectorAll("a[data-page]").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const page = link.getAttribute("data-page");
    
    // Ignore if already on the page
    if (window.location.hash.replace("#", "") === page) return;
    
    // Push state to build a proper history stack (home → skills → experience)
    history.pushState(null, null, `#${page}`);
    window._legacyNavDepth++;
    
    handleRouting();
  });
});

window.addEventListener("hashchange", handleRouting);

// Decrement depth when browser/OS back navigates within the app
window.addEventListener("popstate", () => {
  if (window._legacyNavDepth > 0) window._legacyNavDepth--;
  handleRouting();
});

window.addEventListener("DOMContentLoaded", () => {
  handleRouting();
  window.scrollTo(0, 0); 
  handleScroll();        
});

// --- 5. Intercept External Links for OS Integration ---
document.body.addEventListener("click", (e) => {
  const link = e.target.closest("a[href^='http']");
  if (link) {
    e.preventDefault();
    if (window.parent !== window) {
      window.parent.postMessage({ type: "OPEN_CHROME", url: link.href }, "*");
    } else {
      window.open(link.href, "_blank");
    }
  }
});

// --- 6. Back Button Logic ---
const backBtn = document.getElementById('legacy-back-btn');
if (backBtn) {
  backBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const currentPage = window.location.hash.replace("#", "") || "home";
    
    if (currentPage !== "home" && window._legacyNavDepth > 0) {
      // Go back in history stack
      history.back();
    } else if (currentPage !== "home") {
      // Fallback: navigate to home directly
      history.replaceState(null, null, `#home`);
      window._legacyNavDepth = 0;
      handleRouting();
    } else {
      // Exit app
      if (window.parent !== window) {
        window.parent.postMessage({ type: "GO_BACK" }, "*");
      }
    }
  });
}
