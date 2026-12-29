// ❄ Зимние эффекты (снег, сугроб, персонажи South Park) — подгружается только в декабре–феврале

(() => {
        const month = new Date().getMonth();          // 0 = январь, 11 = декабрь
        if (![11, 0, 1].includes(month)) return;      // не зима — ничего не делаем
        document.body.classList.add('winter');

        // Сугроб (лежит позади блоков, текст не закрывает)
        document.body.insertAdjacentHTML('beforeend', `
            <svg id="snow-drift" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
                <path fill="#dbe7f6" d="M0 30 C140 4 300 14 430 28 S700 44 860 22 S1180 6 1300 24 S1410 22 1440 16 V60 H0Z"/>
                <path fill="#ffffff" d="M0 44 C120 24 260 30 400 42 S650 52 800 38 S1060 24 1200 40 S1370 44 1440 32 V60 H0Z"/>
            </svg>`);

        const canvas = document.createElement('canvas');
        canvas.id = 'snow-canvas';
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        // Заготовка снежинки (рисуется один раз — не тормозит)
        const flake = document.createElement('canvas');
        flake.width = flake.height = 64;
        const f = flake.getContext('2d');
        const g = f.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0,   'rgba(255,255,255,1)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.75,'rgba(215,232,255,0.45)');
        g.addColorStop(1,   'rgba(215,232,255,0)');
        f.fillStyle = g;
        f.fillRect(0, 0, 64, 64);

        // 3 слоя: дальний, средний, ближний
        const LAYERS = [
            { share: 0.62, size: [3, 5],   speed: [20, 40],  alpha: 0.75, wind: 0.4 },
            { share: 0.31, size: [6, 10],  speed: [45, 75],  alpha: 0.95, wind: 0.7 },
            { share: 0.07, size: [13, 22], speed: [85, 130], alpha: 0.75, wind: 1.0 }
        ];
        const rand = (a, b) => a + Math.random() * (b - a);
        let w, h, flakes = [];

        function resize() {
            const dpr = window.devicePixelRatio || 1;
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const total = Math.min(450, Math.round(w * h / 5000));   // густота: меньше число 5000 = больше снега
            flakes = LAYERS.flatMap(l => Array.from({ length: Math.round(total * l.share) }, () => ({
                x: rand(0, w), y: rand(0, h),
                size: rand(...l.size), speed: rand(...l.speed),
                alpha: l.alpha, wind: l.wind,
                phase: rand(0, 6.28), sway: rand(0.6, 1.6)
            })));
        }

        // Ветер от движения мыши
        let lastX = null, gust = 0, wind = 0;
        window.addEventListener('mousemove', e => {
            if (lastX !== null) gust = Math.max(-280, Math.min(280, gust + (e.clientX - lastX) * 1.2));
            lastX = e.clientX;
        });
        window.addEventListener('resize', resize);

        let prev = performance.now();
        function tick(now) {
            const dt = Math.max(0, Math.min((now - prev) / 1000, 0.05));
            const t = now / 1000;
            prev = now;

            gust *= Math.exp(-dt * 0.9);                                    // порыв постепенно стихает
            wind += (gust + Math.sin(t * 0.25) * 18 - wind) * dt * 2.5;     // плюс лёгкий фоновый ветерок

            ctx.clearRect(0, 0, w, h);
            for (const s of flakes) {
                s.y += s.speed * dt;
                s.x += (wind * s.wind + Math.sin(t * s.sway + s.phase) * 14) * dt;
                if (s.y > h + s.size) { s.y = -s.size; s.x = rand(0, w); }
                if (s.x > w + s.size) s.x = -s.size;
                else if (s.x < -s.size) s.x = w + s.size;
                ctx.globalAlpha = s.alpha;
                ctx.drawImage(flake, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
            }
            requestAnimationFrame(tick);
        }

        resize();
        requestAnimationFrame(tick);
    })();

// ⛄ Мультяшные коллеги в стиле South Park
(() => {
        const month = new Date().getMonth();
        if (![11, 0, 1].includes(month)) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        /* =====================================================================
           ПЕРСОНАЖИ В СТИЛЕ SOUTH PARK (отрисованы по фото):
           persona: 'woman' (короткая каштановая стрижка, серёжки)
           persona: 'glasses' (седые волосы, прямоугольные очки)
           persona: 'young' (светло-русые волосы с чёлкой набок)
           ===================================================================== */
        const KIDS_CONFIG = [
            { persona: 'bald',        coat: '#f3f1e8', sleeve: '#f5d5b8', pants: '#1e293b', shoes: '#4b3d33', skin: '#f5d5b8' },
            { persona: 'floral',      coat: '#27272a', sleeve: '#f3cba8', pants: '#2d6a4f', shoes: '#18181b', skin: '#f3cba8' },
            { persona: 'plaid_woman', coat: '#c9b79c', sleeve: '#c9b79c', pants: '#1f2937', shoes: '#5c3a21', skin: '#f5d2b4' },
            { persona: 'glasses_man', coat: '#eff6ff', sleeve: '#eff6ff', pants: '#1f2937', shoes: '#5c3a21', skin: '#f5d0b0' },
            { persona: 'denim_man',   coat: '#3b6ea5', sleeve: '#f0c4a0', pants: '#335c81', shoes: '#f8fafc', skin: '#f0c4a0' }
        ];

        const canvas = document.createElement('canvas');
        canvas.id = 'snowball-kids-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.appendChild(canvas);
        const ctx = canvas.getContext('2d');

        const rand = (a, b) => a + Math.random() * (b - a);
        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

        let W = 0, H = 170;
        let kids = [];
        let snowballs = [];
        let snowmen = [];
        let puffs = [];

        function getKidCount() {
            if (window.innerWidth < 640) return 2;
            if (window.innerWidth < 1050) return 3;
            return 4;
        }

        function groundY(x) {
            return H - 15 + Math.sin(x * 0.007) * 3;
        }

        function drawPaperSnow(x, y, r) {
            const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.7, '#f8fafc');
            g.addColorStop(1, '#dbeafe');
            ctx.fillStyle = g;
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        function createKid(index, customCfg) {
            const side = index % 2 === 0 ? 'left' : 'right';
            const margin = 58;
            const span = Math.max(90, (W - margin * 2) * 0.28);
            const x = side === 'left'
                ? rand(margin, margin + span)
                : rand(W - margin - span, W - margin);

            return {
                id: index,
                cfg: customCfg || KIDS_CONFIG[index % KIDS_CONFIG.length],
                x,
                vx: 0,
                dir: side === 'left' ? 1 : -1,
                state: 'idle',       // idle | walk | scoop | windup | throw | hit | duck | fall | laugh | build_walk | build_sculpt
                timer: rand(0.7, 2.2),
                targetX: x,
                targetSnowman: null,
                walkSpeed: rand(42, 60),
                stepPhase: rand(0, 6.28),
                blinkTimer: rand(1.6, 4.5),
                isBlinking: false,
                hasSnowball: false,
                scale: rand(0.95, 1.03),
                walkAmt: 0,
                crouchAmt: 0,
                armAngle: 0.65,
                lean: 0,
                headTilt: 0,
                squash: 1,
                fallAmt: 0,
                fallDir: 1,
                laughPhase: 0,
                hitShake: 0
            };
        }

        function initScene() {
            const dpr = window.devicePixelRatio || 1;
            W = canvas.clientWidth || window.innerWidth;
            H = canvas.clientHeight || 170;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const count = getKidCount();
            if (kids.length !== count) {
                const shuffled = [...KIDS_CONFIG].sort(() => Math.random() - 0.5);
                kids = Array.from({ length: count }, (_, i) => createKid(i, shuffled[i % shuffled.length]));
                snowballs = [];
                snowmen = [];
                puffs = [];
            } else {
                kids.forEach(k => { k.x = clamp(k.x, 44, W - 44); });
            }
        }

        function spawnPuff(x, y, count = 8, speed = 70) {
            for (let i = 0; i < count; i++) {
                const ang = rand(-Math.PI, 0) + rand(-0.35, 0.35);
                const spd = rand(speed * 0.3, speed);
                puffs.push({
                    x, y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - rand(8, 25),
                    r: rand(2.2, 4.4),
                    life: 1,
                    decay: rand(1.5, 2.4)
                });
            }
        }

        function throwSnowball(kid) {
            const others = kids.filter(o => o.id !== kid.id && o.state !== 'fall');
            const target = others.length ? pick(others) : null;
            const startX = kid.x + kid.dir * 16;
            const startY = groundY(kid.x) - 26 * kid.scale;

            const endX = target
                ? target.x + rand(-14, 14)
                : clamp(kid.x + kid.dir * rand(130, 260), 36, W - 36);

            const dx = endX - startX;
            const dist = Math.abs(dx);
            const flightTime = clamp(dist / 245, 0.5, 1.3);
            const gravity = 260;
            const endY = groundY(endX) - 24;
            const vx = dx / flightTime;
            const vy = (endY - startY - 0.5 * gravity * flightTime * flightTime) / flightTime;

            snowballs.push({
                x: startX,
                y: startY,
                vx,
                vy,
                gravity,
                ownerId: kid.id,
                r: 4.8,
                trail: []
            });

            if (target && target.state === 'idle' && Math.random() < 0.35) {
                target.state = 'duck';
                target.timer = rand(0.5, 0.8);
            }
        }

        function findOrCreateSnowmanSpot(kid) {
            const unfinished = snowmen.find(s => s.stage < 3);
            if (unfinished) return unfinished;

            if (snowmen.length < 2) {
                const side = kid.x < W / 2 ? 'left' : 'right';
                const sx = side === 'left'
                    ? rand(70, Math.max(145, W * 0.28))
                    : rand(Math.min(W - 145, W * 0.72), W - 70);
                const sm = {
                    x: sx,
                    stage: 0,
                    scale: 0,
                    hp: 3,
                    wobble: 0,
                    hatColor: pick(['#dc2626', '#2563eb', '#16a34a', '#1e293b']),
                    scarfColor: pick(['#facc15', '#ef4444', '#38bdf8'])
                };
                snowmen.push(sm);
                return sm;
            }
            return null;
        }

        function chooseNextAction(kid) {
            const roll = Math.random();
            if (roll < 0.30) {
                kid.state = 'walk';
                const crossScreen = Math.random() < 0.16;
                if (crossScreen) {
                    kid.targetX = rand(52, W - 52);
                } else {
                    const zone = kid.id % 2 === 0
                        ? [48, Math.max(140, W * 0.34)]
                        : [Math.min(W - 140, W * 0.66), W - 48];
                    kid.targetX = rand(zone[0], zone[1]);
                }
                kid.timer = 6.5;
            } else if (roll < 0.62) {
                kid.state = 'scoop';
                kid.timer = rand(0.65, 0.95);
            } else if (roll < 0.76) {
                const sm = findOrCreateSnowmanSpot(kid);
                if (sm) {
                    kid.targetSnowman = sm;
                    kid.targetX = sm.x + (kid.x < sm.x ? -26 : 26);
                    kid.state = 'build_walk';
                    kid.timer = 6.0;
                } else {
                    kid.state = 'idle';
                    kid.timer = rand(1.0, 2.2);
                }
            } else if (roll < 0.85) {
                kid.state = 'laugh';
                kid.timer = rand(1.3, 2.1);
            } else if (roll < 0.91) {
                kid.state = 'fall';
                kid.fallDir = Math.random() < 0.5 ? -1 : 1;
                kid.timer = rand(1.3, 1.9);
                spawnPuff(kid.x, groundY(kid.x) - 4, 9, 65);
            } else {
                kid.state = 'idle';
                kid.timer = rand(1.0, 2.4);
                const others = kids.filter(o => o.id !== kid.id);
                if (others.length && Math.random() < 0.75) {
                    const lookAt = pick(others);
                    kid.dir = lookAt.x >= kid.x ? 1 : -1;
                }
            }
        }

        function updateKid(kid, dt, time) {
            kid.blinkTimer -= dt;
            if (kid.blinkTimer <= 0) {
                if (kid.isBlinking) {
                    kid.isBlinking = false;
                    kid.blinkTimer = rand(2.2, 5.2);
                } else {
                    kid.isBlinking = true;
                    kid.blinkTimer = 0.13;
                }
            }

            kid.timer -= dt;
            let targetWalk = 0;
            let targetCrouch = 0;
            let targetLean = 0;
            let targetHeadTilt = 0;
            let targetSquash = 1;
            let targetArm = 0.7;
            let targetFall = 0;

            if (kid.state === 'walk' || kid.state === 'build_walk') {
                const dx = kid.targetX - kid.x;
                if (Math.abs(dx) < 5 || kid.timer <= 0) {
                    kid.vx = 0;
                    if (kid.state === 'build_walk' && kid.targetSnowman && kid.targetSnowman.stage < 3) {
                        kid.state = 'build_sculpt';
                        kid.dir = kid.targetSnowman.x >= kid.x ? 1 : -1;
                        kid.timer = rand(1.4, 2.0);
                    } else {
                        kid.state = 'idle';
                        kid.timer = rand(0.5, 1.2);
                    }
                } else {
                    kid.dir = dx > 0 ? 1 : -1;
                    const desiredVx = kid.dir * kid.walkSpeed;
                    kid.vx = damp(kid.vx, desiredVx, 9, dt);
                    kid.x += kid.vx * dt;
                    kid.stepPhase += dt * 11;
                    targetWalk = 1;
                    targetLean = Math.sin(kid.stepPhase) * 0.08;
                    targetArm = 0.7 + Math.sin(kid.stepPhase) * 0.35;

                    if (kid.state === 'walk' && Math.random() < dt * 0.045) {
                        kid.state = 'fall';
                        kid.fallDir = kid.dir;
                        kid.timer = rand(1.4, 2.0);
                        spawnPuff(kid.x, groundY(kid.x) - 4, 10, 75);
                    }
                }
            } else {
                kid.vx = damp(kid.vx, 0, 10, dt);
            }

            if (kid.state === 'build_sculpt') {
                const sm = kid.targetSnowman;
                targetCrouch = sm && sm.stage >= 2 ? 0.25 : 0.75;
                targetLean = 0.14 * kid.dir;
                targetHeadTilt = 0.1 * kid.dir;
                targetArm = -0.25 + Math.sin(time * 12) * 0.45;
                if (Math.random() < dt * 5) {
                    spawnPuff(kid.x + kid.dir * 18, groundY(kid.x) - 10, 1, 35);
                }
                if (kid.timer <= 0) {
                    if (sm && sm.stage < 3) {
                        sm.stage += 1;
                        sm.wobble = 1;
                        spawnPuff(sm.x, groundY(sm.x) - sm.stage * 11, 8, 55);
                    }
                    if (sm && sm.stage >= 3) {
                        kid.state = 'laugh';
                        kid.timer = 1.6;
                    } else {
                        kid.state = 'build_sculpt';
                        kid.timer = rand(1.1, 1.7);
                    }
                }
            } else if (kid.state === 'scoop') {
                targetCrouch = 0.9;
                targetLean = 0.16 * kid.dir;
                targetHeadTilt = 0.12 * kid.dir;
                targetSquash = 0.92;
                targetArm = 1.15 + Math.sin(time * 14) * 0.15;
                if (Math.random() < dt * 4) {
                    spawnPuff(kid.x + kid.dir * 12, groundY(kid.x) - 2, 1, 28);
                }
                if (kid.timer <= 0) {
                    kid.hasSnowball = true;
                    kid.state = 'windup';
                    kid.timer = 0.34;
                    const others = kids.filter(o => o.id !== kid.id && o.state !== 'fall');
                    if (others.length) {
                        const t = pick(others);
                        kid.dir = t.x >= kid.x ? 1 : -1;
                    }
                }
            } else if (kid.state === 'windup') {
                targetLean = -0.12 * kid.dir;
                targetHeadTilt = -0.06 * kid.dir;
                targetSquash = 1.04;
                targetArm = -2.15;
                if (kid.timer <= 0) {
                    kid.state = 'throw';
                    kid.timer = 0.36;
                    if (kid.hasSnowball) {
                        kid.hasSnowball = false;
                        throwSnowball(kid);
                    }
                }
            } else if (kid.state === 'throw') {
                targetLean = 0.14 * kid.dir;
                targetHeadTilt = 0.05 * kid.dir;
                targetSquash = 0.96;
                targetArm = 0.15;
                if (kid.timer <= 0) {
                    if (Math.random() < 0.35) {
                        kid.state = 'laugh';
                        kid.timer = rand(1.1, 1.7);
                    } else {
                        kid.state = 'idle';
                        kid.timer = rand(0.9, 2.0);
                    }
                }
            } else if (kid.state === 'laugh') {
                kid.laughPhase += dt * 16;
                targetHeadTilt = -0.14 * kid.dir + Math.sin(kid.laughPhase) * 0.08;
                targetSquash = 1 + Math.sin(kid.laughPhase) * 0.06;
                targetArm = -0.75 + Math.sin(kid.laughPhase) * 0.35;
                if (kid.timer <= 0) chooseNextAction(kid);
            } else if (kid.state === 'fall') {
                targetFall = 1;
                targetSquash = 0.94;
                targetArm = -1.5 + Math.sin(time * 10) * 0.35;
                if (kid.timer <= 0) {
                    kid.state = 'laugh';
                    kid.timer = 1.2;
                    spawnPuff(kid.x, groundY(kid.x) - 6, 6, 45);
                }
            } else if (kid.state === 'duck') {
                targetCrouch = 1;
                targetSquash = 0.88;
                targetArm = -0.6;
                if (kid.timer <= 0) chooseNextAction(kid);
            } else if (kid.state === 'hit') {
                kid.hitShake = Math.max(0, kid.hitShake - dt * 1.6);
                targetLean = -0.14 * kid.dir * kid.hitShake;
                targetHeadTilt = -0.2 * kid.dir * kid.hitShake;
                targetSquash = 0.90;
                targetArm = -1.1;
                if (kid.timer <= 0) {
                    if (Math.random() < 0.45) {
                        kid.state = 'laugh';
                        kid.timer = 1.2;
                    } else {
                        chooseNextAction(kid);
                    }
                }
            } else if (kid.state === 'idle') {
                if (kid.timer <= 0) chooseNextAction(kid);
            }

            kid.walkAmt   = damp(kid.walkAmt, targetWalk, 10, dt);
            kid.crouchAmt = damp(kid.crouchAmt, targetCrouch, 10, dt);
            kid.lean      = damp(kid.lean, targetLean, 10, dt);
            kid.headTilt  = damp(kid.headTilt, targetHeadTilt, 10, dt);
            kid.squash    = damp(kid.squash, targetSquash, 12, dt);
            kid.armAngle  = damp(kid.armAngle, targetArm, 15, dt);
            kid.fallAmt   = damp(kid.fallAmt, targetFall, 9, dt);
        }

        function drawSnowman(sm, dt, time) {
            sm.scale = damp(sm.scale, 1, 8, dt);
            sm.wobble = Math.max(0, sm.wobble - dt * 2.5);
            const wob = Math.sin(time * 24) * 0.08 * sm.wobble;
            const gy = groundY(sm.x);
            const scarfWave = Math.sin(time * 3.2 + sm.x * 0.05) * 2.2;

            ctx.save();
            ctx.translate(sm.x, gy);
            ctx.rotate(wob);
            ctx.scale(sm.scale, sm.scale);

            // Мягкая тень на сугробе
            ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
            ctx.beginPath();
            ctx.ellipse(0, 2, 17, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // 1. Нижний ком
            if (sm.stage >= 1) {
                drawPaperSnow(0, -12, 13.5);
            }

            // 2. Средний ком, пуговки-угольки, веточки-ручки и полосатый шарфик
            if (sm.stage >= 2) {
                drawPaperSnow(0, -29.5, 10);

                // 3 пуговки-уголька
                ctx.fillStyle = '#1e293b';
                [-33, -29, -25].forEach(by => {
                    ctx.beginPath();
                    ctx.arc(0, by, 1.35, 0, Math.PI * 2);
                    ctx.fill();
                });

                // Веточки-руки с развилками
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 2.1;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(-9.5, -30); ctx.lineTo(-18, -35);
                ctx.moveTo(-15, -33.2); ctx.lineTo(-17.5, -37.5);
                ctx.moveTo(9.5, -30); ctx.lineTo(18, -35);
                ctx.moveTo(15, -33.2); ctx.lineTo(17.5, -37.5);
                ctx.stroke();

                // Развевающийся шарфик с бахромой
                ctx.fillStyle = sm.scarfColor;
                ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(3, -36);
                ctx.quadraticCurveTo(9, -31 + scarfWave * 0.4, 8, -24 + scarfWave);
                ctx.lineTo(3.5, -24.5 + scarfWave);
                ctx.quadraticCurveTo(4.5, -30, 0, -35);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Воротник шарфа
                ctx.beginPath();
                ctx.roundRect(-8.5, -38.5, 17, 4.5, 2.2);
                ctx.fill(); ctx.stroke();
                // Полоска на шарфе
                ctx.fillStyle = 'rgba(255,255,255,0.55)';
                ctx.fillRect(-5, -38, 2.5, 3.5);
                ctx.fillRect(2, -38, 2.5, 3.5);
            }

            // 3. Голова, милая мордочка и шапочка/цилиндр с веточкой падуба
            if (sm.stage >= 3) {
                drawPaperSnow(0, -43.5, 8);

                // Розовые щёчки
                ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
                ctx.beginPath();
                ctx.ellipse(-4.2, -42, 1.8, 1.1, 0, 0, Math.PI * 2);
                ctx.ellipse(4.2, -42, 1.8, 1.1, 0, 0, Math.PI * 2);
                ctx.fill();

                // Глазки-угольки с бликом
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(-2.7, -45.5, 1.35, 0, Math.PI * 2);
                ctx.arc(2.7, -45.5, 1.35, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(-3.1, -46.0, 0.45, 0, Math.PI * 2);
                ctx.arc(2.3, -46.0, 0.45, 0, Math.PI * 2);
                ctx.fill();

                // Улыбка из точек-угольков
                ctx.fillStyle = '#1e293b';
                [[-2.8, -40.2], [-1.4, -39.3], [0, -39.0], [1.4, -39.3], [2.8, -40.2]].forEach(([ux, uy]) => {
                    ctx.beginPath();
                    ctx.arc(ux, uy, 0.65, 0, Math.PI * 2);
                    ctx.fill();
                });

                // Объёмная морковка
                ctx.fillStyle = '#f97316';
                ctx.strokeStyle = '#c2410c';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(0, -44.2);
                ctx.lineTo(7.5, -42.5);
                ctx.lineTo(0, -41.2);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Милая шапочка с помпоном и листиком остролиста
                ctx.fillStyle = sm.hatColor;
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.arc(0, -49, 7.5, Math.PI, 0);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.roundRect(-8.2, -51, 16.4, 3.5, 1.7);
                ctx.fill(); ctx.stroke();

                ctx.beginPath();
                ctx.arc(0, -57.5, 2.8, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();

                // Маленькая ягодка и листик на отвороте
                ctx.fillStyle = '#16a34a';
                ctx.beginPath();
                ctx.ellipse(-4.5, -50.5, 2.2, 1.1, -0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(-2.5, -50, 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        function drawPersonaHead(kid, headR) {
            const p = kid.cfg.persona;
            const d = kid.dir;
            const skin = kid.cfg.skin || '#f5d5b8';

            // --- УШКИ ПО БОКАМ ---
            ctx.fillStyle = skin;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.ellipse(-headR + 0.5, 1.5, 2.5, 3.6, 0, 0, Math.PI * 2);
            ctx.ellipse(headR - 0.5, 1.5, 2.5, 3.6, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

            // --- ОСНОВА ГОЛОВЫ ---
            const sg = ctx.createRadialGradient(-4, -5, 2, 0, 0, headR + 2);
            sg.addColorStop(0, skin);
            sg.addColorStop(0.78, skin);
            sg.addColorStop(1, '#e2b591');

            ctx.fillStyle = sg;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            if (p === 'bald' || p === 'denim_man') {
                ctx.ellipse(0, -0.5, headR * 0.94, headR * 1.04, 0, 0, Math.PI * 2);
            } else {
                ctx.arc(0, 0, headR, 0, Math.PI * 2);
            }
            ctx.fill(); ctx.stroke();

            // --- ЩЕТИНА (для denim_man) ---
            if (p === 'denim_man') {
                ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
                ctx.beginPath();
                ctx.arc(0, 2, headR * 0.92, 0.1 * Math.PI, 0.9 * Math.PI);
                ctx.fill();
                ctx.fillStyle = 'rgba(71, 85, 105, 0.55)';
                for (let sx = -9; sx <= 9; sx += 3) {
                    ctx.fillRect(sx + d * 1.1, 11.5 + Math.abs(sx) * 0.12, 1.1, 1.1);
                    ctx.fillRect(sx + d * 1.1, 14.0 - Math.abs(sx) * 0.1, 1.1, 1.1);
                }
                ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
                ctx.fillRect(d * 1.2 - 2, 13.0, 1.2, 1.2);
                ctx.fillRect(d * 1.2 + 2, 13.4, 1.2, 1.2);
            }

            // --- РУМЯНЕЦ (для женщин) ---
            if (p === 'floral' || p === 'plaid_woman') {
                ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
                ctx.beginPath();
                ctx.ellipse(-7 + d * 1.8, 4.5, 3.4, 2.0, 0, 0, Math.PI * 2);
                ctx.ellipse(7 + d * 1.8, 4.5, 3.4, 2.0, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            // --- МОРЩИНКИ НА ЛБУ (для glasses_man и denim_man) ---
            if (p === 'glasses_man' || p === 'denim_man') {
                ctx.strokeStyle = 'rgba(120, 53, 15, 0.22)';
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(-4, -10.5); ctx.lineTo(4, -10.5);
                ctx.moveTo(-3, -12.5); ctx.lineTo(3, -12.5);
                ctx.stroke();
            }

            // --- НОСОГУБНЫЕ СКЛАДОЧКИ ---
            if (p === 'bald' || p === 'glasses_man' || p === 'plaid_woman' || p === 'floral') {
                ctx.strokeStyle = 'rgba(154, 52, 18, 0.22)';
                ctx.lineWidth = 0.85;
                ctx.beginPath();
                ctx.arc(-4.5 + d * 1.8, 7.0, 3.6, 0.65 * Math.PI, 1.05 * Math.PI);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(4.5 + d * 1.8, 7.0, 3.6, -0.05 * Math.PI, 0.35 * Math.PI);
                ctx.stroke();
            }

            // --- ГЛАЗА SOUTH PARK ---
            const eyeShift = d * 1.8;
            const ex1 = -4.3 + eyeShift;
            const ex2 = 4.3 + eyeShift;
            const ey = -1.2;

            if (kid.state === 'hit' || kid.state === 'fall') {
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1.6;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(ex1 - 2.3, ey - 2.3); ctx.lineTo(ex1 + 2.3, ey + 2.3);
                ctx.moveTo(ex1 + 2.3, ey - 2.3); ctx.lineTo(ex1 - 2.3, ey + 2.3);
                ctx.moveTo(ex2 - 2.3, ey - 2.3); ctx.lineTo(ex2 + 2.3, ey + 2.3);
                ctx.moveTo(ex2 + 2.3, ey - 2.3); ctx.lineTo(ex2 - 2.3, ey + 2.3);
                ctx.stroke();
            } else if (kid.state === 'laugh') {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
                ctx.lineWidth = 0.8;
                ctx.beginPath(); ctx.ellipse(ex1, ey, 4.3, 5.1, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.ellipse(ex2, ey, 4.3, 5.1, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(ex1, ey + 0.6, 2.3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
                ctx.beginPath(); ctx.arc(ex2, ey + 0.6, 2.3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            } else {
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
                ctx.lineWidth = 0.8;
                ctx.beginPath(); ctx.ellipse(ex1, ey, 4.3, 5.1, -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.beginPath(); ctx.ellipse(ex2, ey, 4.3, 5.1, 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

                if (kid.isBlinking || kid.state === 'duck') {
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.moveTo(ex1 - 3.2, ey); ctx.lineTo(ex1 + 3.2, ey);
                    ctx.moveTo(ex2 - 3.2, ey); ctx.lineTo(ex2 + 3.2, ey);
                    ctx.stroke();
                } else {
                    const px1 = ex1 + d * 1.0;
                    const px2 = ex2 + d * 1.0;
                    if (p === 'plaid_woman') {
                        ctx.fillStyle = '#5c3a21';
                        ctx.beginPath();
                        ctx.arc(px1, ey, 2.0, 0, Math.PI * 2);
                        ctx.arc(px2, ey, 2.0, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.fillStyle = '#0f172a';
                    ctx.beginPath();
                    ctx.arc(px1, ey, 1.25, 0, Math.PI * 2);
                    ctx.arc(px2, ey, 1.25, 0, Math.PI * 2);
                    ctx.fill();

                    if (p === 'floral' || p === 'plaid_woman') {
                        ctx.strokeStyle = '#0f172a';
                        ctx.lineWidth = 1.3;
                        ctx.beginPath();
                        ctx.moveTo(ex1 - 4.2, ey - 2.2); ctx.lineTo(ex1 - 6.0, ey - 3.6);
                        ctx.moveTo(ex2 + 4.2, ey - 2.2); ctx.lineTo(ex2 + 6.0, ey - 3.6);
                        ctx.stroke();
                    }
                }
            }

            // --- БРОВИ ---
            ctx.strokeStyle = p === 'bald' ? '#bfa382'
                : (p === 'glasses_man' ? '#94a3b8'
                : (p === 'floral' ? '#18181b'
                : (p === 'plaid_woman' ? '#5c3a21' : '#44403c')));
            ctx.lineWidth = p === 'glasses_man' ? 2.0 : 1.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(ex1 - 2.8, ey - 6.2); ctx.lineTo(ex1 + 2.4, ey - 6.8);
            ctx.moveTo(ex2 - 2.4, ey - 6.8); ctx.lineTo(ex2 + 2.8, ey - 6.2);
            ctx.stroke();

            // --- НОСИК ---
            ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)';
            ctx.lineWidth = 1.1;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(d * 2.0, 4.0, 1.8, 0.15 * Math.PI, 0.85 * Math.PI);
            ctx.stroke();

            // --- ОЧКИ ДЛЯ glasses_man ---
            if (p === 'glasses_man') {
                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.roundRect(ex1 - 5.0, ey - 4.5, 9.2, 7.8, 1.3);
                ctx.roundRect(ex2 - 4.2, ey - 4.5, 9.2, 7.8, 1.3);
                ctx.moveTo(ex1 + 4.2, ey - 1.5); ctx.lineTo(ex2 - 4.2, ey - 1.5);
                ctx.moveTo(ex1 - 5.0, ey - 1.8); ctx.lineTo(-headR + 1, ey - 2.5);
                ctx.moveTo(ex2 + 5.0, ey - 1.8); ctx.lineTo(headR - 1, ey - 2.5);
                ctx.stroke();
            }

            // --- РОТ ---
            const mx = d * 1.9;
            const my = 9.2;
            if (kid.state === 'laugh') {
                ctx.fillStyle = '#7f1d1d';
                ctx.beginPath();
                ctx.ellipse(mx, my + 0.5, 4.4, 3.4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(mx - 2.9, my - 2.3, 5.8, 1.4);
            } else if (kid.state === 'hit' || kid.state === 'fall' || kid.state === 'windup') {
                ctx.fillStyle = '#7f1d1d';
                ctx.beginPath();
                ctx.ellipse(mx, my, 2.2, 2.5, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (p === 'floral' || p === 'plaid_woman') {
                ctx.fillStyle = '#c26d75';
                ctx.strokeStyle = '#881337';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(mx - 4.0, my);
                ctx.quadraticCurveTo(mx, my - 1.4, mx + 4.0, my);
                ctx.quadraticCurveTo(mx, my + 2.8, mx - 4.0, my);
                ctx.fill(); ctx.stroke();
            } else {
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 1.3;
                ctx.beginPath();
                ctx.moveTo(mx - 3.6, my);
                ctx.quadraticCurveTo(mx, my + 2.1, mx + 3.6, my);
                ctx.stroke();
            }

            // --- ПРИЧЁСКИ И СЕРЁЖКИ ---
            if (p === 'floral') {
                // Короткая чёрная стрижка с пёрышками
                ctx.fillStyle = '#1c1917';
                ctx.strokeStyle = '#09090b';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(-headR - 1.5, -1);
                ctx.quadraticCurveTo(-headR - 2.5, -headR - 4.5, 0, -headR - 4);
                ctx.quadraticCurveTo(headR + 2.5, -headR - 4.5, headR + 1.5, -1);
                ctx.lineTo(headR - 1.5, -5);
                ctx.lineTo(9, -11);
                ctx.lineTo(5, -7.5);
                ctx.lineTo(1, -11.5);
                ctx.lineTo(-3, -7.5);
                ctx.lineTo(-8, -11);
                ctx.lineTo(-headR + 2, -5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            } else if (p === 'plaid_woman') {
                // Короткая каштановая стрижка с чёлкой + асимметричные серьги
                ctx.fillStyle = '#6b442a';
                ctx.strokeStyle = '#3f2312';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(-headR - 1.5, -1);
                ctx.quadraticCurveTo(-headR - 2.5, -headR - 4.5, 0, -headR - 4);
                ctx.quadraticCurveTo(headR + 2.5, -headR - 4.5, headR + 1.5, -1);
                ctx.lineTo(headR - 1.5, -5);
                ctx.lineTo(9, -11);
                ctx.lineTo(5, -7.5);
                ctx.lineTo(1, -11.5);
                ctx.lineTo(-3, -7.5);
                ctx.lineTo(-8, -11);
                ctx.lineTo(-headR + 2, -5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Серьги (левая коричневая, правая тёмная)
                ctx.fillStyle = '#78350f';
                ctx.beginPath();
                ctx.roundRect(-headR - 1.5, 5.5, 2.8, 3.8, 1);
                ctx.fill();
                ctx.fillStyle = '#18181b';
                ctx.beginPath();
                ctx.roundRect(headR - 1.3, 5.5, 2.8, 4.2, 1);
                ctx.fill();
            } else if (p === 'glasses_man') {
                // Седые аккуратные волосы
                ctx.fillStyle = '#e2e8f0';
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-headR, -3);
                ctx.quadraticCurveTo(-headR - 1, -headR - 3.5, 0, -headR - 3);
                ctx.quadraticCurveTo(headR + 1, -headR - 3.5, headR, -3);
                ctx.quadraticCurveTo(headR - 2.5, -10.5, 5, -11);
                ctx.quadraticCurveTo(-3, -12, -headR + 2.5, -8.5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            } else if (p === 'denim_man') {
                // Короткие седеющие волосы + очки на лбу
                ctx.fillStyle = '#57534e';
                ctx.strokeStyle = '#292524';
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(-headR + 0.5, -3.5);
                ctx.quadraticCurveTo(-headR - 0.5, -headR - 2.5, 0, -headR - 2.5);
                ctx.quadraticCurveTo(headR + 0.5, -headR - 2.5, headR - 0.5, -3.5);
                ctx.lineTo(headR - 2, -8);
                ctx.lineTo(6.5, -11.5);
                ctx.lineTo(2, -8.5);
                ctx.lineTo(-3, -11.8);
                ctx.lineTo(-8, -8.5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(-headR + 0.5, -6, 2.2, 4.5);
                ctx.fillRect(headR - 2.7, -6, 2.2, 4.5);

                // Солнцезащитные очки на лбу
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = '#09090b';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.roundRect(-10, -16.8, 8.6, 5.4, 1.6);
                ctx.roundRect(1.4, -16.8, 8.6, 5.4, 1.6);
                ctx.fill(); ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(-1.4, -14.5); ctx.lineTo(1.4, -14.5);
                ctx.moveTo(-10, -13.8); ctx.lineTo(-headR + 1, -9);
                ctx.moveTo(10, -13.8); ctx.lineTo(headR - 1, -9);
                ctx.stroke();
            }
        }

        function drawHand(x, y, skin, dir) {
            ctx.fillStyle = skin;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.arc(x, y, 3.6, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(x + dir * 2.2, y - 2.0, 1.5, 1.1, -0.4 * dir, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        function drawKid(kid, time) {
            const s = kid.scale;
            const gy = groundY(kid.x);
            const p = kid.cfg.persona;
            const waddleHop = Math.abs(Math.sin(kid.stepPhase)) * -4.2 * kid.walkAmt;
            const laughBob = kid.state === 'laugh' ? Math.abs(Math.sin(kid.laughPhase)) * -3.0 : 0;
            const crouchDrop = kid.crouchAmt * 7.5 + kid.fallAmt * 6;
            const shakeX = kid.state === 'hit' ? Math.sin(time * 42) * 2.8 * kid.hitShake : 0;

            ctx.save();
            ctx.translate(kid.x + shakeX, gy + waddleHop + laughBob + crouchDrop);
            ctx.scale(s, s);

            ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
            ctx.beginPath();
            ctx.ellipse(0, 2 - waddleHop - laughBob - crouchDrop, 15 + kid.fallAmt * 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(kid.lean + kid.fallAmt * kid.fallDir * 1.45);
            const sx = 2 - kid.squash;
            const sy = kid.squash;
            ctx.scale(sx, sy);

            // --- ОБУВЬ ---
            const footShift = Math.sin(kid.stepPhase) * 2.2 * kid.walkAmt;
            ctx.fillStyle = kid.cfg.shoes;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.ellipse(-6.5 + footShift, -2, 6.4, 2.8, 0, 0, Math.PI * 2);
            ctx.ellipse(6.5 - footShift, -2, 6.4, 2.8, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

            if (p === 'denim_man') {
                // Полоски как на кроссовках Adidas
                ctx.strokeStyle = '#18181b';
                ctx.lineWidth = 1.0;
                ctx.beginPath();
                ctx.moveTo(-8 + footShift, -3); ctx.lineTo(-6 + footShift, -1);
                ctx.moveTo(-6 + footShift, -3); ctx.lineTo(-4 + footShift, -1);
                ctx.moveTo(5 - footShift, -3); ctx.lineTo(7 - footShift, -1);
                ctx.moveTo(7 - footShift, -3); ctx.lineTo(9 - footShift, -1);
                ctx.stroke();
            }

            // --- ШТАНЫ ---
            ctx.fillStyle = kid.cfg.pants;
            ctx.fillRect(-10.5, -8.5, 21, 5.5);

            // --- ЗАДНЯЯ РУКА ---
            const backArmAng = 0.7 - Math.sin(kid.stepPhase) * 0.35 * kid.walkAmt - kid.fallAmt * 1.2;
            const bx = -kid.dir * 9 + Math.cos(backArmAng) * 9 * -kid.dir;
            const by = -21 + Math.sin(backArmAng) * 9;
            ctx.strokeStyle = kid.cfg.sleeve;
            ctx.lineWidth = 5.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-kid.dir * 8, -21);
            ctx.lineTo(bx, by);
            ctx.stroke();
            drawHand(bx, by, kid.cfg.skin, -kid.dir);

            // --- ОДЕЖДА / ВЕРХ ---
            ctx.fillStyle = kid.cfg.coat;
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-10.5, -27);
            ctx.lineTo(-14.0, -7);
            ctx.quadraticCurveTo(0, -5, 14.0, -7);
            ctx.lineTo(10.5, -27);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            if (p === 'floral') {
                // Красная цветочная вышивка по бокам выреза на чёрной кофточке
                ctx.fillStyle = '#dc2626';
                [[-6.5, -21], [-5.5, -17], [-7.5, -15], [6.5, -21], [5.5, -17], [7.5, -15]].forEach(([fx, fy]) => {
                    ctx.beginPath(); ctx.arc(fx, fy, 1.7, 0, Math.PI * 2); ctx.fill();
                });
                ctx.fillStyle = '#16a34a';
                [[-8.5, -22], [-4.5, -19], [8.5, -22], [4.5, -19]].forEach(([lx, ly]) => {
                    ctx.beginPath(); ctx.arc(lx, ly, 1.0, 0, Math.PI * 2); ctx.fill();
                });
                // Вырез и пуговки
                ctx.strokeStyle = '#52525b';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-2.5, -27); ctx.lineTo(0, -22); ctx.lineTo(2.5, -27);
                ctx.stroke();
            } else if (p === 'plaid_woman') {
                // Белая майка в центре + клетчатый пиджак
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(-4, -27); ctx.lineTo(-3, -7); ctx.lineTo(3, -7); ctx.lineTo(4, -27);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = 'rgba(120, 53, 15, 0.28)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(-11, -19); ctx.lineTo(-4, -19);
                ctx.moveTo(4, -19); ctx.lineTo(11, -19);
                ctx.moveTo(-12, -13); ctx.lineTo(-4, -13);
                ctx.moveTo(4, -13); ctx.lineTo(12, -13);
                ctx.moveTo(-7.5, -26); ctx.lineTo(-8.5, -7);
                ctx.moveTo(7.5, -26); ctx.lineTo(8.5, -7);
                ctx.stroke();
            } else if (p === 'glasses_man') {
                // Голубая клетчатая рубашка с воротником
                ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                for (let ry = -23; ry <= -10; ry += 4) {
                    ctx.moveTo(-12, ry); ctx.lineTo(12, ry);
                }
                for (let rx = -8; rx <= 8; rx += 4) {
                    ctx.moveTo(rx, -26); ctx.lineTo(rx, -7);
                }
                ctx.stroke();
                ctx.fillStyle = '#dbeafe';
                ctx.beginPath();
                ctx.moveTo(-5, -27); ctx.lineTo(-2, -23); ctx.lineTo(0, -27);
                ctx.moveTo(5, -27); ctx.lineTo(2, -23); ctx.lineTo(0, -27);
                ctx.fill();
            } else if (p === 'denim_man') {
                // Чёрная футболка с золотым принтом + синяя джинсовая жилетка
                ctx.fillStyle = '#18181b';
                ctx.fillRect(-4.5, -27, 9, 20);
                ctx.fillStyle = '#eab308';
                ctx.fillRect(-2.5, -21, 5, 4);
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 0.7;
                ctx.strokeRect(-10.5, -18, 4.2, 3.8);
                ctx.strokeRect(6.3, -18, 4.2, 3.8);
            } else if (p === 'bald') {
                // Воротник светлой футболки
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(0, -27, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
                ctx.stroke();
            }

            // --- ГОЛОВА ---
            const headY = -41.5;
            const headR = 18.0;
            ctx.save();
            ctx.translate(0, headY);
            ctx.rotate(kid.headTilt);
            drawPersonaHead(kid, headR);
            ctx.restore();

            // --- ПЕРЕДНЯЯ РУКА ---
            const armLen = 10.5;
            const ax = kid.dir * 7 + Math.cos(kid.armAngle) * armLen * kid.dir;
            const ay = -21 + Math.sin(kid.armAngle) * armLen;
            ctx.strokeStyle = kid.cfg.sleeve;
            ctx.lineWidth = 5.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(kid.dir * 7, -21);
            ctx.lineTo(ax, ay);
            ctx.stroke();

            // Часы на руке у denim_man
            if (p === 'denim_man') {
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(ax - kid.dir * 2.5, ay - 1, 2.0, 0, Math.PI * 2);
                ctx.fill();
            }

            drawHand(ax, ay, kid.cfg.skin, kid.dir);

            if (kid.hasSnowball) {
                drawPaperSnow(ax + kid.dir * 3, ay - 2, 4.5);
            }

            ctx.restore();
        }

        let prevTime = performance.now();
        function loop(now) {
            const dt = Math.min((now - prevTime) / 1000, 0.05);
            const t = now / 1000;
            prevTime = now;

            ctx.clearRect(0, 0, W, H);

            for (const kid of kids) {
                updateKid(kid, dt, t);
            }

            for (let i = snowballs.length - 1; i >= 0; i--) {
                const sb = snowballs[i];
                sb.trail.push({ x: sb.x, y: sb.y });
                if (sb.trail.length > 6) sb.trail.shift();

                sb.vy += sb.gravity * dt;
                sb.x += sb.vx * dt;
                sb.y += sb.vy * dt;

                let hit = false;
                for (const kid of kids) {
                    if (kid.id === sb.ownerId || kid.state === 'fall') continue;
                    const ky = groundY(kid.x) - 28 * kid.scale;
                    const dist = Math.hypot(sb.x - kid.x, sb.y - ky);
                    if (dist < 20 * kid.scale && kid.state !== 'duck') {
                        hit = true;
                        if (Math.random() < 0.25) {
                            kid.state = 'fall';
                            kid.fallDir = sb.vx >= 0 ? 1 : -1;
                            kid.timer = 1.5;
                        } else {
                            kid.state = 'hit';
                            kid.timer = 0.75;
                            kid.hitShake = 1;
                        }
                        spawnPuff(sb.x, sb.y, 12, 95);
                        break;
                    }
                }

                if (!hit) {
                    for (let j = snowmen.length - 1; j >= 0; j--) {
                        const sm = snowmen[j];
                        if (sm.stage < 2) continue;
                        const dist = Math.hypot(sb.x - sm.x, sb.y - (groundY(sm.x) - 24));
                        if (dist < 16) {
                            hit = true;
                            sm.wobble = 1;
                            sm.hp -= 1;
                            spawnPuff(sb.x, sb.y, 10, 80);
                            if (sm.hp <= 0) {
                                spawnPuff(sm.x, groundY(sm.x) - 20, 18, 105);
                                snowmen.splice(j, 1);
                            }
                            break;
                        }
                    }
                }

                if (hit || sb.y >= groundY(sb.x) || sb.x < -20 || sb.x > W + 20) {
                    if (!hit && sb.y >= groundY(sb.x)) {
                        spawnPuff(sb.x, groundY(sb.x), 7, 55);
                    }
                    snowballs.splice(i, 1);
                }
            }

            for (let i = puffs.length - 1; i >= 0; i--) {
                const p = puffs[i];
                p.vy += 170 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.life -= p.decay * dt;
                if (p.life <= 0) puffs.splice(i, 1);
            }

            for (const sm of snowmen) {
                drawSnowman(sm, dt, t);
            }

            for (const kid of kids) {
                drawKid(kid, t);
            }

            for (const sb of snowballs) {
                for (let j = 0; j < sb.trail.length; j++) {
                    const tr = sb.trail[j];
                    ctx.fillStyle = `rgba(255, 255, 255, ${(j + 1) / (sb.trail.length * 2.4)})`;
                    ctx.beginPath();
                    ctx.arc(tr.x, tr.y, sb.r * 0.65, 0, Math.PI * 2);
                    ctx.fill();
                }
                drawPaperSnow(sb.x, sb.y, sb.r);
            }

            for (const p of puffs) {
                ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, p.life)})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }

            requestAnimationFrame(loop);
        }

        window.addEventListener('resize', initScene);
        initScene();
        requestAnimationFrame(loop);
    })();
