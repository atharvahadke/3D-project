import { camera, sectionsData, controls } from './three-scene.js';
import { updateNavigation } from './ui.js';




gsap.registerPlugin(ScrollTrigger);

let scrollTween; // To store the main scroll animation

function initAnimations() {
    console.log("Initializing animations...");

    // Make sure GSAP and ScrollTrigger are loaded
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.error("GSAP or ScrollTrigger not loaded!");
        return;
    }
     // Wait for assets to load before starting animations
     window.addEventListener('assetsLoaded', setupScrollAnimation, { once: true });

    // Hide contact form initially
    gsap.set(".contact-form-container", { bottom: "-100%", opacity: 0 });
}

function setupScrollAnimation() {
    console.log("Setting up scroll animations...");
     if (!sectionsData || Object.keys(sectionsData).length === 0) {
               console.warn("Section data not ready for animations yet.");
        // Optionally retry after a short delay
        // setTimeout(setupScrollAnimation, 500);
        return;
    }

    // --- Intro Animation ---
    // Ensure home logo exists before animating
    if (sectionsData.home?.logo) {
         gsap.fromTo(sectionsData.home.logo.scale,
             { x: 0.1, y: 0.1, z: 0.1 },
             { x: 1, y: 1, z: 1, duration: 1.5, ease: "power3.out", delay: 0.5 } // Delay after load fade
         );
         gsap.to(sectionsData.home.logo, { visible: true, delay: 0.5 });
    } else {
        console.warn("Home logo not found for intro animation.");
    }
    // Camera intro (optional - zoom out slightly)
    gsap.fromTo(camera.position, { z: 3 }, { z: sectionsData.home?.cameraPos?.z || 5, duration: 2, ease: "power3.inOut", delay: 0.2 });


    // --- Main Scroll-Triggered Camera Movement ---
    const sectionOrder = ['home', 'about', 'projects', 'skills', 'contact'];
    const cameraTargets = sectionOrder.map(key => sectionsData[key]?.cameraPos || { x: 0, y: 0, z: 0 });
    // Add lookAt targets if needed, e.g., camera.lookAt(targetPosition) inside the tween

    // Disable OrbitControls during scroll animation if they conflict
    // if (controls) controls.enabled = false;

    scrollTween = gsap.timeline({
        scrollTrigger: {
            trigger: "#scroll-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5, // Smooth scrubbing effect (higher number = smoother/more lag)
            // markers: true, // For debugging scroll trigger points
            onUpdate: (self) => {
                // Update navigation based on scroll progress
                 const progress = self.progress;
                 const sectionIndex = Math.floor(progress * (sectionOrder.length - 0.01)); // Get current section index
                 updateNavigation(sectionOrder[sectionIndex]);

                 // Optional: Disable OrbitControls if actively scrolling
                 // if (self.isActive && controls) controls.enabled = false;
                 // else if (!self.isActive && controls) controls.enabled = true;
            },
             onLeaveBack: () => updateNavigation('home'), // Ensure home is active when scrolling back to top
             onEnter: () => updateNavigation('home') // Ensure home is active initially
        }
    });

    // Add camera position tweens for each section transition
    for (let i = 0; i < cameraTargets.length; i++) {
        // Add a point in the timeline for each section
        // The position in the timeline corresponds to the scroll position
        scrollTween.to(camera.position, {
            x: cameraTargets[i].x,
            y: cameraTargets[i].y,
            z: cameraTargets[i].z,
            duration: 1, // Duration of the transition between sections
            ease: "power2.inOut"
        }, `section${i}`); // Label for the start of this section's animation

        // Optional: Animate camera lookAt if needed
        // scrollTween.to(controls.target, { ... target position ... }, `section${i}`);
    }


    // --- Section Element Animations ---
    sectionOrder.forEach((key, index) => {
        const section = document.getElementById(key);
        const section3DData = sectionsData[key];
        if (!section || !section3DData) return;

        const triggerOptions = {
            trigger: section,
            start: "top center+=10%", // When the top hits the center + 10%
            end: "bottom center-=10%", // When the bottom leaves the center - 10%
            // markers: true, // Debug markers for this section
            toggleActions: "play reverse play reverse", // Play on enter, reverse on leave
             // Scrub can be tricky with toggleActions, use one or the other per element generally
             // scrub: true
        };

        // Animate visibility/scale of 3D elements for the section
        let elementToAnimate;
        let elementsToAnimate = []; // For groups like projects/skills

        switch(key) {
                      case 'home':
                elementToAnimate = section3DData.logo;
                break;
            case 'about':
                elementToAnimate = section3DData.panel;
                 break;
            case 'projects':
                elementsToAnimate = section3DData.cards || [];
                 break;
            case 'skills':
                elementsToAnimate = section3DData.icons || [];
                 break;
             case 'contact':
                 elementToAnimate = section3DData.background; // Animate background if desired
                 // Animate the HTML form visibility separately
                 gsap.to(".contact-form-container", {
                    scrollTrigger: {
                        trigger: section,
                         start: "top center",
                         end: "bottom bottom",
                         toggleClass: { targets: ".contact-form-container", className: "visible" },
                         // markers: true,
                         // toggleActions: "play none none reverse" // Only fade in/out, don't reverse on scroll up within section
                    },
                    // We use toggleClass in CSS for the actual transition
                });
                 break;
        }

         // Single element animation
        if (elementToAnimate) {
             gsap.timeline({ scrollTrigger: triggerOptions })
                 .fromTo(elementToAnimate.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(1.7)" })
                 .to(elementToAnimate, { visible: true }, 0); // Make visible at start
        }

        // Group elements animation (staggered)
        if (elementsToAnimate.length > 0) {
             gsap.timeline({ scrollTrigger: triggerOptions })
                 .fromTo(elementsToAnimate,
                     { scale: { x: 0.1, y: 0.1, z: 0.1 }, visible: false },
                     { scale: { x: 1, y: 1, z: 1 }, visible: true, duration: 0.6, ease: "power2.out", stagger: 0.15 } // Stagger effect
                 );
        }
    });
}

// Function to manually scroll to a section (used by UI clicks)
function scrollToSection(sectionId) {
    const sectionElement = document.getElementById(sectionId);
    if (!sectionElement || !ScrollTrigger.isTouch) { // ScrollToPlugin often better for non-touch
         const sectionIndex = ['home', 'about', 'projects', 'skills', 'contact'].indexOf(sectionId);
         if (scrollTween && sectionIndex !== -1) {
             // Calculate the progress corresponding to the section start
             const progress = sectionIndex / (scrollTween.scrollTrigger.end / window.innerHeight -1); // Approximate progress
             // Animate the scroll position
             gsap.to(window, {
                 scrollTo: {
                     y: sectionElement.offsetTop, // Scroll viewport to the section's top
                     autoKill: false // Prevent killing by user scroll
                 },
                 duration: 1.5, // Duration of the scroll animation
                 ease: "power3.inOut",
                 onComplete: () => {
                      // Maybe re-enable controls after scroll finishes
                     // if (controls) controls.enabled = true;
                 }
             });
              // Optional: Directly animate the timeline progress (can feel less natural than page scroll)
             // gsap.to(scrollTween, { progress: progress, duration: 1.5, ease: "power3.inOut" });
         }
    } else if (sectionElement) {
         // Fallback or alternative for touch devices if needed
         sectionElement.scrollIntoView({ behavior: 'smooth' });
    }
}


export { initAnimations, scrollToSection };