/**
 * MeatKing Steakhouse - Interactive Features & Core Client Logic
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. Sticky Header & Back-to-Top Navigation
       ========================================================================== */
    const mainHeader = document.querySelector('.main-header');
    const backToTopBtn = document.getElementById('backToTopBtn');
    
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;
        
        // Sticky Header toggle
        if (scrollPos > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }

        // Back to top button visibility toggle
        if (scrollPos > 500) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    // Back to top scroll execution
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    /* ==========================================================================
       2. Scroll Monitoring (Active Link Styling)
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const scrollPosition = window.scrollY + 120; // Offset for header height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       3. Mobile Navigation Hamburger Menu
       ========================================================================== */
    const hamburgerToggle = document.getElementById('hamburgerToggle');
    const navMenu = document.getElementById('navMenu');
    const menuLinks = document.querySelectorAll('.nav-menu a');

    const toggleMenu = () => {
        hamburgerToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        // Prevent background scrolling when menu is active on mobile
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    };

    hamburgerToggle.addEventListener('click', toggleMenu);

    // Close menu when clicking navigation links
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    /* ==========================================================================
       4. Menu Category Filtering
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.menu-filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active status from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active status to clicked button
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            menuItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');

                if (filterValue === 'all' || itemCategory === filterValue) {
                    item.classList.add('show');
                } else {
                    item.classList.remove('show');
                }
            });
        });
    });

    /* ==========================================================================
       5. Interactive Carousel Slider
       ========================================================================== */
    const track = document.getElementById('carouselTrack');
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('nextBtn');
    const prevButton = document.getElementById('prevBtn');
    const dotsNav = document.getElementById('carouselNav');
    const dots = Array.from(dotsNav.children);

    let slideWidth = slides[0].getBoundingClientRect().width;
    let currentSlideIndex = 0;
    let autoplayTimer = null;

    // Arrange slides side by side
    const setSlidePosition = () => {
        slideWidth = slides[0].getBoundingClientRect().width;
        slides.forEach((slide, index) => {
            slide.style.left = slideWidth * index + 'px';
        });
    };
    
    setSlidePosition();
    window.addEventListener('resize', () => {
        setSlidePosition();
        moveToSlide(track, currentSlideIndex);
    });

    const moveToSlide = (track, targetIndex) => {
        const targetSlide = slides[targetIndex];
        // Translate the track container
        track.style.transform = 'translateX(-' + targetSlide.style.left + ')';
        
        // Update slide indicator classes
        slides.forEach(slide => slide.classList.remove('current-slide'));
        targetSlide.classList.add('current-slide');
        
        // Update dots state
        dots.forEach(dot => dot.classList.remove('current-slide-indicator'));
        dots[targetIndex].classList.add('current-slide-indicator');
        
        currentSlideIndex = targetIndex;
    };

    // Next Button listener
    nextButton.addEventListener('click', () => {
        let nextIndex = currentSlideIndex + 1;
        if (nextIndex >= slides.length) nextIndex = 0; // Loop back to start
        moveToSlide(track, nextIndex);
        resetAutoplay();
    });

    // Previous Button listener
    prevButton.addEventListener('click', () => {
        let prevIndex = currentSlideIndex - 1;
        if (prevIndex < 0) prevIndex = slides.length - 1; // Loop to end
        moveToSlide(track, prevIndex);
        resetAutoplay();
    });

    // Dot indicators click listener
    dotsNav.addEventListener('click', e => {
        const targetDot = e.target.closest('button');
        if (!targetDot) return;

        const targetIndex = dots.indexOf(targetDot);
        moveToSlide(track, targetIndex);
        resetAutoplay();
    });

    // Touch / Swipe Navigation Support for Carousel
    let startX = 0;
    let endX = 0;

    track.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
        pauseAutoplay();
    }, { passive: true });

    track.addEventListener('touchend', e => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
        startAutoplay();
    }, { passive: true });

    // Drag support on desktops
    let isDragging = false;
    track.addEventListener('mousedown', e => {
        isDragging = true;
        startX = e.clientX;
        pauseAutoplay();
    });

    track.addEventListener('mouseup', e => {
        if (!isDragging) return;
        isDragging = false;
        endX = e.clientX;
        handleSwipe();
        startAutoplay();
    });

    track.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            startAutoplay();
        }
    });

    const handleSwipe = () => {
        const threshold = 50; // Minimum distance in pixels to count as swipe
        if (startX - endX > threshold) {
            // Swipe Left -> Next Slide
            let nextIndex = currentSlideIndex + 1;
            if (nextIndex >= slides.length) nextIndex = 0;
            moveToSlide(track, nextIndex);
        } else if (endX - startX > threshold) {
            // Swipe Right -> Prev Slide
            let prevIndex = currentSlideIndex - 1;
            if (prevIndex < 0) prevIndex = slides.length - 1;
            moveToSlide(track, prevIndex);
        }
    };

    // Autoplay implementation
    const startAutoplay = () => {
        autoplayTimer = setInterval(() => {
            let nextIndex = currentSlideIndex + 1;
            if (nextIndex >= slides.length) nextIndex = 0;
            moveToSlide(track, nextIndex);
        }, 5000); // Transitions every 5 seconds
    };

    const pauseAutoplay = () => {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    };

    const resetAutoplay = () => {
        pauseAutoplay();
        startAutoplay();
    };

    // Pause autoplay on mouse hover over the carousel
    const carouselContainer = document.querySelector('.carousel-container');
    carouselContainer.addEventListener('mouseenter', pauseAutoplay);
    carouselContainer.addEventListener('mouseleave', startAutoplay);

    startAutoplay();

    /* ==========================================================================
       6. Gallery Lightbox Modal
       ========================================================================== */
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    // Open lightbox when carousel image is clicked
    slides.forEach(slide => {
        const img = slide.querySelector('.carousel-img');
        const captionTitle = slide.querySelector('.slide-caption h3').textContent;
        const captionDesc = slide.querySelector('.slide-caption p').textContent;

        img.addEventListener('click', () => {
            lightboxModal.style.display = 'block';
            lightboxImg.src = img.src;
            lightboxCaption.innerHTML = `<strong>${captionTitle}</strong> - ${captionDesc}`;
            document.body.style.overflow = 'hidden'; // Stop background scrolling
            pauseAutoplay();
        });
    });

    // Close Lightbox
    const closeLightbox = () => {
        lightboxModal.style.display = 'none';
        document.body.style.overflow = '';
        startAutoplay();
    };

    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close lightbox on clicking outside the image
    lightboxModal.addEventListener('click', e => {
        if (e.target === lightboxModal) {
            closeLightbox();
        }
    });

    // ESC key closes lightbox
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && lightboxModal.style.display === 'block') {
            closeLightbox();
        }
    });

    /* ==========================================================================
       7. Booking Form Client-Side Validation
       ========================================================================== */
    const reservationForm = document.getElementById('reservationForm');
    const formFields = {
        name: document.getElementById('formName'),
        email: document.getElementById('formEmail'),
        phone: document.getElementById('formPhone'),
        guests: document.getElementById('formGuests'),
        date: document.getElementById('formDate'),
        time: document.getElementById('formTime'),
        message: document.getElementById('formMessage')
    };

    // Set minimum date selector value to today
    const today = new Date().toISOString().split('T')[0];
    formFields.date.setAttribute('min', today);

    // Dynamic field validation helpers
    const setError = (field, message) => {
        const parent = field.closest('.form-group');
        parent.classList.add('invalid');
        const errorSpan = parent.querySelector('.error-msg');
        if (errorSpan && message) {
            errorSpan.textContent = message;
        }
    };

    const clearError = (field) => {
        const parent = field.closest('.form-group');
        parent.classList.remove('invalid');
    };

    // Validation Regex pattern validations
    const validateEmail = (email) => {
        const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        return regex.test(String(email).toLowerCase().trim());
    };

    const validatePhone = (phone) => {
        // Simple numeric extractor
        const digits = phone.replace(/\D/g, '');
        return digits.length === 10;
    };

    // Individual field validators
    const validateField = (field) => {
        const value = field.value.trim();

        if (field === formFields.name) {
            if (value === '') {
                setError(field, 'Full Name is required');
                return false;
            }
            if (value.length < 2) {
                setError(field, 'Name must be at least 2 characters');
                return false;
            }
            clearError(field);
            return true;
        }

        if (field === formFields.email) {
            if (value === '') {
                setError(field, 'Email address is required');
                return false;
            }
            if (!validateEmail(value)) {
                setError(field, 'Please enter a valid email address');
                return false;
            }
            clearError(field);
            return true;
        }

        if (field === formFields.phone) {
            if (value === '') {
                setError(field, 'Phone number is required');
                return false;
            }
            if (!validatePhone(value)) {
                setError(field, 'Please enter a valid 10-digit phone number');
                return false;
            }
            clearError(field);
            return true;
        }

        if (field === formFields.guests) {
            if (value === '') {
                setError(field, 'Please select party size');
                return false;
            }
            clearError(field);
            return true;
        }

        if (field === formFields.date) {
            if (value === '') {
                setError(field, 'Please select a reservation date');
                return false;
            }
            const selectedDate = new Date(value);
            const currentDate = new Date();
            // Reset hours for clean date-only comparison
            currentDate.setHours(0,0,0,0);
            selectedDate.setHours(0,0,0,0);

            if (selectedDate < currentDate) {
                setError(field, 'Date cannot be in the past');
                return false;
            }
            clearError(field);
            return true;
        }

        if (field === formFields.time) {
            if (value === '') {
                setError(field, 'Please select a dining time');
                return false;
            }
            clearError(field);
            return true;
        }

        return true;
    };

    // Bind real-time blur/change listeners for inputs
    Object.values(formFields).forEach(field => {
        if (field && field !== formFields.message) {
            ['blur', 'change', 'input'].forEach(evt => {
                field.addEventListener(evt, () => {
                    // Only run dynamic validator if field has been interacted with or error already exists
                    if (field.value !== '' || field.closest('.form-group').classList.contains('invalid')) {
                        validateField(field);
                    }
                });
            });
        }
    });

    // Formatting phone input as user types
    formFields.phone.addEventListener('input', (e) => {
        let x = e.target.value.replace(/\D/g, '').match(/(\d{0,3})(\d{0,3})(\d{0,4})/);
        e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
    });

    /* ==========================================================================
       8. Success Confirmation Modal Box
       ========================================================================== */
    const successModal = document.getElementById('successModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalCloseAction = document.getElementById('modalCloseAction');
    const modalSummary = document.getElementById('modalSummary');

    const openSuccessModal = (details) => {
        // Dynamic formatting of details
        const formattedDate = new Date(details.date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Parse guests for singular/plural text
        const guestsText = details.guests === '1' ? '1 Guest' : `${details.guests} Guests`;
        
        // Convert 24h to 12h time
        const [hours, minutes] = details.time.split(':');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedTime = `${hours % 12 || 12}:${minutes} ${ampm}`;

        modalSummary.innerHTML = `
            <div><span>Name:</span> <span>${details.name}</span></div>
            <div><span>Party Size:</span> <span>${guestsText}</span></div>
            <div><span>Date:</span> <span>${formattedDate}</span></div>
            <div><span>Time:</span> <span>${formattedTime}</span></div>
            ${details.message ? `<div><span>Special Request:</span> <span>${details.message}</span></div>` : ''}
        `;

        successModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    };

    const closeSuccessModal = () => {
        successModal.classList.remove('show');
        document.body.style.overflow = '';
        reservationForm.reset();
    };

    modalCloseBtn.addEventListener('click', closeSuccessModal);
    modalCloseAction.addEventListener('click', closeSuccessModal);

    successModal.addEventListener('click', e => {
        if (e.target === successModal) {
            closeSuccessModal();
        }
    });

    // Submit Action Validation Trigger
    reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Run full fields check
        let isFormValid = true;
        Object.values(formFields).forEach(field => {
            if (field && field !== formFields.message) {
                const isFieldValid = validateField(field);
                if (!isFieldValid) {
                    isFormValid = false;
                }
            }
        });

        if (isFormValid) {
            // Form validated, capture payload
            const reservationDetails = {
                name: formFields.name.value,
                email: formFields.email.value,
                phone: formFields.phone.value,
                guests: formFields.guests.value,
                date: formFields.date.value,
                time: formFields.time.value,
                message: formFields.message.value
            };

            // Trigger success output
            openSuccessModal(reservationDetails);
        } else {
            // Focus on first invalid element
            const firstInvalid = document.querySelector('.form-group.invalid input, .form-group.invalid select');
            if (firstInvalid) firstInvalid.focus();
        }
    });
});
