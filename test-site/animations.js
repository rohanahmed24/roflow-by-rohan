// GSAP Animation Example
gsap.to(".title", {
    duration: 1,
    y: 0,
    opacity: 1,
    ease: "power3.out"
});

gsap.from(".card", {
    duration: 0.8,
    y: 50,
    opacity: 0,
    stagger: 0.2,
    ease: "back.out(1.7)"
});

// ScrollTrigger Animation
ScrollTrigger.create({
    trigger: ".container",
    start: "top center",
    onEnter: () => {
        gsap.to(".btn", { scale: 1.1, duration: 0.3 });
    }
});

// Vanilla JS Animation
document.querySelector('.btn').addEventListener('click', function () {
    this.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(0.95)' },
        { transform: 'scale(1)' }
    ], {
        duration: 200,
        easing: 'ease-out'
    });
});
