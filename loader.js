console.log('ok')
import * as THREE from 'three';

const preloader = document.getElementById('preloader');
const loaderBar = document.getElementById('loader-bar');
const loadingManager = new THREE.LoadingManager();

loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
    const progress = itemsLoaded / itemsTotal;
    loaderBar.style.width = `${progress * 100}%`;
    // console.log(`Loading: ${url}. Progress: ${itemsLoaded}/${itemsTotal}`);
};

loadingManager.onLoad = () => {
    console.log('Loading complete!');
    // Add a small delay for visual effect before fading out
    setTimeout(() => {
        preloader.classList.add('hidden');
        // Optional: Remove preloader from DOM after transition
        preloader.addEventListener('transitionend', () => {
           // preloader.remove(); // Uncomment if you want to remove it
        }, { once: true });

        // Dispatch a custom event to signal loading is complete
        window.dispatchEvent(new CustomEvent('assetsLoaded'));

    }, 500); // 500ms delay
};

loadingManager.onError = (url) => {
    console.error(`There was an error loading ${url}`);
        // Handle loading errors, maybe show a message
};

export { loadingManager };




