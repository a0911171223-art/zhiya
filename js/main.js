document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');

    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }

    // Header Scroll Effect
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Smooth Scroll for Header Links
    const navLinks = document.querySelectorAll('.main-nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    // Close mobile menu if open
                    if (mainNav.classList.contains('active')) {
                        mainNav.classList.remove('active');
                        mobileMenuToggle.classList.remove('active');
                    }
                }
            }
        });
    });

    // Simple Scroll Animation for Fade-in
    const observerOptions = {
        root: null,
        rootMargin: '-50px 0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Cart Sidebar Toggle
    const cartBtn = document.querySelector('.cart-btn');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartClose = document.getElementById('cart-close');

    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // Cart Data - 從 localStorage 載入
    let cart = JSON.parse(localStorage.getItem('zhiya_cart') || '[]');

    function updateCartUI() {
        const cartBody = document.getElementById('cart-body');
        const cartFooter = document.getElementById('cart-footer');
        const cartCount = document.querySelector('.cart-count');
        const cartTotalPrice = document.getElementById('cart-total-price');

        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

        if (cartCount) cartCount.textContent = totalItems;

        if (cart.length === 0) {
            cartBody.innerHTML = `
                <div class="cart-empty">
                    <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                    <p>購物車是空的</p>
                    <a href="#new-arrivals" class="btn btn-primary cart-shop-btn">開始選購</a>
                </div>`;
            cartFooter.style.display = 'none';
        } else {
            cartBody.innerHTML = cart.map((item, index) => {
                const colorMap = {
                    '深藍': '#1a2744',
                    '乳白': '#f5f0e6',
                    '深綠': '#2d4a3e'
                };
                const bgColor = colorMap[item.color] || 'var(--color-sand)';
                return `
                <div class="cart-item">
                    <div class="cart-item-img" style="background-color: ${bgColor}"></div>
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-variant">${item.color ? '顏色：' + item.color : ''}${item.variant ? ' / ' + item.variant : ''}</div>
                        <div class="cart-item-bottom">
                            <div class="cart-item-qty">
                                <button class="cart-qty-btn" data-action="minus" data-index="${index}">−</button>
                                <span class="cart-qty-num">${item.qty}</span>
                                <button class="cart-qty-btn" data-action="plus" data-index="${index}">+</button>
                            </div>
                            <div class="cart-item-price">NT$${(item.price * item.qty).toLocaleString()}</div>
                        </div>
                    </div>
                    <button class="cart-item-remove" data-index="${index}" aria-label="移除商品">
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>`;
            }).join('');
            cartFooter.style.display = 'block';
            cartTotalPrice.textContent = `NT$${totalPrice.toLocaleString()}`;

            cartBody.querySelectorAll('.cart-qty-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    const index = parseInt(this.dataset.index);
                    const action = this.dataset.action;
                    if (action === 'plus') {
                        cart[index].qty++;
                    } else if (action === 'minus') {
                        cart[index].qty--;
                        if (cart[index].qty <= 0) cart.splice(index, 1);
                    }
                    updateCartUI();
                });
            });

            cartBody.querySelectorAll('.cart-item-remove').forEach(btn => {
                btn.addEventListener('click', function () {
                    const index = parseInt(this.dataset.index);
                    cart.splice(index, 1);
                    updateCartUI();
                });
            });
        }

        // 儲存購物車到 localStorage
        localStorage.setItem('zhiya_cart', JSON.stringify(cart));
    }

    // Add to cart function (global)
    window.addToCart = function (product) {
        const existing = cart.find(item => 
            item.name === product.name && 
            item.color === product.color && 
            item.variant === product.variant
        );
        if (existing) {
            existing.qty++;
        } else {
            cart.push({ ...product, qty: 1 });
        }
        updateCartUI();
        openCart();
    };

    // Color button selection
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const container = this.closest('.color-options');
            container.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const label = this.closest('.product-info').querySelector('.selected-color');
            if (label) label.textContent = this.dataset.color;
        });
    });

    // Gender button selection
    document.querySelectorAll('.gender-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const container = this.closest('.gender-options');
            container.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Add to cart button click
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            const item = this.closest('.season-item');
            const selectedColor = item.querySelector('.selected-color');
            const activeGender = item.querySelector('.gender-btn.active');
            const product = {
                name: this.dataset.name,
                price: parseInt(this.dataset.price),
                color: selectedColor ? selectedColor.textContent : '',
                variant: activeGender ? activeGender.dataset.gender : ''
            };
            window.addToCart(product);
        });
    });

    // Checkout button - redirect to checkout page
    const checkoutBtn = document.querySelector('.cart-checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            window.location.href = 'checkout.html';
        });
    }

    // Apply fade-in animation to sections
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(section);
    });
});