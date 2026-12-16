/* ==========================================================
   Appearance
========================================================== */

const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
let savedTheme = "light";

try {
    savedTheme = localStorage.getItem("portfolio-theme") || "light";
} catch (error) {
    console.warn("Unable to read the saved appearance preference.", error);
}

const initialTheme = savedTheme === "dark" ? "dark" : "light";

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    if (themeToggle) {
        const isDark = theme === "dark";
        const label = isDark ? "Switch to light mode" : "Switch to dark mode";

        themeToggle.setAttribute("aria-label", label);
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute("title", label);
        themeToggle.innerHTML = `<i class="fas ${isDark ? "fa-sun" : "fa-moon"}" aria-hidden="true"></i>`;
    }

    if (themeColor) {
        themeColor.setAttribute("content", theme === "dark" ? "#0B1220" : "#2563EB");
    }

}

applyTheme(initialTheme);

if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);

        try {
            localStorage.setItem("portfolio-theme", nextTheme);
        } catch (error) {
            console.warn("Unable to save the appearance preference.", error);
        }

    });

}


/* ==========================================================
   Mobile Navigation
========================================================== */

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("active");

        menuToggle.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");

    });

    document.querySelectorAll(".nav-links a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("active");

            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

        });

    });

}


/* ==========================================================
   Sticky Header
========================================================== */

const header = document.querySelector("header");

window.addEventListener("scroll", () => {

    header.classList.toggle("scrolled", window.scrollY > 16);

});


/* ==========================================================
   Back To Top Button
========================================================== */

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {

        backToTop.style.display = "flex";

    } else {

        backToTop.style.display = "none";

    }

});

backToTop.addEventListener("click", () => {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

});


/* ==========================================================
   Active Navigation Highlight
========================================================== */

const sections = document.querySelectorAll("section[id]");

const navItems = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 120;

        const sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop) {

            current = section.getAttribute("id");

        }

    });

    navItems.forEach(link => {

        link.classList.remove("active");
        link.removeAttribute("aria-current");

        if (link.getAttribute("href") === "#" + current) {

            link.classList.add("active");
            link.setAttribute("aria-current", "page");

        }

    });

});


/* ==========================================================
   Scroll Reveal Animation
========================================================== */

const revealElements = document.querySelectorAll(

    ".about-container, .hobby-card, .skill-card, .timeline-item, .project-card, .contact-container"

);

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");
            observer.unobserve(entry.target);

        }

    });

}, {

    threshold: 0.15

});

revealElements.forEach(element => {

    element.classList.add("hidden");

    observer.observe(element);

});

/* ==========================================================
   Current Year in Footer
========================================================== */

const copyright = document.querySelector(".copyright");

if (copyright) {

    copyright.innerHTML = `© ${new Date().getFullYear()} Gio Barrameda. All Rights Reserved.`;

}


/* ==========================================================
   Typing Effect (Hero)
========================================================== */

const typingElement = document.querySelector(".typing");

if (typingElement) {

    const words = [

        "Computer Engineer.",

        "QA Engineer.",

        "Manual Tester.",

        "Automation Tester.",

        "API Tester.",

        "Regression Tester."

    ];

    let wordIndex = 0;

    let charIndex = 0;

    let deleting = false;

    function type() {

        const currentWord = words[wordIndex];

        if (!deleting) {

            typingElement.textContent = currentWord.substring(0, charIndex++);

            if (charIndex > currentWord.length) {

                deleting = true;

                setTimeout(type, 1500);

                return;

            }

        } else {

            typingElement.textContent = currentWord.substring(0, charIndex--);

            if (charIndex < 0) {

                deleting = false;

                wordIndex = (wordIndex + 1) % words.length;

            }

        }

        setTimeout(type, deleting ? 50 : 100);

    }

    type();

}

window.addEventListener("load",()=>{

    const loader=document.getElementById("loader");

    if (loader) {

        loader.style.opacity="0";

        loader.style.transition=".5s";

        setTimeout(()=>{

            loader.style.display="none";

        },500);

    }

});

window.addEventListener("scroll",()=>{

    const scroll=document.documentElement.scrollTop;

    const height=document.documentElement.scrollHeight-document.documentElement.clientHeight;

    const percent = height > 0 ? (scroll / height) * 100 : 0;

    const progressBar = document.getElementById("progressBar");

    if (progressBar) {
        progressBar.style.width = percent + "%";
    }

});

