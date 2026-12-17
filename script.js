// Copy text to clipboard and temporarily update the clicked button label
function copyText(button, text, copiedLabel = "Copied!") {
    if (button.dataset.copying === "true") return;

    const originalText = button.textContent;

    function showCopiedMessage() {
        button.dataset.copying = "true";
        button.textContent = copiedLabel;

        setTimeout(() => {
            button.textContent = originalText;
            delete button.dataset.copying;
        }, 2000);
    }

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(showCopiedMessage).catch(fallbackCopy);
    } else {
        fallbackCopy();
    }

    function fallbackCopy() {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showCopiedMessage();
    }
}

document.addEventListener("DOMContentLoaded", () => {

    // Animate skill bars on page load
    const skillBars = document.querySelectorAll(".bar-fill");
    skillBars.forEach((bar) => {
        const targetWidth = bar.style.width;
        bar.style.width = "0%";

        setTimeout(() => {
            bar.style.width = targetWidth;
        }, 250);
    });

    // Scroll reveal for sections
    const revealSections = document.querySelectorAll(".reveal");

    function checkScrollReveal() {
        const triggerPoint = window.innerHeight - 60;

        revealSections.forEach((section) => {
            const sectionTop = section.getBoundingClientRect().top;
            if (sectionTop < triggerPoint) {
                section.classList.add("visible");
            }
        });
    }

    checkScrollReveal();
    window.addEventListener("scroll", checkScrollReveal);

    // Back-to-top button
    const backToTopBtn = document.getElementById("backToTop");

    if (backToTopBtn) {
        window.addEventListener("scroll", () => {
            backToTopBtn.style.display = window.scrollY > 300 ? "block" : "none";
        });

        backToTopBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Category filter on projects.html
    const filterButtons = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".card[data-category]");
    const projectSections = document.querySelectorAll(".project-section");

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            filterButtons.forEach((btn) => btn.classList.remove("active"));
            button.classList.add("active");

            const selectedCategory = button.dataset.filter;

            projectCards.forEach((card) => {
                if (selectedCategory === "all" || card.dataset.category === selectedCategory) {
                    card.classList.remove("hidden");
                } else {
                    card.classList.add("hidden");
                }
            });

            projectSections.forEach((section) => {
                const visibleCards = section.querySelectorAll(".card:not(.hidden)");
                section.style.display = visibleCards.length === 0 ? "none" : "block";
            });
        });
    });
});