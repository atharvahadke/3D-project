import { initThree, camera, scene } from './three-scene.js';
import { initAnimations } from './animations.js';
import { initGyroscope, updateGyroRotation, requestGyroPermission } from './gyroscope.js';
import { initUI } from './ui.js';
import { loadingManager } from './loader.js'; // Import to ensure it's initialized

console.log("Main script loaded.");

// --- Initialization ---
function initApp() {
    console.log("Initializing App...");
    initThree();      // Setup Three.js scene, camera, renderer
    initUI();         // Setup navigation clicks, form handlers
    initAnimations(); // Setup GSAP scroll triggers and animations
    initGyroscope();  // Setup device orientation listener

    // Start the render loop (already called inside initThree)

    console.log("App Initialized.");

     // Example: Add a button dynamically if needed for iOS Gyro permission
    // This ideally should be part of your static HTML or added more elegantly
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
         const permButton = document.createElement('button');
         permButton.textContent = 'Enable Motion Control';
         permButton.style.position = 'fixed';
         permButton.style.bottom = '10px';
         permButton.style.left = '10px';
         permButton.style.zIndex = '100';
         permButton.style.padding = '10px';
         permButton.style.background = 'rgba(0, 255, 255, 0.7)';
         permButton.style.border = 'none';
         permButton.style.color = '#000';
         permButton.style.cursor = 'pointer';
         permButton.style.borderRadius = '5px';
                  permButton.onclick = () => {
              requestGyroPermission();
              permButton.remove(); // Remove after click
         };
         document.body.appendChild(permButton);
         // Hide button after a timeout if no interaction - optional
         // setTimeout(() => permButton.remove(), 15000);
    }
}

// --- Main Execution ---
// Ensure DOM is ready before initializing
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Add gyroscope update to the existing animation loop (or create a dedicated update loop)
// Modify the animate function in three-scene.js to include this:
// Inside animate() in three-scene.js:
// import { updateGyroRotation } from './gyroscope.js'; // Add this import
// ... inside the animate function ...
//    updateGyroRotation(); // Call the gyro update function each frame
// ... rest of the animate function ...
// Make sure to export and import updateGyroRotation correctly between modules.
// (For simplicity, I won't rewrite three-scene.js again, just pointing out where to add the call)