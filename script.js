document.addEventListener("DOMContentLoaded", () => {
    
    // Dynamic tracking of sections on user scroll interface
    const webSections = document.querySelectorAll("section");
    const navigationDots = document.querySelectorAll(".side-nav .dot");

    const trackActiveViewportSection = () => {
        let activeId = "";
        const scrollThreshold = window.scrollY + window.innerHeight / 3;

        webSections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollThreshold >= sectionTop) {
                activeId = section.getAttribute("id");
            }
        });

        navigationDots.forEach(dot => {
            dot.classList.remove("active");
            if (dot.getAttribute("data-target") === activeId) {
                dot.classList.add("active");
            }
        });
    };

    // Click events mapping across side nav dots
    navigationDots.forEach(dot => {
        dot.addEventListener("click", function() {
            const targetSectionId = this.getAttribute("data-target");
            scrollToSection(targetSectionId);
        });
    });

    // Central scroll routine configuration
    window.scrollToSection = (sectionId) => {
        const structuralElement = document.getElementById(sectionId);
        if (structuralElement) {
            window.scrollTo({
                top: structuralElement.offsetTop - 80, // Accounts for navbar overhead height
                behavior: "smooth"
            });
        }
    };

    // Native tracking listener assignment
    window.addEventListener("scroll", trackActiveViewportSection);

    // Modal Display Logic Architecture
    const playerModal = document.getElementById("playerModal");
    const openModalBtn = document.getElementById("openModalBtn");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const setupForm = document.getElementById("setupForm");

    // Pre-load the victory audio track globally within the script context
    const victoryAudio = new Audio("welcome.mp3");

    const toggleModalState = (shouldOpen) => {
        if (shouldOpen) {
            playerModal.classList.add("active");
            document.body.classList.add("modal-open");
        } else {
            playerModal.classList.remove("active");
            document.body.classList.remove("modal-open");
            setupForm.reset();
            
            // Optional: Pause and reset the audio if they back out of the modal
            victoryAudio.pause();
            victoryAudio.currentTime = 0;
        }
    };

    // Triggered the instant the user hits the main "START GAME" hero button
    openModalBtn.addEventListener("click", () => {
        toggleModalState(true);
        
        // Play the track immediately on user interaction
        victoryAudio.play().catch((error) => {
            console.log("Audio playback was caught or restricted by browser policies:", error);
        });
    });

    closeModalBtn.addEventListener("click", () => toggleModalState(false));

    // Close modal if user clicks outside of the primary modal content box
    playerModal.addEventListener("click", (e) => {
        if (e.target === playerModal) {
            toggleModalState(false);
        }
    });

    // Form submission processing - Redirects into Game with parameters
    setupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        // Grab values cleanly from index order
        const inputs = setupForm.querySelectorAll(".player-input-group input");
        const playerNames = [];

        inputs.forEach((input) => {
            playerNames.push(input.value.trim());
        });

        // Pack player array names to session cache storage
        sessionStorage.setItem("raceToEarthPlayers", JSON.stringify(playerNames));

        // Direct, instant redirect since audio has already been playing in the background
        window.location.href = "game.html";
    });

    // Form interception process for validation confirmation (Footer Email)
    const signupForm = document.getElementById("signupForm");
    const emailInput = document.getElementById("emailInput");

    signupForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const secureValue = emailInput.value.trim();
        
        if (secureValue) {
            alert(`Deployment confirmed! Verification coordinates dispatched to: ${secureValue}. Prepare to race to Earth.`);
            emailInput.value = "";
        }
    });
});