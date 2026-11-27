document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // SLIDING NAV PILL BACKGROUND
    // ==========================================
    const navbar = document.getElementById("navbar");
    const navPillBg = document.getElementById("nav-pill-bg");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("#home, #about, #experience, #expertise, #workflow, #projects, #creative, #contact");
    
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
        "IT Project Manager & Information Systems Student",
        "Project Manager @ Noohtify",
        "Business & Systems Analyst",
        "UI/UX & Web Enthusiast"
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

    // ==========================================
    // PROJECTS CATEGORY FILTER
    // ==========================================
    const filterButtons = document.querySelectorAll(".filter-pill-btn");
    const projectCards = document.querySelectorAll(".project-card[data-category]");

    if (filterButtons.length && projectCards.length) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const filter = btn.dataset.filter;

                filterButtons.forEach((b) => {
                    b.classList.remove("active");
                    b.setAttribute("aria-selected", "false");
                });
                btn.classList.add("active");
                btn.setAttribute("aria-selected", "true");

                projectCards.forEach((card) => {
                    const matches = filter === "all" || card.dataset.category === filter;
                    card.classList.toggle("is-hidden", !matches);
                });
            });
        });
    }

    // ==========================================
    // PM CASE STUDY MODAL
    // ==========================================
    const pmCaseStudies = {
        wings: {
            badge: "Co-PM • Noohtify Digital Agency",
            title: "WINGS Website Revamp & CMS Rollout",
            subtitle: "Co-PM • Consumer Brand Web Revamps & CMS Delivery",
            overview:
                "Co-managed consumer brand website revamps, Strapi CMS rollout workflows, and marketing tools platform hypercare across WINGS digital initiatives—keeping specific brand names confidential.",
            responsibilities: [
                "Coordinated project timelines, weekly client updates, and multi-round design and development review cycles.",
                "Aligned Strapi CMS content workflows, SIT/UAT readiness, and post-launch hypercare issue resolution.",
                "Tracked cross-project API dependencies between marketing tools and web platforms alongside handover documentation."
            ],
            scope:
                "Cross-functional coordination across UI/UX design, frontend/CMS engineering, QA, and enterprise client stakeholders.",
            deliverables:
                "Aligned milestone schedules, structured review trackers, SIT/UAT sign-off readiness, and CMS handover guidelines.",
            tools: ["Figma", "Google Workspace", "Excel", "Strapi & Laravel CMS", "TaskHub", "Obsidian"]
        },
        "iradat-taikisha": {
            badge: "Project Manager • Noohtify Digital Agency",
            title: "Iradat & Taikisha Corporate Web Delivery",
            subtitle: "Project Manager • End-to-End Corporate Website Revamps",
            overview:
                "Leading end-to-end corporate website revamp delivery as primary Project Manager for Iradat (via mid-project handover) and Taikisha (bilingual corporate revamp).",
            responsibilities: [
                "Managed Iradat mid-project handover, client content gathering, milestone tracking, and go-live coordination.",
                "Owned Taikisha bilingual corporate website timelines, revision quota tracking, and management design review cycles.",
                "Bridged communication between internal designers, developers, QA, and client decision-makers."
            ],
            scope:
                "Full delivery lifecycle covering schedule ownership, scope and revision governance, content alignment, and launch readiness.",
            deliverables:
                "Delivery timelines, weekly client status reports, content & revision trackers, and coordinated go-live sign-offs.",
            tools: ["Figma", "Google Workspace", "Excel", "Strapi & Laravel CMS", "TaskHub", "Obsidian"]
        }
    };

    const modalOverlay = document.getElementById("pm-modal-overlay");
    const modalBadge = document.getElementById("pm-modal-badge");
    const modalTitle = document.getElementById("pm-modal-title");
    const modalSubtitle = document.getElementById("pm-modal-subtitle");
    const modalBody = document.getElementById("pm-modal-body");
    const modalClose = document.getElementById("pm-modal-close");
    const caseStudyTriggers = document.querySelectorAll(".pm-case-study-trigger");

    function closeCaseStudyModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove("is-open");
        modalOverlay.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    }

    function openCaseStudyModal(key) {
        const data = pmCaseStudies[key];
        if (!data || !modalOverlay) return;

        modalBadge.textContent = data.badge;
        modalTitle.textContent = data.title;
        modalSubtitle.textContent = data.subtitle;

        modalBody.innerHTML = "";

        const addTextSection = (heading, text) => {
            const sec = document.createElement("div");
            sec.className = "pm-modal-section";
            const h4 = document.createElement("h4");
            h4.textContent = heading;
            const p = document.createElement("p");
            p.textContent = text;
            sec.append(h4, p);
            modalBody.appendChild(sec);
        };

        addTextSection("Overview", data.overview);

        const respSec = document.createElement("div");
        respSec.className = "pm-modal-section";
        const respH4 = document.createElement("h4");
        respH4.textContent = "Role & Coordination";
        const ul = document.createElement("ul");
        ul.className = "pm-modal-list";
        data.responsibilities.forEach((item) => {
            const li = document.createElement("li");
            li.textContent = item;
            ul.appendChild(li);
        });
        respSec.append(respH4, ul);
        modalBody.appendChild(respSec);

        addTextSection("Scope", data.scope);
        addTextSection("Key Deliverables", data.deliverables);

        const toolsSec = document.createElement("div");
        toolsSec.className = "pm-modal-section";
        const toolsH4 = document.createElement("h4");
        toolsH4.textContent = "Tools";
        const toolsWrap = document.createElement("div");
        toolsWrap.className = "pm-modal-tools";
        data.tools.forEach((tool) => {
            const tag = document.createElement("span");
            tag.className = "project-tech-tag";
            tag.textContent = tool;
            toolsWrap.appendChild(tag);
        });
        toolsSec.append(toolsH4, toolsWrap);
        modalBody.appendChild(toolsSec);

        modalOverlay.classList.add("is-open");
        modalOverlay.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
    }

    if (caseStudyTriggers.length && modalOverlay) {
        caseStudyTriggers.forEach((trigger) => {
            trigger.addEventListener("click", () => {
                openCaseStudyModal(trigger.dataset.caseStudy);
            });
        });

        modalClose.addEventListener("click", closeCaseStudyModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) {
                closeCaseStudyModal();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modalOverlay.classList.contains("is-open")) {
                closeCaseStudyModal();
            }
        });
    }

});
