import { scrollToSection } from './animations.js';

const navLinks = document.querySelectorAll('#main-nav .nav-link');
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');

function initUI() {
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');

            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to the clicked link
            link.classList.add('active');

            // Scroll the page/animation to the target section
            scrollToSection(sectionId);
        });
    });

     // Basic Contact Form Handling (Client-Side Only Example)
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent default page reload
            formStatus.textContent = 'Sending...';
             // Simulate sending delay
            setTimeout(() => {
                // In a real app, you'd send this data via fetch() to a server/service
                console.log('Form submitted (simulated):');
                console.log('Name:', contactForm.name.value);
                console.log('Email:', contactForm.email.value);
                console.log('Message:', contactForm.message.value);

                 formStatus.textContent = 'Message Sent! (Demo)';
                 contactForm.reset(); // Clear the form

                // Hide status message after a few seconds
                setTimeout(() => {
                    formStatus.textContent = '';
                }, 4000);

            }, 1500); // Simulate 1.5 second network request
        });
    } else {
        console.warn("Contact form not found.");
    }
}

// Function to update active navigation link based on scroll position
function updateNavigation(activeSectionId) {
    navLinks.forEach(link => {
        if (link.getAttribute('data-section') === activeSectionId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}


export { initUI, updateNavigation };