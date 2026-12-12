import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * CrowdSpace3D.jsx
 * Continuous Cinematic 3D Wireframe Public-Space Environment.
 * Refined to match the reference site:
 * - Spacious architectural perspective with the 3D pavilion framed on the LEFT/CENTER
 * - Slender, elegant, low-poly humanoid figures that descend gracefully from the sky
 * - Camera remains at an elevated architectural vantage point, never colliding with figures
 * - Fine wireframe grid and delicate columns matching the reference wireframe lines
 * - Dynamic elements (trajectories, optical flow vectors, monitoring zones, density rings)
 *   synchronized across the editorial progression
 */
export default function CrowdSpace3D({ scrollProgress = 0, isLowEnergy = false }) {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const frameIdRef = useRef(null);

    // Three.js object group refs
    const peopleGroupRef = useRef(null);
    const trajectoriesGroupRef = useRef(null);
    const densityRingGroupRef = useRef(null);
    const flowVectorsGroupRef = useRef(null);
    const zonesGroupRef = useRef(null);
    const uncertaintyGroupRef = useRef(null);
    const cctvConeRef = useRef(null);
    const crowdFiguresRef = useRef([]);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        const width = mount.clientWidth || window.innerWidth;
        const height = mount.clientHeight || window.innerHeight;

        // 1. Scene & Warm Off-White Editorial Fog (Dense at top to veil ground until cloud descent)
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        scene.background = new THREE.Color(0xF9F8F3);
        scene.fog = new THREE.FogExp2(0xF9F8F3, 0.085);

        // 2. Camera — Elevated Architectural Perspective
        // Sits high in the atmosphere looking down toward the pavilion zone
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
        camera.position.set(-1.5, 48, 50);
        camera.lookAt(-3.5, 0, 0);
        cameraRef.current = camera;

        // 3. Renderer with ACES Filmic tone mapping
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, isLowEnergy ? 1 : 1.75));
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.05;
            renderer.shadowMap.enabled = !isLowEnergy;
            mount.appendChild(renderer.domElement);
            rendererRef.current = renderer;
        } catch (err) {
            console.warn('WebGL initialization failed, falling back:', err);
            return;
        }

        // 4. Lighting Setup
        const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.95);
        scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xFDFBF7, 1.25);
        dirLight.position.set(15, 45, 15);
        dirLight.castShadow = !isLowEnergy;
        if (!isLowEnergy) {
            dirLight.shadow.mapSize.width = 1024;
            dirLight.shadow.mapSize.height = 1024;
            dirLight.shadow.camera.near = 0.5;
            dirLight.shadow.camera.far = 100;
            dirLight.shadow.camera.left = -25;
            dirLight.shadow.camera.right = 25;
            dirLight.shadow.camera.top = 25;
            dirLight.shadow.camera.bottom = -25;
        }
        scene.add(dirLight);

        const fillLight = new THREE.DirectionalLight(0xE8E3DA, 0.5);
        fillLight.position.set(-20, 25, -20);
        scene.add(fillLight);

        // 5. Floor & Technical Architectural Wireframe Grid (offset leftwards)
        const gridHelper = new THREE.GridHelper(100, 80, 0xC4BFB6, 0xE2DDD5);
        gridHelper.position.set(-4, 0, 0);
        scene.add(gridHelper);

        const floorGeo = new THREE.PlaneGeometry(140, 140);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0xF9F8F3,
            roughness: 0.9,
            metalness: 0.05
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(-4, -0.01, 0);
        floor.receiveShadow = !isLowEnergy;
        // 5b. Atmospheric Floating Motes / Dust Particles (Reference Frames 13-16)
        const moteCount = isLowEnergy ? 80 : 220;
        const moteGeo = new THREE.BufferGeometry();
        const motePositions = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount * 3; i += 3) {
            motePositions[i] = (Math.random() - 0.5) * 60 - 4;
            motePositions[i + 1] = Math.random() * 45 + 0.5;
            motePositions[i + 2] = (Math.random() - 0.5) * 60;
        }
        moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
        const moteMat = new THREE.PointsMaterial({
            color: 0x8E8A83,
            size: 0.16,
            transparent: true,
            opacity: 0.5
        });
        const motes = new THREE.Points(moteGeo, moteMat);
        scene.add(motes);

        // 6. Architectural Pavilion & Station Wireframe Columns
        // Shifted leftwards so the right side of the screen remains open for cards
        const structureGroup = new THREE.Group();
        structureGroup.position.set(-5, 0, 0);

        const colGeo = new THREE.CylinderGeometry(0.08, 0.08, 8, 8);
        const colWireMat = new THREE.MeshBasicMaterial({ color: 0xB8B2A8, wireframe: true });

        const colPositions = [
            [-14, -14], [-7, -14], [0, -14], [7, -14],
            [-14, 14], [-7, 14], [0, 14], [7, 14]
        ];
        colPositions.forEach(([x, z]) => {
            const col = new THREE.Mesh(colGeo, colWireMat);
            col.position.set(x, 4, z);
            structureGroup.add(col);
        });

        // Overhead wireframe canopy arches
        for (let i = -14; i <= 7; i += 7) {
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(i, 8, -14),
                new THREE.Vector3(i, 11, 0),
                new THREE.Vector3(i, 8, 14)
            );
            const points = curve.getPoints(24);
            const archGeo = new THREE.BufferGeometry().setFromPoints(points);
            const archMat = new THREE.LineBasicMaterial({ color: 0xD0CAC0, transparent: true, opacity: 0.65 });
            const archLine = new THREE.Line(archGeo, archMat);
            structureGroup.add(archLine);
        }
        scene.add(structureGroup);

        // 7. CCTV Surveillance Frustum & Scanning Cone
        const cctvGroup = new THREE.Group();
        cctvGroup.position.set(-5, 0, 0);

        const cctvConeGeo = new THREE.ConeGeometry(7, 15, 4, 1, true);
        const cctvMat = new THREE.MeshBasicMaterial({
            color: 0x0284C7,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        });
        const cctvCone = new THREE.Mesh(cctvConeGeo, cctvMat);
        cctvCone.position.set(0, 7.5, 0);
        cctvCone.rotation.x = Math.PI;
        cctvGroup.add(cctvCone);
        cctvConeRef.current = cctvCone;

        const mountBoxGeo = new THREE.BoxGeometry(0.5, 0.35, 0.7);
        const mountBoxMat = new THREE.MeshBasicMaterial({ color: 0x2A2825 });
        const mountBox = new THREE.Mesh(mountBoxGeo, mountBoxMat);
        mountBox.position.set(0, 15, 0);
        cctvGroup.add(mountBox);
        scene.add(cctvGroup);

        // 8. Configured Monitoring Zones (Revealed in Section 4: Context-Aware Baseline)
        const zonesGroup = new THREE.Group();
        zonesGroup.position.set(-5, 0, 0);

        const createZoneBoundary = (minX, maxX, minZ, maxZ, color) => {
            const zone = new THREE.Group();
            const pts = [
                new THREE.Vector3(minX, 0.04, minZ),
                new THREE.Vector3(maxX, 0.04, minZ),
                new THREE.Vector3(maxX, 0.04, maxZ),
                new THREE.Vector3(minX, 0.04, maxZ),
                new THREE.Vector3(minX, 0.04, minZ)
            ];
            const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
            const lineMat = new THREE.LineDashedMaterial({
                color: color,
                dashSize: 0.8,
                gapSize: 0.4,
                linewidth: 2,
                transparent: true,
                opacity: 0.85
            });
            const line = new THREE.Line(lineGeo, lineMat);
            line.computeLineDistances();
            zone.add(line);

            const planeGeo = new THREE.PlaneGeometry(maxX - minX, maxZ - minZ);
            const planeMat = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.06,
                side: THREE.DoubleSide
            });
            const plane = new THREE.Mesh(planeGeo, planeMat);
            plane.rotation.x = -Math.PI / 2;
            plane.position.set((minX + maxX) / 2, 0.02, (minZ + maxZ) / 2);
            zone.add(plane);

            return zone;
        };

        const zoneA = createZoneBoundary(-14, -2, -10, 10, 0x0284C7);
        zonesGroup.add(zoneA);

        const zoneB = createZoneBoundary(0, 8, -5, 7, 0xEA2A10);
        zonesGroup.add(zoneB);

        zonesGroup.visible = false;
        zonesGroupRef.current = zonesGroup;
        scene.add(zonesGroup);

        // 9. Density Heat Rings on Ground (Revealed in Section 5)
        const densityGroup = new THREE.Group();
        densityGroup.position.set(-5, 0, 0);

        const ringColors = [0x10B981, 0xF59E0B, 0xEA2A10];
        const ringRadii = [6.0, 3.8, 2.0];
        ringRadii.forEach((r, idx) => {
            const ringGeo = new THREE.RingGeometry(r - 0.2, r, 48);
            const ringMat = new THREE.MeshBasicMaterial({
                color: ringColors[idx],
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.22 + idx * 0.16
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(1.5, 0.03 + idx * 0.01, 1.5);
            densityGroup.add(ring);
        });
        densityRingGroupRef.current = densityGroup;
        densityGroup.scale.set(0.001, 0.001, 0.001);
        scene.add(densityGroup);

        // 10. Farneback Optical Flow Vector Field Arrows (Revealed in Section 3)
        const flowGroup = new THREE.Group();
        flowGroup.position.set(-5, 0, 0);

        const arrowHeadGeo = new THREE.ConeGeometry(0.12, 0.35, 6);
        const arrowBodyGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6);

        for (let x = -8; x <= 6; x += 2.5) {
            for (let z = -8; z <= 8; z += 2.5) {
                const isConflictZone = (x > -1 && x < 4 && z > -1 && z < 4);
                const arrowColor = isConflictZone ? 0xEA2A10 : 0x0284C7;

                const headMat = new THREE.MeshBasicMaterial({ color: arrowColor, transparent: true, opacity: 0.65 });
                const bodyMat = new THREE.MeshBasicMaterial({ color: arrowColor, transparent: true, opacity: 0.55 });

                const arrowUnit = new THREE.Group();
                const body = new THREE.Mesh(arrowBodyGeo, bodyMat);
                body.position.y = 0.35;
                const head = new THREE.Mesh(arrowHeadGeo, headMat);
                head.position.y = 0.8;
                arrowUnit.add(body);
                arrowUnit.add(head);

                arrowUnit.rotation.x = Math.PI / 2;
                arrowUnit.rotation.z = isConflictZone ? Math.PI * 0.75 : Math.PI * 0.15;
                arrowUnit.position.set(x, 0.25, z);
                flowGroup.add(arrowUnit);
            }
        }
        flowGroup.visible = false;
        flowVectorsGroupRef.current = flowGroup;
        scene.add(flowGroup);

        // 11. Uncertainty & Reliability Scan Mesh (Revealed in Section 6)
        const uncertaintyGroup = new THREE.Group();
        uncertaintyGroup.position.set(-5, 0, 0);

        const scanRingGeo = new THREE.RingGeometry(7.5, 8.0, 64);
        const scanRingMat = new THREE.MeshBasicMaterial({
            color: 0x0284C7,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
        scanRing.rotation.x = -Math.PI / 2;
        scanRing.position.set(0, 0.05, 0);
        uncertaintyGroup.add(scanRing);

        uncertaintyGroup.visible = false;
        uncertaintyGroupRef.current = uncertaintyGroup;
        scene.add(uncertaintyGroup);

        // 12. Slender Architectural Pedestrian Figures — Sky-to-Ground Descent
        // Proportions are kept slender and refined so they appear as realistic pedestrian silhouettes
        const peopleGroup = new THREE.Group();
        peopleGroup.position.set(-5, 0, 0);

        const bodyGeo = new THREE.CapsuleGeometry(0.11, 1.05, 4, 8);
        const headGeo = new THREE.SphereGeometry(0.13, 8, 8);
        const shadowRingGeo = new THREE.RingGeometry(0.08, 0.35, 16);

        const personMat = new THREE.MeshStandardMaterial({
            color: 0x36332E,
            roughness: 0.7,
            metalness: 0.1
        });

        const figures = [];
        const figureCount = 55;

        for (let i = 0; i < figureCount; i++) {
            const person = new THREE.Group();

            const bodyMesh = new THREE.Mesh(bodyGeo, personMat);
            bodyMesh.position.y = 0.55;
            bodyMesh.castShadow = !isLowEnergy;
            person.add(bodyMesh);

            const headMesh = new THREE.Mesh(headGeo, personMat);
            headMesh.position.y = 1.25;
            headMesh.castShadow = !isLowEnergy;
            person.add(headMesh);

            // Ground landing contact shadow disc
            const shadowMat = new THREE.MeshBasicMaterial({
                color: 0x5C5750,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.0
            });
            const shadowDisc = new THREE.Mesh(shadowRingGeo, shadowMat);
            shadowDisc.rotation.x = -Math.PI / 2;
            shadowDisc.position.y = 0.02;
            scene.add(shadowDisc);

            // Coordinates on floor (focused on the left pavilion side)
            const startAngle = (i / figureCount) * Math.PI * 2;
            const radius = 3.5 + (i % 4) * 2.8 + Math.random() * 1.5;
            const px = Math.cos(startAngle) * radius - 2;
            const pz = Math.sin(startAngle) * radius;

            // Sky starting height (floating gracefully above canopy)
            const skyY = 16 + (i % 6) * 2.0 + Math.random() * 2.5;
            const groundY = 0;

            // Staggered descent schedule across the progression:
            let descentStart, descentEnd;
            if (i < 10) {
                descentStart = 0.04 + (i / 10) * 0.10;
                descentEnd = descentStart + 0.06;
            } else if (i < 24) {
                descentStart = 0.14 + ((i - 10) / 14) * 0.12;
                descentEnd = descentStart + 0.06;
            } else if (i < 38) {
                descentStart = 0.28 + ((i - 24) / 14) * 0.12;
                descentEnd = descentStart + 0.06;
            } else {
                descentStart = 0.42 + ((i - 38) / 17) * 0.14;
                descentEnd = descentStart + 0.06;
            }

            // Initially set position in the sky
            person.position.set(px, skyY, pz);
            person.lookAt(px + (Math.random() - 0.5) * 2, skyY, pz + (Math.random() - 0.5) * 2);

            person.userData = {
                originX: px,
                originZ: pz,
                skyY: skyY,
                groundY: groundY,
                currentY: skyY,
                targetX: 1.5 + (Math.random() - 0.5) * 3,
                targetZ: 1.5 + (Math.random() - 0.5) * 3,
                descentStart: descentStart,
                descentEnd: descentEnd,
                shadowDisc: shadowDisc,
                driftPhase: Math.random() * Math.PI * 2
            };

            peopleGroup.add(person);
            figures.push(person);
        }

        peopleGroupRef.current = peopleGroup;
        crowdFiguresRef.current = figures;
        scene.add(peopleGroup);

        // 13. Pedestrian Motion Trajectory Ribbons
        const trajGroup = new THREE.Group();
        trajGroup.position.set(-5, 0, 0);

        figures.slice(0, 18).forEach((fig) => {
            const curve = new THREE.QuadraticBezierCurve3(
                new THREE.Vector3(fig.userData.originX, 0.06, fig.userData.originZ),
                new THREE.Vector3((fig.userData.originX + fig.userData.targetX) / 2 + (Math.random() - 0.5) * 2, 0.06, (fig.userData.originZ + fig.userData.targetZ) / 2),
                new THREE.Vector3(fig.userData.targetX, 0.06, fig.userData.targetZ)
            );
            const pts = curve.getPoints(24);
            const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
            const lineMat = new THREE.LineBasicMaterial({
                color: 0x0284C7,
                transparent: true,
                opacity: 0.0
            });
            const line = new THREE.Line(lineGeo, lineMat);
            trajGroup.add(line);
        });
        trajectoriesGroupRef.current = trajGroup;
        scene.add(trajGroup);

        // 14. Animation Loop
        let clock = new THREE.Clock();

        const animate = () => {
            frameIdRef.current = requestAnimationFrame(animate);
            const time = clock.getElapsedTime();

            if (cctvConeRef.current) {
                cctvConeRef.current.rotation.y = Math.sin(time * 0.7) * 0.3;
            }

            // Idle floating drift for figures while suspended in sky
            figures.forEach((f) => {
                if (f.position.y > 0.3) {
                    f.position.y = f.userData.currentY + Math.sin(time * 1.5 + f.userData.driftPhase) * 0.1;
                }
            });

            renderer.render(scene, camera);
        };

        animate();

        // Resize Listener
        const handleResize = () => {
            if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
            const w = mountRef.current.clientWidth || window.innerWidth;
            const h = mountRef.current.clientHeight || window.innerHeight;
            cameraRef.current.aspect = w / h;
            cameraRef.current.updateProjectionMatrix();
            rendererRef.current.setSize(w, h);
        };

        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
            figures.forEach((f) => {
                if (f.userData.shadowDisc && scene) {
                    scene.remove(f.userData.shadowDisc);
                }
            });
            if (rendererRef.current && rendererRef.current.domElement && mount.contains(rendererRef.current.domElement)) {
                mount.removeChild(rendererRef.current.domElement);
                rendererRef.current.dispose();
            }
        };
    }, [isLowEnergy]);

    // Continuous Scroll Synchronization: Camera Spline & Staggered Sky-to-Ground Descent
    useEffect(() => {
        if (!cameraRef.current) return;
        const p = Math.max(0, Math.min(1, scrollProgress));
        const camera = cameraRef.current;

        // Elevated Architectural Perspective Waypoints
        // Always maintains an elevated view (camY 18..24) framing the public space on the LEFT,
        // leaving the RIGHT side clear for editorial typography and cards.
        let camX, camY, camZ, targetX, targetY, targetZ;

        // Dynamic fog & figure visibility during cloud descent vs grounded exploration
        if (sceneRef.current && sceneRef.current.fog) {
            const t = Math.min(1, p / 0.14);
            const easedFog = t * t * (3 - 2 * t);
            sceneRef.current.fog.density = p < 0.14 ? THREE.MathUtils.lerp(0.085, 0.018, easedFog) : 0.018;
        }
        if (peopleGroupRef.current) {
            peopleGroupRef.current.visible = p > 0.015;
        }

        if (p < 0.14) {
            const t = p / 0.14;
            const eased = t * t * (3 - 2 * t);
            camX = THREE.MathUtils.lerp(-1.5, -3, eased);
            camY = THREE.MathUtils.lerp(48, 20, eased);
            camZ = THREE.MathUtils.lerp(50, 30, eased);
            targetX = THREE.MathUtils.lerp(-3.5, -5, eased);
            targetY = 0;
            targetZ = 0;
        } else if (p < 0.30) {
            const t = (p - 0.14) / 0.16;
            camX = THREE.MathUtils.lerp(-3, -1, t);
            camY = THREE.MathUtils.lerp(20, 18, t);
            camZ = THREE.MathUtils.lerp(30, 27, t);
            targetX = THREE.MathUtils.lerp(-5, -4, t);
            targetY = 0;
            targetZ = 0;
        } else if (p < 0.45) {
            const t = (p - 0.30) / 0.15;
            camX = THREE.MathUtils.lerp(-1, -4, t);
            camY = THREE.MathUtils.lerp(18, 19, t);
            camZ = THREE.MathUtils.lerp(27, 28, t);
            targetX = THREE.MathUtils.lerp(-4, -5, t);
            targetY = 0;
            targetZ = 0;
        } else if (p < 0.65) {
            const t = (p - 0.45) / 0.20;
            camX = THREE.MathUtils.lerp(-4, -2, t);
            camY = THREE.MathUtils.lerp(19, 21, t);
            camZ = THREE.MathUtils.lerp(28, 30, t);
            targetX = THREE.MathUtils.lerp(-5, -4, t);
            targetY = 0;
            targetZ = 0;
        } else if (p < 0.85) {
            const t = (p - 0.65) / 0.20;
            camX = THREE.MathUtils.lerp(-2, -5, t);
            camY = THREE.MathUtils.lerp(21, 18, t);
            camZ = THREE.MathUtils.lerp(30, 26, t);
            targetX = THREE.MathUtils.lerp(-4, -5, t);
            targetY = 0;
            targetZ = 0;
        } else {
            const t = (p - 0.85) / 0.15;
            camX = THREE.MathUtils.lerp(-5, -3, t);
            camY = THREE.MathUtils.lerp(18, 22, t);
            camZ = THREE.MathUtils.lerp(26, 32, t);
            targetX = -4;
            targetY = 0;
            targetZ = 0;
        }

        camera.position.set(camX, camY, camZ);
        camera.lookAt(targetX, targetY, targetZ);

        // 1. Staggered Sky-to-Ground Crowd Descent
        if (crowdFiguresRef.current.length > 0) {
            crowdFiguresRef.current.forEach((fig) => {
                const { skyY, groundY, descentStart, descentEnd, shadowDisc, originX, originZ, targetX, targetZ } = fig.userData;

                if (p < descentStart) {
                    fig.userData.currentY = skyY;
                    fig.position.y = skyY;
                    fig.position.x = originX;
                    fig.position.z = originZ;
                    if (shadowDisc) {
                        shadowDisc.position.set(originX - 5, 0.02, originZ);
                        shadowDisc.material.opacity = 0.0;
                    }
                } else if (p >= descentStart && p <= descentEnd) {
                    const progress = (p - descentStart) / (descentEnd - descentStart);
                    const eased = progress * progress * (3 - 2 * progress);
                    const y = THREE.MathUtils.lerp(skyY, groundY, eased);

                    fig.userData.currentY = y;
                    fig.position.y = y;
                    fig.position.x = originX;
                    fig.position.z = originZ;

                    if (shadowDisc) {
                        shadowDisc.position.set(originX - 5, 0.02, originZ);
                        shadowDisc.material.opacity = THREE.MathUtils.lerp(0.04, 0.35, eased);
                        const discScale = THREE.MathUtils.lerp(1.6, 1.0, eased);
                        shadowDisc.scale.set(discScale, discScale, discScale);
                    }
                } else {
                    fig.userData.currentY = groundY;
                    fig.position.y = groundY;

                    if (shadowDisc) {
                        shadowDisc.material.opacity = 0.35;
                        shadowDisc.scale.set(1, 1, 1);
                    }

                    // Once landed, subtle convergence as risk builds
                    if (p > 0.50) {
                        const convergeFactor = Math.min(1, (p - 0.50) * 1.8);
                        const curX = THREE.MathUtils.lerp(originX, targetX, convergeFactor);
                        const curZ = THREE.MathUtils.lerp(originZ, targetZ, convergeFactor);
                        fig.position.x = curX;
                        fig.position.z = curZ;
                        if (shadowDisc) {
                            shadowDisc.position.set(curX - 5, 0.02, curZ);
                        }
                    }
                }
            });
        }

        // 2. Trajectories Opacity (Revealed in Section 3)
        if (trajectoriesGroupRef.current) {
            const trajOpacity = p > 0.25 ? Math.min(0.5, (p - 0.25) * 2.5) : 0;
            trajectoriesGroupRef.current.children.forEach((line) => {
                line.material.opacity = trajOpacity;
            });
        }

        // 3. Optical Flow Vectors (Revealed in Section 3)
        if (flowVectorsGroupRef.current) {
            flowVectorsGroupRef.current.visible = p > 0.30;
        }

        // 4. Monitoring Zones Boundaries (Revealed in Section 4)
        if (zonesGroupRef.current) {
            zonesGroupRef.current.visible = p > 0.40 && p < 0.85;
        }

        // 5. Density Contours (Revealed in Section 5)
        if (densityRingGroupRef.current) {
            const ringScale = p > 0.50 ? Math.min(1, (p - 0.50) * 3) : 0.001;
            densityRingGroupRef.current.scale.set(ringScale, ringScale, ringScale);
        }

        // 6. Uncertainty & Reliability Mesh (Revealed in Section 6)
        if (uncertaintyGroupRef.current) {
            uncertaintyGroupRef.current.visible = p > 0.68;
        }
    }, [scrollProgress]);

    return (
        <div
            ref={mountRef}
            id="scene3d"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 0,
                pointerEvents: 'none',
                overflow: 'hidden'
            }}
        />
    );
}
