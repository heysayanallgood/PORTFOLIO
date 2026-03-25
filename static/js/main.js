import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ---- GLOBAL VARIABLES ----
let scene, camera, renderer;
let alienModel, alienPivot;
let stars;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

// Skills Data
let skillSpheres = [];
let raycaster = new THREE.Raycaster();
let mouseVector = new THREE.Vector2();
const tooltip = document.getElementById('skill-tooltip');

// Initialize
init();
animate();
setupFormHandle();
setupChatbot();

function init() {
    const container = document.getElementById('canvas-container');

    // 1. SCENE & CAMERA
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050510, 0.002);

    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 2000);
    camera.position.z = 250;

    // 2. RENDERER
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    // Allow pointer events on the canvas for raycasting
    renderer.domElement.style.pointerEvents = 'auto';
    container.appendChild(renderer.domElement);

    // 3. LIGHTS
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x39ff14, 2);
    directionalLight.position.set(1, 1, 1).normalize();
    scene.add(directionalLight);
    
    const blueLight = new THREE.DirectionalLight(0x00f0ff, 1.5);
    blueLight.position.set(-1, -1, 1).normalize();
    scene.add(blueLight);

    // 4. STAR PARTICLES BACKGROUND
    createStars();

    // 5. THE ALIEN MODEL (or Fallback)
    alienPivot = new THREE.Group();
    scene.add(alienPivot);
    
    const loader = new GLTFLoader();
    // Try to load user model, if not, use fallback
    loader.load(
        '../models/alien.glb',
        function (gltf) {
            alienModel = gltf.scene;
            
            // Center the model and adjust scale
            const box = new THREE.Box3().setFromObject(alienModel);
            const center = box.getCenter(new THREE.Vector3());
            alienModel.position.x += (alienModel.position.x - center.x);
            alienModel.position.y += (alienModel.position.y - center.y);
            alienModel.position.z += (alienModel.position.z - center.z);
            
            // Typical scale adjustment (might need tweaking based on actual model)
            alienModel.scale.set(40, 40, 40);
            
            // Add slight glowing material to model if applicable
            alienModel.traverse((node) => {
                if(node.isMesh) {
                    node.material.emissive = new THREE.Color(0x002200);
                    node.material.emissiveIntensity = 0.2;
                }
            });
            
            alienPivot.add(alienModel);
        },
        undefined,
        function (error) {
            console.log('Alien model not found, generating stylized fallback shape.');
            createFallbackAlien();
        }
    );

    // 6. SKILL SPHERES
    createSkillSpheres();

    // 7. EVENT LISTENERS
    document.addEventListener('mousemove', onDocumentMouseMove);
    window.addEventListener('resize', onWindowResize);
    
    // GSAP Scroll Animations
    setupScrollAnimations();
}

function createStars() {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];

    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        vertices.push(x, y, z);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

    const material = new THREE.PointsMaterial({
        color: 0x8888aa,
        size: 2,
        transparent: true,
        opacity: 0.8
    });

    stars = new THREE.Points(geometry, material);
    scene.add(stars);
}

function createFallbackAlien() {
    // A stylized glowing UFO or crystal as a fallback
    const geometry = new THREE.IcosahedronGeometry(20, 1);
    const material = new THREE.MeshPhongMaterial({
        color: 0x0a1510,
        emissive: 0x005511,
        emissiveIntensity: 0.5,
        shininess: 100,
        wireframe: true
    });
    
    alienModel = new THREE.Mesh(geometry, material);
    
    // Inner core
    const coreGeom = new THREE.IcosahedronGeometry(10, 0);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    const core = new THREE.Mesh(coreGeom, coreMat);
    alienModel.add(core);

    alienPivot.add(alienModel);
}

