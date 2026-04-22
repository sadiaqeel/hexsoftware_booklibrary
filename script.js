let books = JSON.parse(localStorage.getItem('myBooks')) || [];
let activeTab = 'all';
let activeCategory = 'All';

// Selectors
const bookGrid = document.getElementById('bookGrid');
const bookForm = document.getElementById('bookForm');
const modal = document.getElementById('modalOverlay');

// Filter Logic: Listen to Category Dropdown
document.getElementById('categoryFilter').addEventListener('change', (e) => {
    activeCategory = e.target.value;
    render();
});

// Filter Logic: Listen to Sidebar Tabs
document.querySelectorAll('.nav-link').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab');
        render();
    };
});

// Add Book
bookForm.onsubmit = (e) => {
    e.preventDefault();
    const newBook = {
        id: Date.now(),
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        category: document.getElementById('category').value,
        isBorrowed: false,
        isFav: false
    };
    books.push(newBook);
    updateData();
    closeModalFunc();
    bookForm.reset();
};

function render() {
    // Combine Filters
    const filtered = books.filter(book => {
        const matchesTab = (activeTab === 'all') || 
                           (activeTab === 'borrowed' && book.isBorrowed) || 
                           (activeTab === 'favorites' && book.isFav);
        
        const matchesCat = (activeCategory === 'All') || (book.category === activeCategory);
        
        return matchesTab && matchesCat;
    });

    bookGrid.innerHTML = '';
    filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:flex-start">
                <span class="category-tag">${book.category}</span>
                <button onclick="toggleFav(${book.id})" style="background:none; border:none; cursor:pointer; font-size:1.2rem">
                    ${book.isFav ? '❤️' : '🤍'}
                </button>
            </div>
            <h3 style="margin: 15px 0 5px 0">${book.title}</h3>
            <p style="color:var(--text-secondary); font-size:0.9rem">by ${book.author}</p>
            <div style="margin-top: 20px; display:flex; gap:10px">
                <button onclick="toggleBorrow(${book.id})" class="nav-link active" style="font-size:0.8rem; flex:1; text-align:center">
                    ${book.isBorrowed ? 'Return' : 'Borrow'}
                </button>
                <button onclick="deleteBook(${book.id})" style="background:none; border:none; color:#ff4b2b; cursor:pointer">🗑️</button>
            </div>
        `;
        bookGrid.appendChild(card);
    });
    document.getElementById('totalBooks').innerText = books.length;
}

// Helper Functions
function updateData() {
    localStorage.setItem('myBooks', JSON.stringify(books));
    render();
}

function toggleBorrow(id) {
    const book = books.find(b => b.id === id);
    book.isBorrowed = !book.isBorrowed;
    updateData();
}

function toggleFav(id) {
    const book = books.find(b => b.id === id);
    book.isFav = !book.isFav;
    updateData();
}

function deleteBook(id) {
    books = books.filter(b => b.id !== id);
    updateData();
}

// Modal Toggle
document.getElementById('openModal').onclick = () => modal.classList.add('active');
const closeModalFunc = () => modal.classList.remove('active');
document.getElementById('closeModal').onclick = closeModalFunc;

// Search Function
document.getElementById('searchInput').oninput = (e) => {
    const term = e.target.value.toLowerCase();
    const cards = document.querySelectorAll('.book-card');
    cards.forEach(card => {
        const title = card.querySelector('h3').innerText.toLowerCase();
        card.style.display = title.includes(term) ? 'block' : 'none';
    });
};

render(); // Initial load