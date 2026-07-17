//Maxwell Chu's canvas for Portfolio Website 
//Last Updated 11/15/25

"use strict";

let canvas;
let ctx;
let mouseX, mouseY;
const particles = [];
let grad;

//Particle Class to ensure each 'particle' fog in the background is created
class Particle {
    //Established variables for displacing fog
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = 100;
        this.disX = Math.random() - 0.5;
        this.disY = Math.random() - 0.5;
        this.disperse = 100;
    }
    //Draws each circle on screen
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.5)');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.closePath();
    }
    //Is called every frame to ensure fog is displaced, not bundled, and doesn't leave the borders
    update() {
        const dist = Math.sqrt((this.x - mouseX) ** 2 + (this.y - mouseY) ** 2);
        if (dist < this.disperse) {
            const angle = Math.atan2(this.y - mouseY, this.x - mouseX);
            this.disX += Math.cos(angle);
            this.disY += Math.sin(angle);
        }
        this.disX *= 0.75;
        this.disY *= 0.75;

        this.x += this.disX;
        this.y += this.disY;
        if (this.x - this.radius < 0 || this.x + this.radius > canvas.width) {
            this.disX = -this.disX;
        }
        if (this.y - this.radius < 0 || this.y + this.radius > canvas.height) {
            this.disY = -this.disY;
        }

        for (let particle of particles) {
            if (particle !== this) {
                const dx = this.x - particle.x;
                const dy = this.y - particle.y;
                const distance = Math.sqrt(dx ** 2 + dy ** 2);
                if (distance < this.disperse) {
                    const angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * ((this.disperse - distance) / this.disperse);
                    this.y += Math.sin(angle) * ((this.disperse - distance) / this.disperse); 
                }
            }
        }

        this.draw();
    }
    //On click, the radius dispersement is doubled and will revert back when the mouse moves again
    setDisperse(radius) {
        this.disperse = radius;
    }
};

//Established init function that loads as window does; Gathers the context of canvas and creates an array of particles for fog
const init = () => {
    canvas = document.getElementById('mainCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    mouseX = 0;
    mouseY = 0;
    grad = ctx.createLinearGradient(0, 0, 1700, 0)
    grad.addColorStop(0, "#D3D3D3");
    grad.addColorStop(0.25, "#E4E4E4");
    grad.addColorStop(0.5, "#F5F5F5");
    grad.addColorStop(0.75, "#E4E4E4");
    grad.addColorStop(1, "#D3D3D3");

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particles.forEach(particle => {
            if (particle.x > canvas.width) {
                particle.x = Math.random() * canvas.width;
            }
            if (particle.y > canvas.height) {
                particle.y = Math.random() * canvas.height;
            }
        })
    });
    document.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        mouseY = e.clientY - rect.top;
        particles.forEach(particle => {
            particle.setDisperse(100);
        });
    });
    document.addEventListener('click', (e) => {
        particles.forEach(particle => {
            particle.setDisperse(200);
        });
    });
    
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }
    loop();
};

//Function will loop each frame to ensure smooth animation
const loop = () => {
    requestAnimationFrame(loop);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(particle => {
        particle.update();
    });
    
};

init();