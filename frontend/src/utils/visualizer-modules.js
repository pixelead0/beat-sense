// Módulos de visualización - cada uno exporta drawVisualization y triggerEffect
export const particles = {
        particles: [],
        explosions: [],
        colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f7b731', '#5f27cd', '#00d2d3', '#ff9ff3', '#54a0ff'],
        
        init(canvas, ctx, analysisData) {
            this.particles = [];
            this.explosions = [];
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            
            if (type === 'beat') {
                this.createExplosion(centerX, centerY, 100, '#ff6b6b', 1.5);
            } else if (type === 'onset') {
                this.createExplosion(centerX, centerY, 60, '#4ecdc4', 1.0);
            } else if (type === 'peak') {
                this.createExplosion(centerX, centerY, 150, '#ffd93d', 2.0);
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * 2 * i) / 8;
                    const x = centerX + Math.cos(angle) * 100;
                    const y = centerY + Math.sin(angle) * 100;
                    this.createExplosion(x, y, 40, this.colors[i], 0.8);
                }
            }
        },
        
        createExplosion(x, y, count, color, speed) {
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
                const velocity = 2 + Math.random() * 3 * speed;
                this.particles.push({
                    x: x, y: y,
                    vx: Math.cos(angle) * velocity,
                    vy: Math.sin(angle) * velocity,
                    color: color,
                    size: 2 + Math.random() * 4,
                    life: 1.0,
                    decay: 0.01 + Math.random() * 0.02,
                    gravity: 0.1,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.2
                });
            }
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            const gradient = ctx.createRadialGradient(
                canvas.width / 2, canvas.height / 2, 0,
                canvas.width / 2, canvas.height / 2, canvas.width
            );
            gradient.addColorStop(0, 'rgba(20, 20, 40, 0.3)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 1)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.particles = this.particles.filter(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += particle.gravity;
                particle.vx *= 0.98;
                particle.vy *= 0.98;
                particle.life -= particle.decay;
                particle.rotation += particle.rotationSpeed;
                particle.size *= 0.99;
                
                if (particle.life > 0 && particle.size > 0) {
                    ctx.save();
                    ctx.globalAlpha = particle.life;
                    ctx.translate(particle.x, particle.y);
                    ctx.rotate(particle.rotation);
                    ctx.fillStyle = particle.color;
                    ctx.beginPath();
                    for (let i = 0; i < 5; i++) {
                        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                        const x = Math.cos(angle) * particle.size;
                        const y = Math.sin(angle) * particle.size;
                        if (i === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.closePath();
                    ctx.fill();
                    ctx.shadowBlur = 10;
                    ctx.shadowColor = particle.color;
                    ctx.fill();
                    ctx.restore();
                    return true;
                }
                return false;
            });
            
            const bpm = analysisData.bpm;
            const beatInterval = 60 / bpm;
            const beatPhase = (currentTime % beatInterval) / beatInterval;
            const pulseSize = 30 + Math.sin(beatPhase * Math.PI * 2) * 20;
            
            ctx.save();
            ctx.globalAlpha = 0.3;
            const centerGradient = ctx.createRadialGradient(
                canvas.width / 2, canvas.height / 2, 0,
                canvas.width / 2, canvas.height / 2, pulseSize
            );
            centerGradient.addColorStop(0, '#ff6b6b');
            centerGradient.addColorStop(1, 'transparent');
            ctx.fillStyle = centerGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        },
        
        resetVisualization(canvas, ctx) {
            this.particles = [];
            this.explosions = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const spectrum = {
        bars: [],
        init(canvas, ctx, analysisData) {
            this.bars = Array(64).fill(0).map(() => ({ height: 0, targetHeight: 0 }));
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            // Los efectos se reflejan en las barras
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            const barWidth = canvas.width / this.bars.length;
            const maxHeight = canvas.height * 0.8;
            
            this.bars.forEach((bar, i) => {
                // Simular frecuencias basadas en el tiempo y efectos
                const frequency = (i / this.bars.length) * 10;
                const wave = Math.sin(currentTime * frequency + i) * 0.5 + 0.5;
                bar.targetHeight = wave * maxHeight;
                bar.height += (bar.targetHeight - bar.height) * 0.1;
                
                const gradient = ctx.createLinearGradient(i * barWidth, canvas.height, i * barWidth, canvas.height - bar.height);
                const hue = (i / this.bars.length) * 360;
                gradient.addColorStop(0, `hsl(${hue}, 100%, 50%)`);
                gradient.addColorStop(1, `hsl(${hue}, 100%, 70%)`);
                
                ctx.fillStyle = gradient;
                ctx.fillRect(i * barWidth, canvas.height - bar.height, barWidth - 2, bar.height);
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.bars = Array(64).fill(0).map(() => ({ height: 0, targetHeight: 0 }));
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const circles = {
        circles: [],
        init(canvas, ctx, analysisData) {
            this.circles = [];
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            const colors = type === 'beat' ? '#ff6b6b' : type === 'onset' ? '#4ecdc4' : '#ffd93d';
            this.circles.push({
                x: canvas.width / 2,
                y: canvas.height / 2,
                radius: 0,
                maxRadius: Math.max(canvas.width, canvas.height) * 0.6,
                color: colors,
                alpha: 1,
                speed: 3
            });
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.circles = this.circles.filter(circle => {
                circle.radius += circle.speed;
                circle.alpha -= 0.02;
                
                if (circle.alpha > 0 && circle.radius < circle.maxRadius) {
                    ctx.save();
                    ctx.globalAlpha = circle.alpha;
                    ctx.strokeStyle = circle.color;
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                    return true;
                }
                return false;
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.circles = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const matrix = {
        drops: [],
        init(canvas, ctx, analysisData) {
            this.drops = [];
            const columns = 50;
            for (let i = 0; i < columns; i++) {
                this.drops.push({
                    x: (canvas.width / columns) * i,
                    y: Math.random() * canvas.height,
                    speed: 2 + Math.random() * 5,
                    length: 10 + Math.random() * 20
                });
            }
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            // Acelerar gotas en beats
            this.drops.forEach(drop => {
                drop.speed *= 1.5;
            });
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#0f0';
            ctx.font = '14px monospace';
            
            this.drops.forEach(drop => {
                ctx.fillStyle = `rgba(0, 255, 0, ${drop.length / 30})`;
                for (let i = 0; i < drop.length; i++) {
                    const char = String.fromCharCode(0x30A0 + Math.random() * 96);
                    ctx.fillText(char, drop.x, drop.y - i * 20);
                }
                
                drop.y += drop.speed;
                if (drop.y > canvas.height) {
                    drop.y = -drop.length * 20;
                    drop.x = Math.random() * canvas.width;
                }
                drop.speed = Math.max(2, drop.speed * 0.99);
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.drops = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const spiral = {
        rotation: 0,
        spirals: [],
        init(canvas, ctx, analysisData) {
            this.rotation = 0;
            this.spirals = [];
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            const colors = type === 'beat' ? '#ff6b6b' : type === 'onset' ? '#4ecdc4' : '#ffd93d';
            this.spirals.push({
                radius: 0,
                maxRadius: Math.max(canvas.width, canvas.height) * 0.7,
                color: colors,
                alpha: 1,
                rotation: 0
            });
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.rotation += 0.02;
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            
            this.spirals = this.spirals.filter(spiral => {
                spiral.radius += 2;
                spiral.rotation += 0.05;
                spiral.alpha -= 0.01;
                
                if (spiral.alpha > 0 && spiral.radius < spiral.maxRadius) {
                    ctx.save();
                    ctx.translate(centerX, centerY);
                    ctx.rotate(spiral.rotation);
                    ctx.strokeStyle = spiral.color.replace(')', `, ${spiral.alpha})`).replace('rgb', 'rgba');
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    for (let angle = 0; angle < Math.PI * 8; angle += 0.1) {
                        const r = (spiral.radius / (Math.PI * 8)) * angle;
                        const x = Math.cos(angle) * r;
                        const y = Math.sin(angle) * r;
                        if (angle === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.stroke();
                    ctx.restore();
                    return true;
                }
                return false;
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.spirals = [];
            this.rotation = 0;
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const waves = {
        waves: [],
        init(canvas, ctx, analysisData) {
            this.waves = [];
            for (let i = 0; i < 5; i++) {
                this.waves.push({
                    y: canvas.height / 2,
                    amplitude: 50 + Math.random() * 100,
                    frequency: 0.01 + Math.random() * 0.02,
                    phase: Math.random() * Math.PI * 2,
                    color: `hsl(${i * 60}, 70%, 50%)`
                });
            }
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            this.waves.forEach(wave => {
                wave.amplitude *= 1.2;
            });
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.waves.forEach((wave, i) => {
                ctx.strokeStyle = wave.color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                
                for (let x = 0; x < canvas.width; x++) {
                    const y = wave.y + Math.sin(x * wave.frequency + currentTime + wave.phase) * wave.amplitude;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                
                ctx.stroke();
                wave.amplitude *= 0.99;
                wave.amplitude = Math.max(50, wave.amplitude);
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.waves = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const stars = {
        stars: [],
        init(canvas, ctx, analysisData) {
            this.stars = [];
            for (let i = 0; i < 200; i++) {
                this.stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2,
                    brightness: Math.random(),
                    twinkleSpeed: Math.random() * 0.02
                });
            }
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            // Crear explosión de estrellas
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            for (let i = 0; i < 50; i++) {
                const angle = Math.random() * Math.PI * 2;
                const distance = Math.random() * 200;
                this.stars.push({
                    x: centerX + Math.cos(angle) * distance,
                    y: centerY + Math.sin(angle) * distance,
                    size: 2 + Math.random() * 3,
                    brightness: 1,
                    twinkleSpeed: 0.05
                });
            }
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.stars = this.stars.filter(star => {
                star.brightness += Math.sin(currentTime * star.twinkleSpeed) * 0.1;
                star.brightness = Math.max(0.3, Math.min(1, star.brightness));
                
                ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
                
                return star.x >= 0 && star.x <= canvas.width && star.y >= 0 && star.y <= canvas.height;
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.stars = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
export const fire = {
        flames: [],
        particles: [],
        init(canvas, ctx, analysisData) {
            this.flames = [];
            this.particles = [];
            for (let i = 0; i < 30; i++) {
                this.flames.push({
                    x: (canvas.width / 30) * i,
                    y: canvas.height,
                    height: 50 + Math.random() * 100,
                    speed: 1 + Math.random() * 2,
                    intensity: 0.5 + Math.random() * 0.5,
                    offset: Math.random() * Math.PI * 2
                });
            }
        },
        
        triggerEffect(type, canvas, ctx, analysisData) {
            this.flames.forEach(flame => {
                flame.intensity = Math.min(1, flame.intensity * 1.3);
                flame.height *= 1.2;
            });
        },
        
        drawVisualization(currentTime, canvas, ctx, analysisData) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.flames.forEach(flame => {
                flame.y -= flame.speed;
                flame.height += Math.sin(currentTime * 2 + flame.offset) * 2;
                
                if (flame.y + flame.height < 0) {
                    flame.y = canvas.height;
                    flame.height = 50 + Math.random() * 100;
                }
                
                const gradient = ctx.createLinearGradient(flame.x, flame.y, flame.x, flame.y + flame.height);
                gradient.addColorStop(0, `rgba(255, 255, 255, ${flame.intensity * 0.8})`);
                gradient.addColorStop(0.3, `rgba(255, 107, 0, ${flame.intensity * 0.9})`);
                gradient.addColorStop(0.6, `rgba(255, 50, 0, ${flame.intensity})`);
                gradient.addColorStop(1, 'rgba(100, 0, 0, 0)');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.moveTo(flame.x - 5, flame.y + flame.height);
                ctx.quadraticCurveTo(flame.x, flame.y + flame.height * 0.5, flame.x, flame.y);
                ctx.quadraticCurveTo(flame.x, flame.y + flame.height * 0.5, flame.x + 5, flame.y + flame.height);
                ctx.closePath();
                ctx.fill();
                
                flame.intensity *= 0.99;
                flame.intensity = Math.max(0.5, flame.intensity);
            });
        },
        
        resetVisualization(canvas, ctx) {
            this.flames = [];
            this.particles = [];
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
export default { particles, spectrum, circles, matrix, spiral, waves, stars, fire }

