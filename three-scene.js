
console.log(1)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { loadingManager } from './loader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';











let scene, camera, renderer, controls, composer;
let clock = new THREE.Clock();
let sectionsData = {}; // To store 3D objects related to sections
let particles;

const neonMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Base color (can be white or tinted)
    emissive: 0x00ffff, // Neon cyan glow color
    emissiveIntensity: 1.5, // Glow intensity
    metalness: 0.2,
    roughness: 0.4,
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xadd8e6, // Light blueish
    metalness: 0.1,
    roughness: 0.05,
    transmission: 1.0, // Make it transparent
    thickness: 1.5,   // Thickness for refraction effects
    ior: 1.5,         // Index of refraction (like glass)
    transparent: true,
    opacity: 0.7,
});


function initThree() {
    // --- Basic Setup ---
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5; // Initial camera position

    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('webgl-canvas'),
        antialias: true,
        alpha: true // Make canvas transparent to see CSS background if needed
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Optimize pixel ratio
    // Enable physically correct lighting
    renderer.useLegacyLights = false;
    // Tone mapping for better HDR/Bloom effect
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;


    clock = new THREE.Clock();

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0x404040, 1); // Soft white light
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Neon Point Light (Example)
    const neonPointLight = new THREE.PointLight(0x00ffff, 2, 20); // color, intensity, distance
    neonPointLight.position.set(0, 2, -3); // Position near potential neon objects
    scene.add(neonPointLight);

    // --- Controls (for Desktop Debugging/Interaction) ---
    // Disable for production if relying solely on scroll/gyro
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Smooths movement
    controls.enabled = true; // Enable/disable as needed

    // --- Post Processing (Bloom for Neon Glow) ---
    const renderScene = new RenderPass(scene, camera);

    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        1.2, // strength (adjust for desired glow intensity)
        0.1, // radius (blur radius)
        0.85 // threshold (pixels brighter than this threshold will glow)
    );

    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);


    // --- Water Floor ---
    const floorGeometry = new THREE.PlaneGeometry(50, 50); // Large plane
    const floorMirror = new Reflector(floorGeometry, {
        clipBias: 0.003,
        textureWidth: window.innerWidth * window.devicePixelRatio,
        textureHeight: window.innerHeight * window.devicePixelRatio,
        color: 0x777777, // Water color tint
                recursion: 1 // How many times reflections reflect
    });
    floorMirror.position.y = -2; // Position below center
    floorMirror.rotation.x = -Math.PI / 2; // Rotate flat
    scene.add(floorMirror);

     // --- Add Floating Particles ---
    createParticles();

    // --- Create Section Objects ---
    createSectionObjects(); // Call function to create 3D elements for sections


    // --- Event Listeners ---
    window.addEventListener('resize', onWindowResize);

    // --- Start Animation Loop ---
    animate();
}

