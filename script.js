document.addEventListener('DOMContentLoaded', function() {
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            e.preventDefault();
            const parent = this.parentElement;
            const menu = parent.querySelector('.dropdown-menu');
            
            document.querySelectorAll('.dropdown-menu').forEach(m => {
                if (m !== menu) m.classList.remove('active');
            });
            
            menu.classList.toggle('active');
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-dropdown')) {
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                menu.classList.remove('active');
            });
        }
    });

    initializeSmoothTransitions();
});

function toggleFAQ(button) {
    const faqItem = button.parentElement;
    const answer = faqItem.querySelector('.faq-answer');
    const icon = button.querySelector('.faq-icon');
    
    document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem) {
            item.querySelector('.faq-answer').classList.remove('active');
            item.querySelector('.faq-icon').classList.remove('rotated');
        }
    });

    answer.classList.toggle('active');
    icon.classList.toggle('rotated');
}

const productPrices = {
    'Antidote Gin': 2310,
    'Ice Tropez': 198,
    'Ice Tropez Zero': 198,
    'Custom': 0
};

function updateItemPrice(itemNumber) {
    const selectElement = document.getElementById(`item${itemNumber}`);
    const priceDisplay = document.getElementById(`price${itemNumber}`);
    
    if (selectElement.value) {
        const price = productPrices[selectElement.value] || 0;
        priceDisplay.textContent = '₱' + price.toFixed(2);
    } else {
        priceDisplay.textContent = '₱0.00';
    }
    
    calculateTotal();
}

function calculateTotal() {
    let subtotal = 0;
    
    const itemsContainer = document.getElementById('itemsContainer');
    const items = itemsContainer.querySelectorAll('.order-item');
    
    items.forEach((item, index) => {
        const itemNum = index + 1;
        const itemSelect = document.getElementById(`item${itemNum}`);
        const qtyInput = document.getElementById(`qty${itemNum}`);
        
        if (itemSelect && qtyInput && itemSelect.value && qtyInput.value) {
            const price = productPrices[itemSelect.value] || 0;
            const quantity = parseInt(qtyInput.value) || 0;
            subtotal += price * quantity;
        }
    });
    
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('tax').textContent = tax.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
}

function addMoreItems() {
    const container = document.getElementById('itemsContainer');
    const itemCount = container.children.length;
    const newItemNumber = itemCount + 1;
    
    const newItem = document.createElement('div');
    newItem.className = 'order-item';
    newItem.dataset.item = newItemNumber;
    newItem.innerHTML = `
        <div class="form-row">
            <div class="form-group flex-2">
                <label for="item${newItemNumber}">Item #${newItemNumber}</label>
                <select id="item${newItemNumber}" name="item${newItemNumber}" onchange="updateItemPrice(${newItemNumber})">
                    <option value="">-- Select Product --</option>
                    <option value="Antidote Gin">Antidote 17 Botanical & Spices (40% ABV)</option>
                    <option value="Antidote Gin">Antidote Citron de Corse (40% ABV)</option>
                    <option value="Antidote Gin">Antidote Orange de Corse (40% ABV)</option>
                    <option value="Antidote Gin">Antidote Style Méditerranéen (Rose) (40% ABV)</option>
                    <option value="Antidote Gin">Antidote Mountain Master (Herbal) (40% ABV)</option>
                    <option value="Ice Tropez">Ice Tropez Original (6.5% ABV)</option>
                    <option value="Ice Tropez">Ice Tropez Exotic (6.5% ABV)</option>
                    <option value="Ice Tropez Zero">Ice Tropez Zero (0% ABV)</option>
                    <option value="Custom">Custom Product</option>
                </select>
            </div>

            <div class="form-group">
                <label for="qty${newItemNumber}">Quantity</label>
                <input type="number" id="qty${newItemNumber}" name="qty${newItemNumber}" min="0" placeholder="0" onchange="calculateTotal()">
            </div>

            <div class="form-group">
                <label>Unit Price</label>
                <span class="price-display" id="price${newItemNumber}">₱0.00</span>
            </div>

            <button type="button" class="btn-remove" onclick="removeItem(this)" title="Remove this item">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    container.appendChild(newItem);
}

function removeItem(button) {
    const item = button.closest('.order-item');
    item.style.opacity = '0';
    setTimeout(() => {
        item.remove();
        calculateTotal();
    }, 300);
}

function handleFormSubmit(event) {
    event.preventDefault();
   
    if (!validateForm()) {
        return;
    }
    
    const formData = new FormData(document.getElementById('corporateForm'));
    const orderData = Object.fromEntries(formData);
    
    orderData.subtotal = document.getElementById('subtotal').textContent;
    orderData.tax = document.getElementById('tax').textContent;
    orderData.total = document.getElementById('total').textContent;
    
    sendOrderEmail(orderData);
    
    showSuccessMessage();
    
    setTimeout(() => {
        resetFormComplete();
    }, 2000);
}

function sendOrderEmail(orderData) {
    const emailSubject = `New Corporate Order from ${orderData.firstname} ${orderData.lastname}`;
    
    const emailBody = `
New Order Submission

CUSTOMER INFORMATION:
Name: ${orderData.firstname} ${orderData.lastname}
Email: ${orderData.email}
Phone: ${orderData.phone}

DELIVERY ADDRESS:
${orderData.address1}
${orderData.address2 ? orderData.address2 : ''}
${orderData.city}, ${orderData.state} ${orderData.zip}
${orderData.country}

ORDER DETAILS:
Item 1: ${orderData.item1 || 'None'} - Quantity: ${orderData.qty1 || 0}
Item 2: ${orderData.item2 || 'None'} - Quantity: ${orderData.qty2 || 0}
Item 3: ${orderData.item3 || 'None'} - Quantity: ${orderData.qty3 || 0}

Subtotal: ₱${orderData.subtotal}
Tax (12%): ₱${orderData.tax}
Total: ₱${orderData.total}

DELIVERY INSTRUCTIONS:
${orderData.delivery || 'None'}

ADDITIONAL COMMENTS:
${orderData.comments || 'None'}
    `;
    
    const mailtoLink = `mailto:bracamontehannahcelen@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    window.location.href = mailtoLink;
}

