document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // SLIDING NAV PILL BACKGROUND
    // ==========================================
    const navbar = document.getElementById("navbar");
    const navPillBg = document.getElementById("nav-pill-bg");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("#home, #about, #expertise, #workflow, #projects, #creative, #contact");
    
    let isScrolling = false;
    
    function updatePillPosition(activeLink) {
        if (!activeLink || !navPillBg || !navbar) return;
        
        const linkRect = activeLink.getBoundingClientRect();
        const navbarRect = navbar.getBoundingClientRect();
        
        // Prevent setting buggy positions if navbar is not yet laid out
        if (navbarRect.width === 0 || linkRect.width === 0) return;
        
        // Ensure pill is visible
        navPillBg.style.opacity = "1";
        
        const relativeLeft = linkRect.left - navbarRect.left;
        
        // Align the pill
        navPillBg.style.left = `${relativeLeft}px`;
        navPillBg.style.width = `${linkRect.width}px`;
    }
    
    // Determine the active section based on current scroll position
    function getActiveSectionByScroll() {
        const triggerLine = window.innerHeight * 0.4;
        
        // Default to home if near top
        if (window.scrollY < 50) {
            return document.getElementById("home");
        }
        
        // Default to contact if at bottom
        if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 50) {
            return document.getElementById("contact");
        }
        
        let activeSection = null;
        for (let i = 0; i < sections.length; i++) {
            const section = sections[i];
            const rect = section.getBoundingClientRect();
            if (rect.top <= triggerLine && rect.bottom >= triggerLine) {
                activeSection = section;
                break;
            }
        }
        
        // Fallback: use closest section to the trigger line
        if (!activeSection) {
            let minDistance = Infinity;
            sections.forEach(section => {
                const rect = section.getBoundingClientRect();
                const distance = Math.abs(rect.top - triggerLine);
                if (distance < minDistance) {
                    minDistance = distance;
                    activeSection = section;
                }
            });
        }
        
        return activeSection;
    }
    
    // Synchronize the active navbar item and sliding pill position
    function syncNavbarState() {
        if (isScrolling) return;
        
        const activeSection = getActiveSectionByScroll();
        if (activeSection) {
            const id = activeSection.getAttribute("id");
            const targetLink = document.querySelector(`.nav-link[href="#${id}"]`);
            if (targetLink) {
                const currentActive = document.querySelector(".nav-link.active");
                if (currentActive !== targetLink) {
                    navLinks.forEach(l => l.classList.remove("active"));
                    targetLink.classList.add("active");
                }
                updatePillPosition(targetLink);
            }
        }
    }
    
    // Initial sync
    syncNavbarState();
    
    // Multi-stage verification to handle slow scroll restoration or rendering shifts
    window.addEventListener("load", () => {
        requestAnimationFrame(() => {
            syncNavbarState();
        });
        [50, 100, 200, 400, 750].forEach(delay => {
            setTimeout(syncNavbarState, delay);
        });
    });
    
    // Bind global navigation listeners
    window.addEventListener("scroll", syncNavbarState);
    window.addEventListener("resize", syncNavbarState);
    window.addEventListener("hashchange", syncNavbarState);
    window.addEventListener("pageshow", syncNavbarState);
    
    // Nav links click handler
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            // Prevent observer and scroll event conflicts during smooth scroll transition
            isScrolling = true;
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove("active"));
            
            // Add active class to clicked link
            link.classList.add("active");
            updatePillPosition(link);
            
            // Close mobile menu if open
            const mobileLinks = document.querySelector(".nav-links");
            const toggleBtn = document.querySelector(".mobile-toggle");
            if (mobileLinks.classList.contains("mobile-active")) {
                mobileLinks.classList.remove("mobile-active");
                toggleBtn.classList.remove("menu-open");
            }
            
            // Re-enable automatic updates after scroll finishes (roughly 800ms)
            setTimeout(() => {
                isScrolling = false;
                syncNavbarState();
            }, 800);
        });
    });

    // ==========================================
    // INTERSECTION OBSERVER FOR ACTIVE SECTION
    // ==========================================
    const observerOptions = {
        root: null, // viewport
        rootMargin: "-25% 0px -55% 0px", // focus area in the middle of viewport
        threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
        if (isScrolling) return; // skip updates if user is currently auto-scrolling via link click
        
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute("id");
                const targetLink = document.querySelector(`.nav-link[href="#${id}"]`);
                if (targetLink) {
                    navLinks.forEach(l => l.classList.remove("active"));
                    targetLink.classList.add("active");
                    updatePillPosition(targetLink);
                }
            }
        });
    }, observerOptions);
    
    sections.forEach(section => observer.observe(section));

    // ==========================================
    // AUTO-CYCLING HERO SUBTITLE
    // ==========================================
    const subtitleDisplay = document.getElementById("hero-subtitle");
    const roles = [
        "Information Systems Student",
        "Creative Technologist",
        "UI/UX & Web Developer",
        "Business Analyst Enthusiast",
        "Always Learning, Always Building."
    ];
    let currentRoleIndex = 0;
    
    if (subtitleDisplay) {
        setInterval(() => {
            subtitleDisplay.style.opacity = "0";
            
            setTimeout(() => {
                currentRoleIndex = (currentRoleIndex + 1) % roles.length;
                subtitleDisplay.textContent = roles[currentRoleIndex];
                subtitleDisplay.style.opacity = "1";
            }, 200);
        }, 2000);
    }

    // ==========================================
    // WORKFLOW PATH SCROLL-DRAWING & ACTIVE STATES
    // ==========================================
    const workflowPath = document.getElementById("workflow-path");
    const stepNodes = document.querySelectorAll(".workflow-step-node");
    
    if (workflowPath) {
        // Initialize path settings
        const pathLength = workflowPath.getTotalLength();
        workflowPath.style.strokeDasharray = pathLength;
        workflowPath.style.strokeDashoffset = pathLength;

        window.addEventListener("scroll", () => {
            const container = document.querySelector(".workflow-journey-container");
            if (!container) return;
            
            const rect = container.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            
            // Draw path as it enters and scrolls past the trigger viewport point
            const triggerPoint = viewportHeight * 0.75;
            const containerHeight = rect.height;
            const scrollDistance = triggerPoint - rect.top;
            
            let percentage = scrollDistance / containerHeight;
            percentage = Math.max(0, Math.min(1, percentage));
            
            workflowPath.style.strokeDashoffset = pathLength - (pathLength * percentage);

            // Active node triggering based on scrolling past threshold
            stepNodes.forEach((node) => {
                const nodeRect = node.getBoundingClientRect();
                const nodeTriggerPoint = viewportHeight * 0.65;
                if (nodeRect.top <= nodeTriggerPoint) {
                    node.classList.add("active");
                } else {
                    node.classList.remove("active");
                }
            });
        });
    }

    // ==========================================
    // MOBILE NAV MENU TOGGLE
    // ==========================================
    const mobileToggle = document.querySelector(".mobile-toggle");
    const navMenu = document.querySelector(".nav-links");
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener("click", () => {
            navMenu.classList.toggle("mobile-active");
            mobileToggle.classList.toggle("menu-open");
        });
    }

});
