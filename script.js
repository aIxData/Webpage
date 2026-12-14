/* =========================================
   DATABASE CONFIGURATION
========================================= */

const SUPABASE_URL = "https://sgfjxpddegfkbbefcofh.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_S1vpCUlIUbOJpgXH0AJi2w_ejTuU9pi";

let supabaseClient = null;

if (
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_PUBLISHABLE_KEY &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
) {
    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

    console.log("Respond has been sent,Thank you.");
} else {
    console.error("Opsie, We failed to catch your response");
}

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("open");
    });
  });
}

// Footer year
const yearElement = document.getElementById("currentYear");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Reveal elements as they enter the viewport
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// GA4 custom event helper. It does not send contact details or other PII.
function trackEvent(eventName, parameters = {}) {
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, parameters);
  }
}

document.querySelectorAll("[data-track]").forEach((element) => {
  element.addEventListener("click", () => {
    trackEvent(element.dataset.track, { link_url: element.href || "" });
  });
});

// Contact form
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

function showFormStatus(message, type = "") {
  if (!formStatus) return;
  formStatus.textContent = message;
  formStatus.classList.remove("success", "error");
  if (type) formStatus.classList.add(type);
}

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!supabaseClient) {
      showFormStatus(
        "Opsie, It's still under-construction.",
        "404 Error"
      );
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      showFormStatus("Please complete your name, email address and message.", "error");
      return;
    }

    if (name.length > 100 || email.length > 254 || subject.length > 150 || message.length > 5000) {
      showFormStatus("One or more fields exceed the permitted length.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    showFormStatus("Sending your message…");

    try {
      const { error } = await supabaseClient
        .from("resume_contacts")
        .insert([{ name, email, subject: subject || null, message }]);

      if (error) throw error;

      showFormStatus("Thank you. Your message has been sent successfully.", "success");
      contactForm.reset();
      trackEvent("contact_submission", { form_name: "portfolio_contact" });
    } catch (error) {
      console.error("Contact form submission failed:", error);
      showFormStatus(
        "Sorry, your message could not be sent. Please try again later or use the email link.",
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Send message <span>↗</span>';
    }
  });
}



/* =========================================
   AETHER FLOATING MUSIC CONTROLLER
========================================= */

const audio = document.getElementById("backgroundMusic");

const floatingMusic = document.getElementById("floatingMusic");
const musicLauncher = document.getElementById("musicLauncher");
const musicPanel = document.getElementById("musicPanel");

const musicButton = document.getElementById("musicButton");
const musicClose = document.getElementById("musicClose");

const musicStatus = document.getElementById("musicStatus");
const volumeButton = document.getElementById("volumeButton");

if (
    audio &&
    floatingMusic &&
    musicLauncher &&
    musicPanel &&
    musicButton &&
    musicClose &&
    musicStatus &&
    volumeButton
) {

    audio.volume = 0.55;
    audio.loop = true;

    /* OPEN AND CLOSE PANEL */

    function toggleMusicPanel(forceOpen) {

        const shouldOpen =
            typeof forceOpen === "boolean"
                ? forceOpen
                : !floatingMusic.classList.contains("panel-open");

        floatingMusic.classList.toggle("panel-open", shouldOpen);

        musicLauncher.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );

        musicPanel.setAttribute(
            "aria-hidden",
            String(!shouldOpen)
        );

    }

    musicLauncher.addEventListener("click", () => {
        toggleMusicPanel();
    });

    musicClose.addEventListener("click", () => {
        toggleMusicPanel(false);
    });


    /* PLAY MUSIC */

    async function playMusic() {

        try {

            await audio.play();

            musicStatus.textContent = "NOW PLAYING";

            musicButton.textContent = "Ⅱ";

            musicButton.setAttribute(
                "aria-label",
                "Pause music"
            );

            floatingMusic.classList.add("is-playing");

        } catch (error) {

            console.warn("Music playback failed:", error);

            musicStatus.textContent =
                error.name === "NotAllowedError"
                    ? "Press play to enable music"
                    : "Unable to load music file";

        }

    }


    /* PAUSE MUSIC */

    function pauseMusic() {

        audio.pause();

        musicStatus.textContent = "MUSIC PAUSED";

        musicButton.textContent = "▶";

        musicButton.setAttribute(
            "aria-label",
            "Play music"
        );

        floatingMusic.classList.remove("is-playing");

    }


    /* PLAY / PAUSE BUTTON */

    musicButton.addEventListener("click", () => {

        if (audio.paused) {
            playMusic();
        } else {
            pauseMusic();
        }

    });


    /* VOLUME / MUTE */

    volumeButton.addEventListener("click", () => {

        audio.muted = !audio.muted;

        volumeButton.textContent =
            audio.muted ? "×" : "♪";

        volumeButton.setAttribute(
            "aria-label",
            audio.muted ? "Unmute music" : "Mute music"
        );

    });


    /* AUDIO EVENTS */

    audio.addEventListener("play", () => {
        floatingMusic.classList.add("is-playing");
        musicStatus.textContent = "NOW PLAYING";
        musicButton.textContent = "Ⅱ";
    });

    audio.addEventListener("pause", () => {
        floatingMusic.classList.remove("is-playing");
        musicStatus.textContent = "MUSIC PAUSED";
        musicButton.textContent = "▶";
    });

    audio.addEventListener("error", () => {
        musicStatus.textContent = "AUDIO FILE NOT FOUND";
        pauseMusic();
    });


    /* CLOSE PANEL WITH ESCAPE */

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            toggleMusicPanel(false);
        }

    });

}

/* =========================================
   AUTOPLAY ON WEBSITE VISIT
========================================= */

// Attempt to start music when the page loads.
async function attemptAutoplay() {

    try {

        audio.muted = false;
        audio.volume = 0.35;

        await audio.play();

        musicStatus.textContent = "NOW PLAYING SPECIALLY FOR YOU";

        musicButton.textContent = "Ⅱ";

        floatingMusic.classList.add("is-playing");

        console.log("Background music started.");

    } catch (error) {

        console.log(
            "Autoplay blocked by browser. Waiting for visitor interaction."
        );

        musicStatus.textContent = "TAP TO ENABLE MUSIC";

        musicButton.textContent = "▶";

    }

}

// Start autoplay after the page is ready.
if (document.readyState === "complete") {

    attemptAutoplay();

} else {

    window.addEventListener("load", attemptAutoplay, {
        once: true
    });

}


// Retry playback after the visitor's first interaction.
let autoplayRetryUsed = false;

async function retryAutoplay() {

    if (autoplayRetryUsed || !audio.paused) {
        return;
    }

    autoplayRetryUsed = true;

    await playMusic();

}

["click", "touchstart", "keydown"].forEach(eventName => {

    document.addEventListener(eventName, retryAutoplay, {
        once: true,
        passive: true
    });

});