function createSkillSpheres() {
    // Read skills from HTML
    const skillTags = document.querySelectorAll('.skill-tag');
    
    const sphereGroup = new THREE.Group();
    // Position the skills group down the Y axis so it appears in the Skills section
    sphereGroup.position.set(0, -350, 0); 
    scene.add(sphereGroup);

    const radius = 60;
    
    skillTags.forEach((tag, index) => {
        const name = tag.innerText;
        const level = tag.getAttribute('data-level');
        
        // Distribute in a circle
        const angle = (index / skillTags.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        const geometry = new THREE.SphereGeometry(6, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: 0x111122,
            emissive: 0x00f0ff,
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.8
        });
        
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(x, (Math.random() - 0.5) * 20, z);
        
        // Add metadata for raycasting
        sphere.userData = { skill: name, level: level, originalEmissive: 0x00f0ff, originalY: sphere.position.y };
        
        sphereGroup.add(sphere);
        skillSpheres.push({ mesh: sphere, angle: angle });
    });
    
    // Animate the sphere group slowly
    gsap.to(sphereGroup.rotation, {
        y: Math.PI * 2,
        duration: 20,
        repeat: -1,
        ease: "none"
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onDocumentMouseMove(event) {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
    
    // For Raycasting (Skills)
    mouseVector.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouseVector.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
    requestAnimationFrame(animate);

    targetX = mouseX * 0.05;
    targetY = mouseY * 0.05;

    // Smooth camera target
    if (alienPivot) {
        alienPivot.rotation.y += 0.005;
        // Float effect
        alienPivot.position.y = Math.sin(Date.now() * 0.001) * 10;
        
        // Tilt based on mouse
        alienPivot.rotation.x += 0.02 * ((targetY * 0.01) - alienPivot.rotation.x);
        alienPivot.rotation.z += 0.02 * ((targetX * 0.01) - alienPivot.rotation.z);
    }
    
    if (stars) {
        stars.rotation.x += 0.0002;
        stars.rotation.y += 0.0002;
    }

    // Handle Raycasting for Skills Tooltip
    checkIntersections();

    renderer.render(scene, camera);
}

function checkIntersections() {
    if (skillSpheres.length === 0) return;
    
    raycaster.setFromCamera(mouseVector, camera);
    const intersects = raycaster.intersectObjects(skillSpheres.map(s => s.mesh));
    
    // Reset all
    skillSpheres.forEach(s => {
        s.mesh.material.emissive.setHex(s.mesh.userData.originalEmissive);
        s.mesh.material.emissiveIntensity = 0.4;
        s.mesh.scale.set(1, 1, 1);
    });
    
    if (intersects.length > 0) {
        const obj = intersects[0].object;
        obj.material.emissive.setHex(0x39ff14); // Turn green
        obj.material.emissiveIntensity = 1.0;
        obj.scale.set(1.5, 1.5, 1.5);
        
        // Show tooltip
        tooltip.style.opacity = '1';
        tooltip.style.left = (mouseX + windowHalfX + 15) + 'px';
        tooltip.style.top = (mouseY + windowHalfY + 15) + 'px';
        tooltip.innerHTML = `${obj.userData.skill} <span style="font-size:0.8rem; color:var(--text-main); margin-left:10px;">Lvl ${obj.userData.level}</span>`;
        // Make body pointer cursor
        document.body.style.cursor = 'pointer';
    } else {
        tooltip.style.opacity = '0';
        document.body.style.cursor = 'default';
    }
}

function setupScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Camera movement based on scroll
    gsap.to(camera.position, {
        scrollTrigger: {
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            scrub: 1
        },
        y: -500, // Move camera down the scene
        z: 150   // Slightly zoom in
    });
    
    // Background stars fade out slightly on scroll
    gsap.to(stars.material, {
        scrollTrigger: {
            trigger: "#about",
            start: "top center",
            end: "bottom center",
            scrub: 1
        },
        opacity: 0.3
    });
}

function setupFormHandle() {
    const form = document.getElementById('contact-form');
    const msgDiv = document.getElementById('form-message');
    const submitBtn = document.getElementById('submit-btn');

    if(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // UI state
            submitBtn.innerHTML = '<span>Transmitting...</span> <i class="fa-solid fa-satellite-dish fa-spin"></i>';
            submitBtn.disabled = true;
            
            const payload = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            // Assuming Flask runs on the same host, use relative URL or absolute if separate
            fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(res => res.json())
            .then(data => {
                if(data.success) {
                    msgDiv.className = 'form-message success';
                    msgDiv.innerText = data.message || 'Transmission successful.';
                    form.reset();
                } else {
                    msgDiv.className = 'form-message error';
                    msgDiv.innerText = data.error || 'Signal lost. Try again.';
                }
            })
            .catch(err => {
                msgDiv.className = 'form-message error';
                msgDiv.innerText = 'Server unreached. Check connection.';
                console.error(err);
            })
            .finally(() => {
                submitBtn.innerHTML = '<span>Transmit Message</span> <i class="fa-solid fa-paper-plane"></i>';
                submitBtn.disabled = false;
                
                // Hide message after 5 seconds
                setTimeout(() => {
                    msgDiv.style.opacity = '0';
                }, 5000);
            });
        });
    }
}

function setupChatbot() {
    const chatToggleBtn = document.getElementById('chat-toggle-btn');
    const closeChatBtn = document.getElementById('close-chat-btn');
    const chatWindow = document.getElementById('chat-window');
    const sendChatBtn = document.getElementById('send-chat-btn');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    if(!chatToggleBtn || !chatWindow) return;

    // Toggle Chat Window
    chatToggleBtn.addEventListener('click', () => {
        chatWindow.classList.remove('hidden');
        chatToggleBtn.style.transform = 'scale(0)';
        chatInput.focus();
    });

    closeChatBtn.addEventListener('click', () => {
        chatWindow.classList.add('hidden');
        chatToggleBtn.style.transform = 'scale(1)';
    });

    // Send Message on click or Enter key
    sendChatBtn.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') handleSendMessage();
    });

    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.innerHTML = `<div class="message-content">${text}</div>`;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTypingIndicator() {
        const indicatorDiv = document.createElement('div');
        indicatorDiv.className = 'message bot typing';
        indicatorDiv.id = 'typing-indicator-msg';
        indicatorDiv.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatMessages.appendChild(indicatorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator-msg');
        if(indicator) indicator.remove();
    }

    function handleSendMessage() {
        const text = chatInput.value.trim();
        if(!text) return;

        // Append user message
        appendMessage('user', text);
        chatInput.value = '';

        // Show typing indicator
        showTypingIndicator();

        // Send to Backend API
        fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        })
        .then(res => res.json())
        .then(data => {
            removeTypingIndicator();
            if(data.success) {
                appendMessage('bot', data.response);
            } else {
                appendMessage('bot', 'Error: Communications array offline.');
            }
        })
        .catch(err => {
            console.error('Chat error:', err);
            removeTypingIndicator();
            appendMessage('bot', 'Critical error linking to sub-space communicator.');
        });
    }
}
