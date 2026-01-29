// Initialize EmailJS
(function () {
    // ZAMENI 'YOUR_PUBLIC_KEY' sa tvojim pravim Public Key-om iz EmailJS
    emailjs.init("nM5WN7AKVMkzCfhpV");
})();

// Custom Modal Logic
function showModal(message, title = "Obaveštenje") {
    const modal = document.getElementById('custom-modal');
    const msgElement = document.getElementById('modal-message');
    const titleElement = document.querySelector('.modal-title');

    if (modal && msgElement) {
        msgElement.textContent = message;
        if (titleElement) titleElement.textContent = title;

        modal.classList.add('active');

        // Auto-close on button click
        const closeBtn = document.getElementById('modal-close');
        if (closeBtn) {
            closeBtn.onclick = function () {
                modal.classList.remove('active');
            };
        }

        // Close on click outside
        modal.onclick = function (e) {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        };
    } else {
        // Fallback
        alert(message);
    }
}

// Slider Logic (UPDATED FOR NEW MENU)
let currentSlideIndex = 0;
let slides = [];

// Make globally available for onclick
window.changeSlide = function (n) {
    showSlide(currentSlideIndex += n);
}

function showSlide(n) {
    // Ensure we have slides
    slides = document.querySelectorAll('.flyer-container');
    if (!slides.length) return;

    let i;

    // Ako smo došli do kraja, vrati na prvi
    if (n >= slides.length) { currentSlideIndex = 0 }

    // Ako smo na početku i stisnemo lijevo, idi na zadnji
    if (n < 0) { currentSlideIndex = slides.length - 1 }

    // Sakrij sve slajdove (makni 'active' klasu)
    for (i = 0; i < slides.length; i++) {
        slides[i].classList.remove('active');
    }

    // Prikaži trenutni (dodaj 'active' klasu)
    slides[currentSlideIndex].classList.add('active');
}

// NEW: FULLSCREEN CARD LOGIC (JS INJECTION)
function initCocktailCards() {
    // 1. Create Overlay if not exists
    if (!document.getElementById('fullscreen-card-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'fullscreen-card-overlay';
        overlay.innerHTML = `
            <div class="fs-bg"></div>
            <div class="fs-close">&times;</div>
            <div class="fs-content">
                <div class="fs-title">Naslov</div>
                <div class="fs-desc">Opis</div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Close mechanics
        const closeBtn = overlay.querySelector('.fs-close');

        const closeOverlay = () => {
            overlay.classList.remove('active');
            document.body.style.overflow = ''; // Release scroll
        };

        closeBtn.addEventListener('click', closeOverlay);

        // Also close if clicking outside content (optional, but safer)
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeOverlay();
        });
    }

    const cards = document.querySelectorAll('.cocktail-card');
    const overlay = document.getElementById('fullscreen-card-overlay');
    const fsTitle = overlay.querySelector('.fs-title');
    const fsDesc = overlay.querySelector('.fs-desc');
    const fsBg = overlay.querySelector('.fs-bg');

    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            // Check if Mobile (user requested explicit fullscreen on click for phone)
            // Enabling for < 768px
            if (window.innerWidth < 768) {
                e.stopPropagation(); // Stop standard behavior

                // Get Data
                // Verify elements exist to avoid errors
                const titleEl = card.querySelector('h3');
                const descEl = card.querySelector('.card-desc');

                if (titleEl && descEl) {
                    const title = titleEl.innerText;
                    const desc = descEl.innerText;
                    // Use data attribute strictly, or fallback to background-image style if needed
                    // But data-img is safer.
                    let imgSrc = card.getAttribute('data-img');

                    // Fallback logic if data-img is missing
                    if (!imgSrc) {
                        const bgDiv = card.querySelector('.card-bg');
                        if (bgDiv && bgDiv.style.backgroundImage) {
                            imgSrc = bgDiv.style.backgroundImage.slice(5, -2);
                        } else {
                            imgSrc = 'img/koktel.png';
                        }
                    }

                    // Populate Overlay
                    fsTitle.innerText = title;
                    fsDesc.innerText = desc;
                    fsBg.style.backgroundImage = `url('${imgSrc}')`;

                    // Show Overlay
                    overlay.classList.add('active');
                    document.body.style.overflow = 'hidden'; // Lock scroll
                }
            }
        });
    });
}


document.addEventListener('DOMContentLoaded', () => {
    // Init components
    initCocktailCards();

    // Footer Year
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // Mobile Nav
    const navToggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.nav');

    if (navToggle && nav) {
        navToggle.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');
            navToggle.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        document.querySelectorAll('.nav a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                navToggle.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Prevent Enter key from submitting form and move to next field instead
    const overlayForm = document.querySelector('.reservation-form form');
    if (overlayForm) {
        const inputs = overlayForm.querySelectorAll('input, select');

        inputs.forEach((input, index) => {
            input.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const nextInput = inputs[index + 1];
                    if (nextInput) {
                        nextInput.focus();
                    } else {
                        // If it's the last input, move to textarea
                        const textarea = overlayForm.querySelector('textarea');
                        if (textarea) textarea.focus();
                    }
                }
            });
        });
    }

    // EmailJS Contact Form
    const contactForm = document.querySelector('.reservation-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', function (event) {
            event.preventDefault();

            // Promeni tekst dugmeta da korisnik zna da se šalje
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Slanje...';
            btn.disabled = true;

            const templateParams = {
                ime: document.getElementById('ime').value,
                telefon: document.getElementById('telefon').value,
                email: document.getElementById('email').value,
                datum: document.getElementById('datum').value,
                gosti: document.getElementById('gosti').value,
                lokacija: document.getElementById('lokacija').value,
                tip: document.getElementById('tip').value,
                poruka: document.getElementById('poruka').value
            };

            // Validacija - Provera da li su polja prazna
            const missingFields = [];
            if (!templateParams.ime) missingFields.push("Ime i prezime");
            if (!templateParams.telefon) missingFields.push("Telefon");
            if (!templateParams.email) missingFields.push("E-mail");
            if (!templateParams.datum) missingFields.push("Datum događaja");
            if (!templateParams.gosti) missingFields.push("Broj gostiju");
            if (!templateParams.lokacija) missingFields.push("Lokacija");
            if (!templateParams.tip) missingFields.push("Tip događaja");

            if (missingFields.length > 0) {
                showModal("Molimo vas popunite sledeća polja pre slanja:\n\n- " + missingFields.join("\n- "), "Nepotpuni podaci");
                // Vrati dugme u normalno stanje
                btn.textContent = originalText;
                btn.disabled = false;
                return; // Prekini izvršavanje, ne šalji mail
            }

            // ZAMENI 'YOUR_SERVICE_ID' i 'YOUR_TEMPLATE_ID' sa tvojim podacima
            emailjs.send('service_18dlleb', 'template_2of50ox', templateParams)
                .then(function () {
                    showModal('Hvala! Vaša poruka je uspešno poslata.', "Uspešno");
                    contactForm.reset();
                    btn.textContent = originalText;
                    btn.disabled = false;
                }, function (error) {
                    showModal('Došlo je do greške pri slanju:\n' + JSON.stringify(error), "Greška");
                    btn.textContent = originalText;
                    btn.disabled = false;
                });
        });
    }
});