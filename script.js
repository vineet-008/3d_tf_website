import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2(0x030305, 0.05);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const objectsGroup = new THREE.Group();
scene.add(objectsGroup);

const materials = [
    new THREE.MeshStandardMaterial({ color: 0x5e6ad2, wireframe: true }),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.1, metalness: 0.8 }),
    new THREE.MeshPhysicalMaterial({ color: 0x3341b5, transmission: 0.9, opacity: 1, metalness: 0, roughness: 0, ior: 1.5, thickness: 0.5 })
];

const geometries = [
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TetrahedronGeometry(1, 0),
    new THREE.TorusGeometry(0.8, 0.2, 16, 50)
];

const objectCount = 60;
const sceneObjects = [];

for (let i = 0; i < objectCount; i++) {
    const geo = geometries[Math.floor(Math.random() * geometries.length)];
    const mat = materials[Math.floor(Math.random() * materials.length)];
    const mesh = new THREE.Mesh(geo, mat);
    
    mesh.position.x = (Math.random() - 0.5) * 20;
    mesh.position.y = (Math.random() - 0.5) * 20;
    mesh.position.z = (Math.random() - 1) * 40;
    
    mesh.rotation.x = Math.random() * Math.PI;
    mesh.rotation.y = Math.random() * Math.PI;
    
    mesh.userData = {
        rotX: (Math.random() - 0.5) * 0.02,
        rotY: (Math.random() - 0.5) * 0.02
    };

    objectsGroup.add(mesh);
    sceneObjects.push(mesh);
}

const particleGeo = new THREE.BufferGeometry();
const particleCount = 2000;
const posArray = new Float32Array(particleCount * 3);

for(let i = 0; i < particleCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 50;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particleMat = new THREE.PointsMaterial({
    size: 0.05,
    color: 0x5e6ad2,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0x5e6ad2, 3, 20);
pointLight.position.set(0, 0, 0);
scene.add(pointLight);

gsap.to(camera.position, {
    z: -30,
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1
    }
});

gsap.to(objectsGroup.rotation, {
    z: Math.PI / 4,
    ease: "none",
    scrollTrigger: {
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5
    }
});

const contentBlocks = document.querySelectorAll('.content-block');
contentBlocks.forEach((block) => {
    gsap.to(block, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: block,
            start: "top 80%",
            toggleActions: "play none none reverse"
        }
    });
});

ScrollTrigger.create({
    trigger: "#section-events",
    start: "top center",
    onEnter: () => gsap.to(pointLight, { intensity: 10, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.inOut" }),
    onLeaveBack: () => gsap.to(pointLight, { intensity: 3, duration: 0.5 })
});

let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX) * 0.001;
    mouseY = (event.clientY - windowHalfY) * 0.001;
});

const eventCards = document.querySelectorAll('.card');
eventCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
        gsap.to(particles.rotation, { y: "+=0.5", duration: 1, ease: "power2.out" });
    });
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    sceneObjects.forEach(mesh => {
        mesh.rotation.x += mesh.userData.rotX;
        mesh.rotation.y += mesh.userData.rotY;
    });

    particles.rotation.y = elapsedTime * 0.05;

    targetX = mouseX * 2;
    targetY = mouseY * 2;
    
    camera.position.x += 0.05 * (targetX - camera.position.x);
    camera.position.y += 0.05 * (-targetY - camera.position.y);
    
    pointLight.position.x = camera.position.x;
    pointLight.position.y = camera.position.y;
    pointLight.position.z = camera.position.z - 5;

    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