const projectsCarousel = document.querySelector(".projects-carousel");

if (projectsCarousel) {
    const projectsGrid = projectsCarousel.querySelector(".projects-grid");
    const projectCards = Array.from(projectsCarousel.querySelectorAll(".project-card"));
    const previousButton = projectsCarousel.querySelector(".project-slider-prev");
    const nextButton = projectsCarousel.querySelector(".project-slider-next");
    const sliderStatus = projectsCarousel.querySelector(".project-slider-status");

    if (projectsGrid && previousButton && nextButton && projectCards.length) {
        const getVisibleCount = () => {
            if (window.innerWidth <= 860) {
                return 1;
            }
            if (window.innerWidth <= 1100) {
                return 2;
            }
            return 3;
        };

        const getCurrentIndex = () => {
            if (!projectsGrid.scrollWidth) {
                return 0;
            }
            const cardWidth = projectCards[0].getBoundingClientRect().width;
            const gap = parseFloat(getComputedStyle(projectsGrid).columnGap) || 0;
            return Math.round(projectsGrid.scrollLeft / (cardWidth + gap));
        };

        const updateSlider = () => {
            const maxIndex = Math.max(0, projectCards.length - getVisibleCount());
            const currentIndex = Math.min(getCurrentIndex(), maxIndex);

            previousButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex >= maxIndex;

            if (sliderStatus) {
                sliderStatus.textContent = `Project ${currentIndex + 1} of ${projectCards.length}`;
            }
        };

        const scrollToCard = (index) => {
            const card = projectCards[Math.max(0, Math.min(index, projectCards.length - 1))];
            if (card) {
                projectsGrid.scrollTo({
                    left: card.offsetLeft,
                    behavior: "smooth"
                });
            }
        };

        previousButton.addEventListener("click", () => {
            scrollToCard(Math.max(0, getCurrentIndex() - 1));
        });

        nextButton.addEventListener("click", () => {
            scrollToCard(Math.min(projectCards.length - 1, getCurrentIndex() + 1));
        });

        projectsGrid.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") {
                event.preventDefault();
                previousButton.click();
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                nextButton.click();
            }
        });

        projectsGrid.addEventListener("scroll", updateSlider, { passive: true });
        window.addEventListener("resize", updateSlider);

        updateSlider();
    }
}

const contactForm = document.querySelector(".contact-form form");

if (contactForm) {

    const submitButton = contactForm.querySelector("button[type='submit']");
    const formStatus = contactForm.querySelector(".form-status");
    const messageField = contactForm.querySelector("#contact-message");
    let messageCounter = null;

    if (messageField) {
        messageCounter = document.createElement("span");
        messageCounter.className = "message-counter";
        messageCounter.setAttribute("aria-live", "polite");
        messageField.closest(".form-field").appendChild(messageCounter);

        const updateMessageCounter = () => {
            messageCounter.textContent = `${messageField.value.length} / ${messageField.maxLength}`;
        };

        messageField.addEventListener("input", updateMessageCounter);
        updateMessageCounter();
    }

    if (!submitButton || !formStatus) {
        console.error("Contact form is missing its submit button or status message.");
    } else {
        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (!contactForm.reportValidity()) {
                return;
            }

            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            formStatus.textContent = "";
            delete formStatus.dataset.state;
            contactForm.setAttribute("aria-busy", "true");

            try {
                const payload = Object.fromEntries(new FormData(contactForm).entries());
                const response = await fetch(contactForm.action, {
                    method: "POST",
                    headers: {
                        "Accept": "application/json",
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                let result = null;
                try {
                    result = await response.json();
                } catch {
                    result = null;
                }

                if (!response.ok) {
                    throw new Error(result?.error || "Your message could not be sent. Please try again.");
                }

                formStatus.dataset.state = "success";
                formStatus.textContent = result?.message || "Your message was sent. Thank you!";
                contactForm.reset();
            } catch (error) {
                console.error("Contact form submission failed:", error);
                formStatus.dataset.state = "error";
                formStatus.textContent = error instanceof Error
                    ? error.message
                    : "Your message could not be sent. Please try again.";
            } finally {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
                contactForm.removeAttribute("aria-busy");
            }
        });
    }

}