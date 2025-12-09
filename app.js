// --- 0. Force Scroll to Top on Refresh ---
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

// --- 1. Handle Scroll ---
function handleScroll() {
  const navbar = document.querySelector(".navbar");
  const progressBar = document.querySelector(".scroll-progress");
  
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (scrollTop > 10) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  if (progressBar) {
    progressBar.style.width = `${scrollPercent}%`;
  }
}

window.addEventListener("scroll", handleScroll);

// --- 2. Content Loading (UPDATED for Smooth Transition) ---
function loadPage(page) {
  const content = document.getElementById("content");
  
  // 1. UPDATE NAV IMMEDIATELY
  updateActiveNav(page);

  // A. Trigger Exit Animation (Fade Out & Slight Scale Down)
  content.style.opacity = "0";
  content.style.transform = "scale(0.99)"; 
  
  // Wait for the fade-out (300ms) before changing content
  setTimeout(() => {
    fetch(`pages/${page}.html`)
      .then(res => {
        if (!res.ok) throw new Error("Page not found");
        return res.text();
      })
      .then(data => {
        // B. Swap Content (while invisible)
        content.innerHTML = data;
        
        // Scroll top instantly so new page starts at top
        window.scrollTo(0, 0);
        
        // Prepare for Entry (Reset transform slightly)
        content.style.transition = "none";
        content.style.transform = "scale(0.99)"; 
        
        // Force Reflow
        void content.offsetWidth;
        
        // C. Trigger Entry Animation (Fade In & Scale Up)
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

// --- 4. CLICK HANDLER (THE FIX) ---
document.querySelectorAll("a[data-page]").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const page = link.getAttribute("data-page");
    
    // Ignore if already on the page
    if (window.location.hash.replace("#", "") === page) return;
    
    // FIX: Use replaceState instead of window.location.hash
    // This updates the URL without pushing a new history entry.
    history.replaceState(null, null, `#${page}`);
    
    // Manually trigger routing because replaceState doesn't fire "hashchange"
    handleRouting();
  });
});

// Listen for browser Back/Forward buttons (in case user manually typed URL)
window.addEventListener("hashchange", handleRouting);

window.addEventListener("DOMContentLoaded", () => {
  handleRouting();
  window.scrollTo(0, 0); 
  handleScroll();        
});