function validateForm() {
    let isValid = true;
    const errors = document.querySelectorAll('.form-error');
    errors.forEach(error => error.textContent = '');
    
    const requiredFields = ['firstname', 'lastname', 'email', 'phone', 'address1', 'city', 'state', 'zip', 'country', 'item1', 'terms'];
    
    requiredFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
            isValid = false;
            if (document.getElementById(fieldId + '-error')) {
                document.getElementById(fieldId + '-error').textContent = 'This field is required';
            }
        }
    });
    
    const email = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        isValid = false;
        document.getElementById('email-error').textContent = 'Please enter a valid email address';
    }
    
    const phone = document.getElementById('phone');
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    if (!phoneRegex.test(phone.value)) {
        isValid = false;
        document.getElementById('phone-error').textContent = 'Please enter a valid phone number';
    }
    
    return isValid;
}

function resetForm() {
    document.getElementById('corporateForm').reset();
    calculateTotal();
    document.querySelectorAll('.form-error').forEach(error => error.textContent = '');
}

function resetFormComplete() {
    resetForm();
    const container = document.getElementById('itemsContainer');
    container.innerHTML = `
        <div class="order-item" data-item="1">
            <div class="form-row">
                <div class="form-group flex-2">
                    <label for="item1">Item #1 <span class="required">*</span></label>
                    <select id="item1" name="item1" required onchange="updateItemPrice(1)">
                        <option value="">-- Select Product --</option>
                        <option value="Antidote Gin">Antidote 17 Botanical & Spices (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Citron de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Orange de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Style Méditerranéen (Rose) (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Mountain Master (Herbal) (40% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Original (6.5% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Exotic (6.5% ABV)</option>
                        <option value="Ice Tropez Zero">Ice Tropez Zero (0% ABV)</option>
                        <option value="Custom">Custom Product</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="qty1">Quantity <span class="required">*</span></label>
                    <input type="number" id="qty1" name="qty1" min="0" placeholder="0" onchange="calculateTotal()">
                </div>
                <div class="form-group">
                    <label>Unit Price</label>
                    <span class="price-display" id="price1">₱0.00</span>
                </div>
            </div>
        </div>
        <div class="order-item" data-item="2">
            <div class="form-row">
                <div class="form-group flex-2">
                    <label for="item2">Item #2</label>
                    <select id="item2" name="item2" onchange="updateItemPrice(2)">
                        <option value="">-- Select Product --</option>
                        <option value="Antidote Gin">Antidote 17 Botanical & Spices (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Citron de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Orange de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Style Méditerranéen (Rose) (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Mountain Master (Herbal) (40% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Original (6.5% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Exotic (6.5% ABV)</option>
                        <option value="Ice Tropez Zero">Ice Tropez Zero (0% ABV)</option>
                        <option value="Custom">Custom Product</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="qty2">Quantity</label>
                    <input type="number" id="qty2" name="qty2" min="0" placeholder="0" onchange="calculateTotal()">
                </div>
                <div class="form-group">
                    <label>Unit Price</label>
                    <span class="price-display" id="price2">₱0.00</span>
                </div>
            </div>
        </div>
        <div class="order-item" data-item="3">
            <div class="form-row">
                <div class="form-group flex-2">
                    <label for="item3">Item #3</label>
                    <select id="item3" name="item3" onchange="updateItemPrice(3)">
                        <option value="">-- Select Product --</option>
                        <option value="Antidote Gin">Antidote 17 Botanical & Spices (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Citron de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Orange de Corse (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Style Méditerranéen (Rose) (40% ABV)</option>
                        <option value="Antidote Gin">Antidote Mountain Master (Herbal) (40% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Original (6.5% ABV)</option>
                        <option value="Ice Tropez">Ice Tropez Exotic (6.5% ABV)</option>
                        <option value="Ice Tropez Zero">Ice Tropez Zero (0% ABV)</option>
                        <option value="Custom">Custom Product</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="qty3">Quantity</label>
                    <input type="number" id="qty3" name="qty3" min="0" placeholder="0" onchange="calculateTotal()">
                </div>
                <div class="form-group">
                    <label>Unit Price</label>
                    <span class="price-display" id="price3">₱0.00</span>
                </div>
            </div>
        </div>
    `;
}

