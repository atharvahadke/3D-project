import { camera, scene } from './three-scene.js';
import { MathUtils } from 'three'; // Use MathUtils for lerp

let hasGyroscope = false;
let isGyroEnabled = false;
const gyroSensitivity = 0.002; // Adjust sensitivity
const lerpFactor = 0.1; // Smoothing factor (0 to 1)
let targetRotation = { x: 0, y: 0 }; // Target rotation based on gyro
let currentRotation = { x: 0, y: 0 }; // Current smoothed rotation

function initGyroscope() {
    // Check for DeviceOrientationEvent support
    if (window.DeviceOrientationEvent) {
        // Ask for permission on iOS 13+
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
            // Show a button or prompt to the user to grant permission
            // For this example, we'll try requesting it directly, but this
            // needs user interaction in a real app.
            // This part is tricky and often requires a user gesture (click)
            console.log("iOS detected. Gyroscope requires user permission.");
             // Example: Add a button to request permission
            // const permButton = document.createElement('button');
            // permButton.textContent = 'Enable Motion Control';
            // permButton.onclick = requestGyroPermission;
            // document.body.appendChild(permButton);
             // For now, we just add the listener assuming permission might be granted later or isn't needed
             window.addEventListener('deviceorientation', handleOrientation);

        } else {
            // Non-iOS 13+ or Android
            console.log("Adding gyroscope listener.");
            window.addEventListener('deviceorientation', handleOrientation);
        }
    } else {
        console.log("DeviceOrientationEvent not supported on this browser/device.");
    }
}


// Function to request permission (MUST be called from a user gesture)
function requestGyroPermission() {
    DeviceOrientationEvent.requestPermission()
        .then(permissionState => {
            if (permissionState === 'granted') {
                console.log('Gyroscope permission granted.');
                window.addEventListener('deviceorientation', handleOrientation);
                 hasGyroscope = true;
                 isGyroEnabled = true;
                 // Remove the button after permission granted
                 // this.remove(); // 'this' refers to the button if called via onclick
            } else {
                console.log('Gyroscope permission denied.');
                 alert('Motion control permission denied. You can enable it in your browser settings.');
            }
        })
        .catch(console.error);
}


