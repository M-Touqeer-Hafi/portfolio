"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const navToggle = document.querySelector(".nav-toggle");
    const navMenu = document.querySelector(".nav-menu");
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const backToTop = document.querySelector(".back-to-top");
    const cursorGlow = document.querySelector(".cursor-glow");

    // Header state, mobile menu, and back-to-top visibility.
    const updateScrollUI = () => {
        const scrolled = window.scrollY > 35;
        header.classList.toggle("scrolled", scrolled);
        backToTop.classList.toggle("visible", window.scrollY > 650);
    };

    updateScrollUI();
    window.addEventListener("scroll", updateScrollUI, { passive: true });

    navToggle.addEventListener("click", () => {
        const open = navMenu.classList.toggle("open");
        navToggle.classList.toggle("active", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        document.body.classList.toggle("menu-open", open);
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("open");
            navToggle.classList.remove("active");
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Open navigation menu");
            document.body.classList.remove("menu-open");
        });
    });

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Active section highlighting.
    const sections = [...document.querySelectorAll("main section[id]")];
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));

    // Lightweight reveal animations.
    const revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.13 });

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add("visible"));
    }

    // Animate skill bars when the skills section enters the viewport.
    const skillsSection = document.querySelector("#skills");
    const progressBars = document.querySelectorAll(".progress span");
    const animateSkills = () => {
        progressBars.forEach((bar) => {
            bar.style.width = `${bar.dataset.progress}%`;
        });
    };

    const skillsObserver = new IntersectionObserver((entries, observer) => {
        if (!entries[0].isIntersecting) return;
        animateSkills();
        observer.disconnect();
    }, { threshold: 0.22 });

    skillsObserver.observe(skillsSection);

    // Typing text effect.
    const typingText = document.querySelector("#typing-text");
    const phrases = ["Creative Frontend Developer", "AI Enthusiast", "Modern UI Builder"];
    let phraseIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    const typePhrase = () => {
        const phrase = phrases[phraseIndex];
        typingText.textContent = deleting
            ? phrase.slice(0, characterIndex--)
            : phrase.slice(0, characterIndex++);

        let delay = deleting ? 38 : 75;

        if (!deleting && characterIndex > phrase.length) {
            deleting = true;
            delay = 1500;
        } else if (deleting && characterIndex < 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            characterIndex = 0;
            delay = 350;
        }

        window.setTimeout(typePhrase, delay);
    };

    typePhrase();

    // Soft cursor glow on desktop devices.
    if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener("mousemove", (event) => {
            cursorGlow.style.left = `${event.clientX}px`;
            cursorGlow.style.top = `${event.clientY}px`;
        }, { passive: true });
    } else {
        cursorGlow.remove();
    }

    // Contact form validation and WhatsApp handoff.
    const contactForm = document.querySelector("#contact-form");
    const formStatus = document.querySelector("#form-status");

    // Change this value manually when a real WhatsApp number is available.
    const phoneNumber = "YOUR_WHATSAPP_NUMBER";

    const setFieldError = (field, message) => {
        const wrapper = field.closest(".form-field");
        wrapper.classList.toggle("invalid", Boolean(message));
        wrapper.querySelector(".error-message").textContent = message;
    };

    const validateField = (field) => {
        const value = field.value.trim();
        let message = "";

        if (field.required && !value) {
            message = "This field is required.";
        } else if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            message = "Please enter a valid email address.";
        } else if (field.name === "fullName" && value && value.length < 2) {
            message = "Please enter your full name.";
        } else if (field.name === "subject" && value && value.length < 3) {
            message = "Please add a clear subject.";
        } else if (field.name === "message" && value && value.length < 10) {
            message = "Please provide a little more detail.";
        }

        setFieldError(field, message);
        return !message;
    };

    contactForm.querySelectorAll("input, textarea").forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
            if (field.closest(".form-field").classList.contains("invalid")) {
                validateField(field);
            }
            formStatus.textContent = "";
            formStatus.className = "form-status";
        });
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const fields = [...contactForm.querySelectorAll("input, textarea")];
        const valid = fields.map(validateField).every(Boolean);

        if (!valid) {
            formStatus.textContent = "Please complete the highlighted fields before continuing.";
            formStatus.className = "form-status error";
            contactForm.querySelector(".invalid input, .invalid textarea")?.focus();
            return;
        }

        if (phoneNumber === "YOUR_WHATSAPP_NUMBER") {
            formStatus.textContent = "Your message is ready, but the WhatsApp number has not been configured yet.";
            formStatus.className = "form-status error";
            return;
        }

        const formData = new FormData(contactForm);
        const fullName = formData.get("fullName").trim();
        const email = formData.get("email").trim();
        const phone = formData.get("phone").trim();
        const subject = formData.get("subject").trim();
        const message = formData.get("message").trim();

        const whatsappMessage =
            `Hello M. Touqeer,\n\n` +
            `I would like to discuss: ${subject}\n\n` +
            `Name: ${fullName}\n` +
            `Email: ${email}` +
            (phone ? `\nPhone: ${phone}` : "") +
            `\n\nMessage:\n${message}`;

        const encodedMessage = encodeURIComponent(whatsappMessage);
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        formStatus.textContent = "WhatsApp is opening. Review your message and press Send there.";
        formStatus.className = "form-status success";
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });

    document.querySelector("#current-year").textContent = new Date().getFullYear();
});