function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.add('show');
}

function closeSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.classList.remove('show');
}

function initializeSmoothTransitions() {
    const links = document.querySelectorAll('a[href$=".html"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (this.getAttribute('target') || href.includes('://')) {
                return;
            }
            
            e.preventDefault();
            
            document.body.style.opacity = '0';
            document.body.style.transition = 'opacity 0.5s ease-out';
            
            setTimeout(() => {
                window.location.href = href;
            }, 500);
        });
    });
    
    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.5s ease-in';
        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    });
}

function initializeLightbox() {
    const galleryImages = document.querySelectorAll('[data-lightbox]');
    
    galleryImages.forEach(img => {
        img.addEventListener('click', function(e) {
            e.preventDefault();
            openLightbox(this.getAttribute('src'));
        });
    });
}

function openLightbox(src) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox active';
    lightbox.innerHTML = `
        <span class="lightbox-close" onclick="this.parentElement.remove()">&times;</span>
        <img src="${src}" alt="Enlarged image" class="lightbox-img">
    `;
    
    document.body.appendChild(lightbox);
    
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            lightbox.remove();
        }
    });
}

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.faq-item, .liquor-item, .form-section').forEach(element => {
    observer.observe(element);
});

function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'main.html';
    document.querySelectorAll('.nav-menu a').forEach(link => {
        if (link.getAttribute('href') === currentPage || 
            (currentPage === '' && link.getAttribute('href') === 'main.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

document.addEventListener('DOMContentLoaded', setActiveNavLink);

document.addEventListener('DOMContentLoaded', function() {
    const slider = document.querySelector('.slider');
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.querySelector('.prev');
    const nextBtn = document.querySelector('.next');
    const dots = document.querySelectorAll('.dot');
    const thumbnails = document.querySelectorAll('.thumbnail');
    
    let currentIndex = 0;
    const totalSlides = slides.length;
    
    function updateSlider(index) {
        if (index < 0) index = totalSlides - 1;
        if (index >= totalSlides) index = 0;
        
        slider.style.transform = `translateX(-${index * 100}%)`;
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
        
        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('active', i === index);
        });
        
        currentIndex = index;
    }
    
    function nextSlide() {
        updateSlider(currentIndex + 1);
    }
    
    function prevSlide() {
        updateSlider(currentIndex - 1);
    }
    
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => updateSlider(index));
    });
    
    thumbnails.forEach((thumb, index) => {
        thumb.addEventListener('click', () => updateSlider(index));
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    slider.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});
    
    slider.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchStartX - touchEndX > 50) {
            nextSlide(); 
        } else if (touchEndX - touchStartX > 50) {
            prevSlide(); 
        }
    }, {passive: true});
});