function handleOrientation(event) {
    if (!event.alpha || !event.beta || !event.gamma) {
        // Some devices might not provide all values initially or consistently
        // console.warn("Incomplete orientation data received.");
        return;
    }

    if (!hasGyroscope) {
        console.log("Gyroscope detected and active.");
        hasGyroscope = true;
         isGyroEnabled = true; // Enable by default once detected
    }
    if (!isGyroEnabled) return; // Allow disabling


    // Beta: Rotation around X axis [-180, 180] (tilt front/back)
    // Gamma: Rotation around Y axis [-90, 90] (tilt left/right)
    // Alpha: Rotation around Z axis [0, 360] (compass direction - less useful for camera look)

    // Normalize and map values (adjust ranges as needed)
    // We'll use gamma for horizontal look (Y rotation) and beta for vertical look (X rotation)
    const tiltLR = event.gamma; // Left/Right tilt (-90 to 90)
    const tiltFB = event.beta;  // Front/Back tilt (-180 to 180)

    // --- Calculate Target Rotation ---
    // Map gamma (tilt left/right) to camera Y rotation
    // Map beta (tilt front/back) to camera X rotation
    // Clamp values to prevent extreme rotation
    // Adjust the multiplier (gyroSensitivity) to control how much the view moves

    targetRotation.y = MathUtils.clamp(tiltLR * gyroSensitivity, -Math.PI / 8, Math.PI / 8); // Limit horizontal rotation
    targetRotation.x = MathUtils.clamp(tiltFB * gyroSensitivity, -Math.PI / 8, Math.PI / 8); // Limit vertical rotation

    // We don't apply rotation directly in the event handler to avoid jitter.
    // Instead, we update target values and apply smoothed rotation in the animation loop.
}
// Call this function within the main animation loop (requestAnimationFrame)
function updateGyroRotation() {
    if (!isGyroEnabled || !hasGyroscope) return;

    // --- Apply Smoothed Rotation (Lerp) ---
    // Interpolate current rotation towards the target rotation
    currentRotation.x = MathUtils.lerp(currentRotation.x, targetRotation.x, lerpFactor);
    currentRotation.y = MathUtils.lerp(currentRotation.y, targetRotation.y, lerpFactor);

    // Apply the smoothed rotation offsets to the camera's base rotation
    // Assumes camera rotation is primarily controlled by scroll/fixed points
    // We add the gyro offset to this base rotation.
    // This is a simple approach; more complex scenarios might need quaternions.

    // Get the camera's current rotation (set by scroll animation)
    // Note: Direct manipulation might conflict with GSAP scroll animation if
    // GSAP is also animating rotation. It's often better to rotate a PARENT group
    // containing the camera, or apply offset to lookAt target.

    // Option 1: Rotate camera directly (simpler, potential conflict with GSAP rotation tweens)
     // camera.rotation.x += currentRotation.x; // Apply smoothed offset THIS FRAME
     // camera.rotation.y += currentRotation.y;
     // This ^^^ ADDs rotation every frame, causing spin. Incorrect.

     // We need to SET the rotation based on a base + offset.
     // Let's assume GSAP sets the BASE rotation, and gyro ADDS a small offset.
     // Problem: GSAP overwrites rotation each frame during scroll tween.

    // Option 2: Rotate a group containing the camera (better isolation)
    // Create a cameraGroup in three-scene.js, add camera to it, add group to scene.
    // Animate cameraGroup position/rotation in animations.js
    // Apply gyro rotation to the *camera* inside the group.
    // camera.rotation.set(currentRotation.x, currentRotation.y, 0);

    // Option 3: Adjust LookAt Target (Good for subtle parallax)
    const baseLookAt = new THREE.Vector3(0, 0, -1); // Default forward
    baseLookAt.applyQuaternion(camera.quaternion); // Get current look direction set by scroll/etc.
    baseLookAt.add(new THREE.Vector3(currentRotation.y * 5, currentRotation.x * 5, 0)); // Apply offset (adjust multiplier)
    // camera.lookAt(baseLookAt); // This might require controls.target update too

     // --- Simplified Approach for Demo: Directly Offset Camera Rotation slightly ---
     // This will add a subtle 'look around' effect based on tilt, relative to the
     // camera's orientation set by the scroll animation.
     // We assume the scroll animation sets camera.position, and we subtly adjust rotation.
     // If scroll also animates rotation heavily, this needs refinement (like Option 2).

    // Store the base rotation set by GSAP/ScrollTrigger if possible (tricky)
    // Or, calculate the offset needed FROM the current rotation TO the target gyro rotation
    // camera.rotation.x = BASE_X + currentRotation.x; // Ideal, but need BASE_X
    // camera.rotation.y = BASE_Y + currentRotation.y; // Ideal, but need BASE_Y

    // Simplest temporary method (might jitter if GSAP also controls rotation):
     camera.rotation.x = MathUtils.lerp(camera.rotation.x, camera.rotation.x + targetRotation.x, lerpFactor * 0.5); // Gently nudge towards target offset
     camera.rotation.y = MathUtils.lerp(camera.rotation.y, camera.rotation.y + targetRotation.y, lerpFactor * 0.5);


}

// Function to toggle gyro on/off (e.g., via a UI button)
function toggleGyro(enable) {
    if (hasGyroscope) {
        isGyroEnabled = enable;
        console.log(`Gyroscope ${isGyroEnabled ? 'enabled' : 'disabled'}`);
        if (!isGyroEnabled) {
            // Reset target rotation when disabling
            targetRotation.x = 0;
            targetRotation.y = 0;
            // Optionally smoothly return camera to non-gyro orientation
            // gsap.to(currentRotation, { x: 0, y: 0, duration: 0.5 });
        }
    } else {
         console.log("Gyroscope not available or permission not granted.");
    }
}
export { initGyroscope, updateGyroRotation, toggleGyro, requestGyroPermission };