const products = [
    {
        id: 1,
        name: "عسل برسيم",
        description: "خفيف وحلو وذهبي اللون. مثالي لتحلية الشاي والاستخدام اليومي.",
        price: 350,
        image: "images/clover_honey.png"
    },
    {
        id: 2,
        name: "عسل حبة البركة",
        description: "عسل داكن ممزوج بحبة البركة لتقوية المناعة بشكل فعال.",
        price: 450,
        image: "images/black_seed_honey.png"
    },
    {
        id: 3,
        name: "عسل جبلي",
        description: "عسل غني وكثيف مستخرج من الزهور البرية في المرتفعات.",
        price: 550,
        image: "images/mountain_honey.png"
    },
    {
        id: 4,
        name: "عسل موالح",
        description: "خفيف وحيوي مع نكهة حمضيات خفيفة. رائع للخبز والصلصات.",
        price: 300,
        image: "images/citrus_honey.png"
    },
    {
        id: 5,
        name: "عسل سدر جبلي أصلي",
        description: "من أجود وأنقى أنواع العسل المستخرج من أزهار شجرة السدر. يتميز بفوائده الصحية العظيمة ومذاقه الفاخر.",
        price: 850,
        image: "images/sidr_honey.png"
    },
    {
        id: 6,
        name: "عسل بالمكسرات",
        description: "خليط فاخر من العسل الطبيعي الصافي مع المكسرات المتنوعة كالجوز واللوز والكاجو. وجبة خفيفة لذيذة ومغذية.",
        price: 600,
        image: "images/nuts_honey.png"
    }
];

let cart = [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const cartIcon = document.getElementById('cart-icon');
const cartSidebar = document.getElementById('cart-sidebar');
const closeCartBtn = document.getElementById('close-cart');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('btn-checkout');

// Render Products
function renderProducts() {
    productGrid.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image" onerror="this.src='https://placehold.co/400x300/faedcd/d97706?text=Zahrat+Al-Bustan'">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-price">${product.price} EGP</div>
            <button class="add-to-cart" onclick="addToCart(${product.id})">إضافة إلى عربة التسوق</button>
        `;
        productGrid.appendChild(card);
    });
}

// Cart Functions
function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCart();
    
    // Open cart automatically when adding item
    if (!cartSidebar.classList.contains('active')) {
        toggleCart();
    }
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        updateCart();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    updateCart();
}

function updateCart() {
    // Update count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalItems;

    // Update items UI
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; margin-top:2rem; color:#666;">عربة التسوق فارغة.</p>';
    } else {
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://placehold.co/60x60/faedcd/d97706?text=Honey'">
                <div class="item-details">
                    <div class="item-title">${item.name}</div>
                    <div class="item-price">${item.price} EGP</div>
                    <div class="item-controls">
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash"></i></button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    // Update total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPrice.innerText = `${total} EGP`;
}

// Internal Checkout with Telegram
async function checkout() {
    if (cart.length === 0) {
        alert("سلة المشتريات فارغة!");
        return;
    }

    const name = document.getElementById('cust-name').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const notes = document.getElementById('cust-notes').value.trim() || 'لا يوجد';

    if (!name || !address || !phone) {
        alert("يرجى إدخال الاسم، العنوان، ورقم الهاتف.");
        return;
    }

    const checkoutBtn = document.getElementById('btn-checkout');
    checkoutBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الإرسال...';
    checkoutBtn.disabled = true;

    // Prepare order details for Telegram (Plain text to avoid parsing errors)
    let orderDetails = "🍯 طلب جديد من زهرة البستان! 🍯\n\n";
    orderDetails += `👤 الاسم: ${name}\n`;
    orderDetails += `📞 الهاتف: ${phone}\n`;
    orderDetails += `📍 العنوان: ${address}\n\n`;
    orderDetails += `🛒 المنتجات:\n`;
    
    cart.forEach(item => {
        orderDetails += `- ${item.name} (الكمية: ${item.quantity}) - ${item.price * item.quantity} جنيه\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    orderDetails += `\n💰 الإجمالي: ${total} جنيه\n`;
    orderDetails += `📝 ملاحظات: ${notes}\n`;

    // Telegram Bot Settings
    const botToken = "8486759592:AAEi-DVfmREN62fKZyxg4R7IVtuUNTG2bnQ"; // ضع التوكن هنا
    const chatId = "7302294102"; // ضع الآي دي هنا
    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

    try {
        const response = await fetch(telegramUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                chat_id: chatId,
                text: orderDetails
            })
        });

        if (response.ok) {
            // Show Success Modal
            document.getElementById('success-modal').classList.add('active');
            
            // Clear Cart
            cart = [];
            updateCart();
            
            // Clear Form
            document.getElementById('cust-name').value = '';
            document.getElementById('cust-address').value = '';
            document.getElementById('cust-phone').value = '';
            document.getElementById('cust-notes').value = '';
            
            // Close Sidebar
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        } else {
            const errData = await response.json();
            alert("رسالة الخطأ من تليجرام:\n" + errData.description + "\n\n(تأكد أنك ضغطت Start داخل البوت الخاص بك)");
        }
    } catch (error) {
        alert("تعذر الاتصال بالشبكة. يرجى التحقق من الإنترنت والمحاولة مرة أخرى.");
    } finally {
        checkoutBtn.innerHTML = '<i class="fa-solid fa-check"></i> تأكيد الطلب';
        checkoutBtn.disabled = false;
    }
}

function closeSuccessModal() {
    document.getElementById('success-modal').classList.remove('active');
}

// Event Listeners
cartIcon.addEventListener('click', toggleCart);
closeCartBtn.addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);
checkoutBtn.addEventListener('click', checkout);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCart();
});
