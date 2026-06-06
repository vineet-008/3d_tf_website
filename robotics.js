import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

const canvas = document.getElementById('robotics-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030305);
scene.fog = new THREE.FogExp2(0x030305, 0.05);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(5, 5, 8);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 3;
controls.maxDistance = 15;
controls.target.set(0, 2, 0);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(10, 10, 5);
dirLight.castShadow = true;
dirLight.shadow.camera.top = 10;
dirLight.shadow.camera.bottom = -10;
dirLight.shadow.camera.left = -10;
dirLight.shadow.camera.right = 10;
scene.add(dirLight);

const spotLight = new THREE.SpotLight(0x5e6ad2, 10);
spotLight.position.set(-5, 10, 0);
spotLight.angle = Math.PI / 4;
spotLight.penumbra = 0.5;
scene.add(spotLight);

const robotGroup = new THREE.Group();
const interactiveParts = [];

const darkMetal = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.8, roughness: 0.3 });
const lightMetal = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.6, roughness: 0.4 });
const accentMaterial = new THREE.MeshStandardMaterial({ color: 0x5e6ad2, emissive: 0x5e6ad2, emissiveIntensity: 0.2 });

const floorGeo = new THREE.PlaneGeometry(30, 30);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.8 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const baseGeo = new THREE.CylinderGeometry(1.5, 2, 0.5, 32);
const base = new THREE.Mesh(baseGeo, darkMetal.clone());
base.position.y = 0.25;
base.castShadow = true;
base.receiveShadow = true;
base.userData = { name: "MAIN BASE CHASSIS", desc: "Heavy-duty tungsten alloy base providing stabilization against high-torque movements." };
interactiveParts.push(base);
robotGroup.add(base);

const swivelGeo = new THREE.CylinderGeometry(1.2, 1.2, 1, 32);
const swivel = new THREE.Mesh(swivelGeo, accentMaterial.clone());
swivel.position.y = 1;
swivel.castShadow = true;
swivel.userData = { name: "AZIMUTH SERVO", desc: "High-precision rotary actuator allowing 360-degree continuous rotation of the main arm assembly." };
interactiveParts.push(swivel);
robotGroup.add(swivel);

const lowerArmGeo = new THREE.BoxGeometry(0.8, 3, 0.8);
const lowerArm = new THREE.Mesh(lowerArmGeo, lightMetal.clone());
lowerArm.position.y = 2.5;
lowerArm.castShadow = true;
lowerArm.userData = { name: "PRIMARY HYDRAULIC STRUT", desc: "Carbon-fiber reinforced primary lifter. Capable of lifting up to 2.5 metric tons." };
interactiveParts.push(lowerArm);
robotGroup.add(lowerArm);

const elbowGeo = new THREE.SphereGeometry(0.7, 32, 32);
const elbow = new THREE.Mesh(elbowGeo, accentMaterial.clone());
elbow.position.y = 4.2;
elbow.castShadow = true;
elbow.userData = { name: "ELBOW ARTICULATOR", desc: "Multi-axis spherical joint ensuring fluid kinetic transfer to the upper extremities." };
interactiveParts.push(elbow);
robotGroup.add(elbow);

const upperArmGeo = new THREE.CylinderGeometry(0.3, 0.4, 2.5, 16);
const upperArm = new THREE.Mesh(upperArmGeo, darkMetal.clone());
upperArm.position.set(0, 5.2, 0.8);
upperArm.rotation.x = Math.PI / 4;
upperArm.castShadow = true;
upperArm.userData = { name: "SECONDARY EXTENSION", desc: "Telescopic fine-motor arm used for precision payload positioning." };
interactiveParts.push(upperArm);
robotGroup.add(upperArm);

const clawBaseGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
const clawBase = new THREE.Mesh(clawBaseGeo, lightMetal.clone());
clawBase.position.set(0, 6, 1.6);
clawBase.castShadow = true;
clawBase.userData = { name: "MANIPULATOR HUB", desc: "Sensor-rich wrist unit housing optical and thermal cameras." };
interactiveParts.push(clawBase);
robotGroup.add(clawBase);

scene.add(robotGroup);

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredPart = null;

const partNameEl = document.getElementById('part-name');
const partDescEl = document.getElementById('part-desc');
const partDetailsContainer = document.getElementById('part-details');

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('click', () => {
    if (hoveredPart && hoveredPart.userData) {
        partNameEl.innerText = hoveredPart.userData.name;
        partDescEl.innerText = hoveredPart.userData.desc;
        partDetailsContainer.classList.remove('hidden');
        
        gsap.from(partDetailsContainer, { opacity: 0, y: 10, duration: 0.3 });
    }
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    swivel.rotation.y = Math.sin(time * 0.5) * 0.5;
    lowerArm.rotation.y = Math.sin(time * 0.5) * 0.5;
    elbow.rotation.y = Math.sin(time * 0.5) * 0.5;
    upperArm.rotation.y = Math.sin(time * 0.5) * 0.5;
    clawBase.rotation.y = Math.sin(time * 0.5) * 0.5;
    
    robotGroup.position.y = Math.sin(time * 2) * 0.02;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactiveParts);

    if (intersects.length > 0) {
        if (hoveredPart !== intersects[0].object) {
            if (hoveredPart) {
                gsap.to(hoveredPart.material.emissive, { r: 0, g: 0, b: 0, duration: 0.3 });
            }
            hoveredPart = intersects[0].object;
            document.body.style.cursor = 'pointer';
            
            gsap.to(hoveredPart.material.emissive, { r: 0, g: 0.95, b: 1, duration: 0.3 });
        }
    } else {
        if (hoveredPart) {
            if (hoveredPart === swivel || hoveredPart === elbow) {
                gsap.to(hoveredPart.material.emissive, { r: 0.36, g: 0.41, b: 0.82, duration: 0.3 });
            } else {
                gsap.to(hoveredPart.material.emissive, { r: 0, g: 0, b: 0, duration: 0.3 });
            }
            hoveredPart = null;
            document.body.style.cursor = 'auto';
        }
    }

    controls.update();
    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
