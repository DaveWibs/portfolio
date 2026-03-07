// DOM elements
const body = document.querySelector('body');
if (!body) {
    console.error('Body element not found');
}
const header = document.querySelector('header');
const themeToggle = document.querySelector('.theme-toggle');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const allNavLinks = document.querySelectorAll('.nav-link');
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const contactForm = document.getElementById('contactForm');
const backToTop = document.querySelector('.back-to-top');

// Check for saved theme preference
document.addEventListener('DOMContentLoaded', () => {
    if (!body) return;
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
    }
    
    // Initialize AOS library if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true
        });
    }
});

// Header scroll effect
window.addEventListener('scroll', () => {
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
});

// Theme toggle
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        const isDarkMode = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
}

// Mobile menu toggle
if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        navLinks.classList.toggle('active');
        body.classList.toggle('no-scroll');
    });
}

// Close mobile menu when clicking a link
if (allNavLinks) {
    allNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (menuToggle) menuToggle.classList.remove('active');
            if (navLinks) navLinks.classList.remove('active');
            body.classList.remove('no-scroll');
        });
    });
}

// Active nav link on scroll
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= (sectionTop - 300)) {
            current = section.getAttribute('id');
        }
    });
    
    if (allNavLinks) {
        allNavLinks.forEach(link => {
            link.classList.remove('active');
            if (current && link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    }
});

// Project filtering
if (filterBtns && projectCards.length > 0) {
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(btn => btn.classList.remove('active'));
            btn.classList.add('active');
            const filterValue = btn.dataset.filter;
            
            projectCards.forEach(card => {
                if (filterValue === 'all') {
                    card.style.display = 'block';
                    setTimeout(() => card.classList.add('show'), 100);
                } else {
                    const categories = card.dataset.category ? card.dataset.category.split(' ') : [];
                    if (categories.includes(filterValue)) {
                        card.style.display = 'block';
                        setTimeout(() => card.classList.add('show'), 100);
                    } else {
                        card.style.display = 'none';
                        card.classList.remove('show');
                    }
                }
            });
        });
    });
}

// Form submission handling
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value;
        
        if (!name || !email || !subject || !message) {
            showFormMessage('Please fill in all fields', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showFormMessage('Please enter a valid email address', 'error');
            return;
        }
        
        showFormMessage('Message sent successfully! I\'ll get back to you soon.', 'success');
        contactForm.reset();
    });
}

function showFormMessage(message, type) {
    if (!contactForm) return;
    let messageElement = document.querySelector('.form-message');
    if (!messageElement) {
        messageElement = document.createElement('div');
        messageElement.className = 'form-message';
        contactForm.appendChild(messageElement);
    }
    messageElement.textContent = message;
    messageElement.className = `form-message ${type}`;
    setTimeout(() => messageElement.remove(), 3000);
}

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            e.preventDefault();
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Back to top button
if (backToTop) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.style.opacity = '1';
        } else {
            backToTop.style.opacity = '0';
        }
    });

    backToTop.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Hero Canvas Interactive Node Grid
const canvas = document.getElementById('hero-canvas');
if (canvas) {
    const ctx = canvas.getContext('2d');
    let nodes = [];
    const spacing = 45;
    const mouse = { x: null, y: null, radius: 180 };
    let nodeColor = 'rgba(94, 53, 177, 0.5)';

    function init() {
        const dpr = window.devicePixelRatio || 1;
        const displayWidth = canvas.offsetWidth || window.innerWidth;
        const displayHeight = canvas.offsetHeight || window.innerHeight;
        
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;
        ctx.scale(dpr, dpr);
        
        nodes = [];
        nodeColor = body.classList.contains('dark-mode') ? 'rgba(124, 82, 199, 0.9)' : 'rgba(94, 53, 177, 0.8)';
        
        for (let x = 0; x < displayWidth + spacing; x += spacing) {
            for (let y = 0; y < displayHeight + spacing; y += spacing) {
                nodes.push({
                    x: x, y: y,
                    originalX: x, originalY: y,
                    size: 3,
                });
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const isDark = body.classList.contains('dark-mode');
        const primaryColor = isDark ? '124, 82, 199' : '94, 53, 177';
        
        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            if (mouse.x !== null) {
                const dx = mouse.x - node.x;
                const dy = mouse.y - node.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    node.x -= dx * force * 0.6;
                    node.y -= dy * force * 0.6;
                    
                    ctx.beginPath();
                    ctx.moveTo(node.x, node.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(${primaryColor}, ${force * 0.2})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
            node.x += (node.originalX - node.x) * 0.1;
            node.y += (node.originalY - node.y) * 0.1;
            ctx.fillStyle = `rgba(${primaryColor}, 0.8)`;
            ctx.fillRect(node.x - node.size/2, node.y - node.size/2, node.size, node.size);
            
            for (let j = i + 1; j < i + 5; j++) {
                if (nodes[j]) {
                    const dx = nodes[j].x - node.x;
                    const dy = nodes[j].y - node.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < spacing * 1.5) {
                        ctx.beginPath();
                        ctx.moveTo(node.x, node.y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.strokeStyle = `rgba(${primaryColor}, ${isDark ? 0.15 : 0.1})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }
        requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', init);
    
    const observer = new MutationObserver(() => {
        nodeColor = body.classList.contains('dark-mode') ? 'rgba(124, 82, 199, 0.9)' : 'rgba(94, 53, 177, 0.8)';
    });
    observer.observe(body, { attributes: true, attributeFilter: ['class'] });

    init();
    animate();
}

// Konami Code Easter Egg
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiPosition = 0;

window.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiPosition]) {
        konamiPosition++;
        if (konamiPosition === konamiCode.length) {
            activateCat();
            konamiPosition = 0;
        }
    } else {
        konamiPosition = 0;
    }
});

function activateCat() {
    const cat = document.getElementById('cat-easter-egg');
    if (cat) {
        cat.classList.add('active');
        setTimeout(() => {
            cat.classList.remove('active');
        }, 4000);
    }
}

// Scroll Reveal Animation
const revealElements = () => {
    const reveals = document.querySelectorAll('.reveal');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });
    
    reveals.forEach(reveal => {
        observer.observe(reveal);
    });
};

window.addEventListener('load', revealElements);

// Trigger animations on page load
window.addEventListener('load', () => {
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.animate-on-scroll');
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            if (elementPosition < screenPosition) {
                element.classList.add('animated');
            }
        });
    };
    animateOnScroll();
});