function createSectionObjects() {
    // --- Home Section ---
    // Placeholder 3D Logo (Replace with GLTF model or TextGeometry)
     const loader = new FontLoader(loadingManager);
     loader.load('https://threejs.org/examples/fonts/helvetiker_bold.typeface.json', function (font) {
        const textGeo = new TextGeometry('sushant chutiya hai\nsabka mu mai leta hai\nsunni sala', {
            font: font,
            size: 0.6,
            height: 0.1,
            curveSegments: 12,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.01,
            bevelOffset: 0,
            bevelSegments: 5
        });
        textGeo.center(); // Center the geometry

        const textMesh = new THREE.Mesh(textGeo, neonMaterial.clone()); // Use neon
        textMesh.position.set(0, 1, -2); // Position for home
        textMesh.visible = false; // Initially hidden for intro animation
        scene.add(textMesh);
        sectionsData.home = { logo: textMesh, cameraPos: { x: 0, y: 1, z: 5 } };
    });


    // --- About Section ---
    // Example: Floating text panel (using simple plane + texture or TextGeometry)
    const aboutPanelGeo = new THREE.PlaneGeometry(3, 1.5);
    const aboutPanelMat = new THREE.MeshStandardMaterial({ color: 0x222255, transparent: true, opacity: 0.8 });
    const aboutPanel = new THREE.Mesh(aboutPanelGeo, glassMaterial.clone());
    aboutPanel.position.set(-4, 0, -5); // Position for about
    aboutPanel.rotation.y = Math.PI / 8;
    aboutPanel.visible = false; // Initially hidden
    scene.add(aboutPanel);
    // Add TextGeometry for "About Me" title here if desired
    sectionsData.about = { panel: aboutPanel, cameraPos: { x: -3.5, y: 0.5, z: -2 } };


    // --- Projects Section ---
    // Example: 3D Cards (Planes)
    const projectGroup = new THREE.Group();
    const cardGeo = new THREE.BoxGeometry(1.5, 1, 0.1);
    for (let i = 0; i < 3; i++) {
        const cardMat = neonMaterial.clone(); // Clone for different potential colors/textures later
        cardMat.emissive.setHex(Math.random() * 0xffffff); // Random neon color for example
        const card = new THREE.Mesh(cardGeo, cardMat);
        card.position.set((i - 1) * 2.5, 0, 0); // Spread them out
        card.visible = false; // Initially hidden
        projectGroup.add(card);
    }
    projectGroup.position.set(0, -0.5, -10); // Position group for projects
    scene.add(projectGroup);
    sectionsData.projects = { group: projectGroup, cards: projectGroup.children, cameraPos: { x: 0, y: 0, z: -6 } };


    // --- Skills Section ---
     // Example: Floating Icons (Spheres for now)
    const skillsGroup = new THREE.Group();
    const iconGeo = new THREE.SphereGeometry(0.3, 16, 16);
     for (let i = 0; i < 5; i++) {
        const iconMat = glassMaterial.clone();
        iconMat.color.setHex(Math.random() * 0xffffff); // Random color tint
        const icon = new THREE.Mesh(iconGeo, iconMat);
        // Arrange in a circle or arc
        const angle = (i / 5) * Math.PI * 1.5 - Math.PI * 0.75;
        icon.position.set(Math.cos(angle) * 2.5, Math.sin(angle) * 1.0 + 0.5, 0);
        icon.visible = false; // Initially hidden
        skillsGroup.add(icon);
    }
    skillsGroup.position.set(5, 0.5, -8); // Position group for skills
    scene.add(skillsGroup);
    sectionsData.skills = { group: skillsGroup, icons: skillsGroup.children, cameraPos: { x: 5, y: 1, z: -4 } };


    // --- Contact Section ---
    // Background element - maybe animated noise or abstract shape
    const contactBgGeo = new THREE.PlaneGeometry( 5, 3 );
        // Could use a ShaderMaterial here for cool effects
    const contactBgMat = new THREE.MeshBasicMaterial( { color: 0x1a0033, transparent: true, opacity: 0.5, side: THREE.DoubleSide } );
    const contactBg = new THREE.Mesh( contactBgGeo, contactBgMat );
    contactBg.position.set(0, -0.5, -15); // Far back for contact
    contactBg.visible = false;
    scene.add(contactBg);
    sectionsData.contact = { background: contactBg, cameraPos: { x: 0, y: 0, z: -11.5 } }; // Camera looks towards the background

    console.log("Section objects created:", sectionsData);
}

function createParticles() {
    const particleCount = 5000;
    const positions = new Float32Array(particleCount * 3);
    const geometry = new THREE.BufferGeometry();

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 30; // x spread
        positions[i3 + 1] = (Math.random() - 0.5) * 20; // y spread
        positions[i3 + 2] = (Math.random() - 0.5) * 30; // z spread
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Use a texture for particles (create a simple white dot png)
    const particleTexture = new THREE.TextureLoader(loadingManager).load('./assets/textures/particle.png'); // Make sure this path is correct

    const material = new THREE.PointsMaterial({
        color: 0x5555ff, // Light blueish particles
        size: 0.05,
        map: particleTexture,
        blending: THREE.AdditiveBlending, // Nice effect for bright particles
        depthWrite: false, // Prevent particles from blocking transparent objects incorrectly
        transparent: true,
        sizeAttenuation: true // Particles smaller further away
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}


function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight); // Resize composer
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Update controls if enabled
    if (controls && controls.enabled) {
        controls.update();
    }

     // Animate particles (simple rotation/drift)
    if (particles) {
        // particles.rotation.y += delta * 0.05;
         // Optional: Animate individual particles slightly (more intensive)
        const positions = particles.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
             positions[i + 1] += Math.sin(elapsed + i) * 0.0005; // Gentle up/down bobbing
        }
        particles.geometry.attributes.position.needsUpdate = true;
    }


    // Render using composer for post-processing effects
    // renderer.render(scene, camera); // Use this if NOT using EffectComposer
    composer.render(delta);
}


export { initThree, scene, camera, sectionsData, controls };