 // --- 1. CONFIGURATION FOR LOCAL IMAGES ---
        const totalFrames = 11; 
        const frameImages = [];
        
        // Ensure your folder is named 'screens' and files 'screen1.png' etc.
        for (let i = 1; i <= totalFrames; i++) {
            frameImages.push(`screens/screen${i}.png`);
        }

        const povImage = document.getElementById('povImage');

        // --- 2. Physics Based Wheel Interaction ---
        const orbitSection = document.getElementById('orbitSection');
        const wheel = document.getElementById('wheel');
        const bubbleWrappers = document.querySelectorAll('.tech-bubble-wrapper');

        let isDragging = false;
        let startAngle = 0;
        let currentRotation = 0;
        let previousRotation = 0;
        let center = { x: 0, y: 0 };
        let velocity = 0.5;
        let animationId;
        let lastTime = 0;

        function getAngle(x, y) {
            const dx = x - center.x;
            const dy = y - center.y;
            return Math.atan2(dy, dx) * (180 / Math.PI);
        }

        function updateCenter() {
            const rect = orbitSection.getBoundingClientRect();
            center = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };
        }
        window.addEventListener('resize', updateCenter);
        window.addEventListener('scroll', updateCenter);
        updateCenter();

        function animateWheel(time) {
            if (!isDragging) {
                if (Math.abs(velocity) > 0.1) {
                    velocity *= 0.96; 
                } else {
                    velocity = (velocity > 0 ? 0.05 : -0.05); 
                }
                currentRotation += velocity;
            }

            wheel.style.transform = `rotate(${currentRotation}deg)`;

            bubbleWrappers.forEach((wrapper, index) => {
                const initialAngle = index * 60; 
                const bubble = wrapper.querySelector('.tech-bubble');
                bubble.style.transform = `rotate(${-currentRotation - initialAngle}deg)`;
            });

            // Update POV
            updatePOV(currentRotation);

            animationId = requestAnimationFrame(animateWheel);
        }

        // Logic to select image based on angle
        function updatePOV(rotation) {
            let normalizedRot = rotation % 360;
            if (normalizedRot < 0) normalizedRot += 360;

            const frameIndex = Math.floor(normalizedRot / (360 / totalFrames));
            const safeIndex = Math.min(Math.max(frameIndex, 0), totalFrames - 1);
            
            const newSrc = frameImages[safeIndex];
            
            if (!povImage.src.endsWith(newSrc)) {
                povImage.src = newSrc;
            }
        }

        animateWheel();

        // Mouse/Touch Events
        orbitSection.addEventListener('mousedown', startDrag);
        orbitSection.addEventListener('touchstart', startDrag, {passive: false});

        window.addEventListener('mousemove', drag);
        window.addEventListener('touchmove', drag, {passive: false});

        window.addEventListener('mouseup', endDrag);
        window.addEventListener('touchend', endDrag);

        function startDrag(e) {
            isDragging = true;
            velocity = 0; 
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            updateCenter();
            startAngle = getAngle(clientX, clientY) - currentRotation;
            orbitSection.style.cursor = 'grabbing';
            
            previousRotation = currentRotation;
            lastTime = Date.now();
        }

        function drag(e) {
            if (!isDragging) return;
            e.preventDefault();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const angle = getAngle(clientX, clientY);
            currentRotation = angle - startAngle;
            
            const now = Date.now();
            const dt = now - lastTime;
            if (dt > 0) {
                velocity = (currentRotation - previousRotation); 
                previousRotation = currentRotation;
                lastTime = now;
            }
        }

        function endDrag() {
            isDragging = false;
            orbitSection.style.cursor = 'grab';
        }

        // --- 3. Core Bubble Interaction ---
        const coreBubble = document.getElementById('coreBubble');
        coreBubble.addEventListener('mousemove', (e) => {
            e.stopPropagation();
            const rect = coreBubble.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            coreBubble.style.setProperty('--x', `${x}px`);
            coreBubble.style.setProperty('--y', `${y}px`);
            coreBubble.style.setProperty('--opacity', '1');
        });
        coreBubble.addEventListener('mouseleave', () => {
            coreBubble.style.setProperty('--opacity', '0');
        });