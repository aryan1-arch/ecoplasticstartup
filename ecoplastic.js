// =====================================
// 1. DATA
// =====================================

// Ready-made products shown to everyone
const samples = [
    { id:1, name:"Used PET Plastic Bottles", type:"PET",   qty:100, price:18, city:"Bhopal",    phone:"9876543210", image:"used pet plastics.jpg",      desc:"Clean and sorted PET plastic bottles available for recycling." },
    { id:2, name:"HDPE Plastic Containers",  type:"HDPE",  qty:75,  price:30, city:"Indore",    phone:"9876543211", image:"HDPE.jpg",                   desc:"Reusable HDPE containers suitable for recycling." },
    { id:3, name:"Plastic Scrap Material",   type:"Mixed", qty:200, price:15, city:"Delhi",     phone:"9876543212", image:"plastic scrap material.jpg", desc:"Mixed plastic scrap collected from packaging waste." },
    { id:4, name:"LDPE Plastic Bags",        type:"LDPE",  qty:50,  price:22, city:"Jalandhar", phone:"9876543213", image:"https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=600", desc:"Collected LDPE plastic bags available in bulk." },
    { id:5, name:"PP Plastic Scrap",         type:"PP",    qty:150, price:25, city:"Jaipur",    phone:"9876543214", image:"plastic scrap.jpg",          desc:"Polypropylene plastic scrap for recycling purposes." },
    { id:6, name:"Recyclable Plastic Bottles", type:"PET", qty:80,  price:20, city:"Mumbai",    phone:"9876543215", image:"recyclable.jpg",             desc:"Bottles collected and stored for recycling." }
];

// Data saved in the browser (localStorage keeps it after refresh)
let saved = JSON.parse(localStorage.ecoProducts || "[]");     // products added by the user
let wishlist = JSON.parse(localStorage.ecoWishlist || "[]");  // ids of hearted products

// What the grid is showing right now: "all", "wishlist" or "mine"
let view = "all";


// =====================================
// 2. HELPER FUNCTIONS
// =====================================

// Short name for document.getElementById
function $(id) {
    return document.getElementById(id);
}

// Makes text safe before putting it inside HTML
// (stops users from typing HTML or scripts into the form)
function esc(text) {
    return String(text).replace(/[&<>"']/g, character => "&#" + character.charCodeAt(0) + ";");
}

// Saves the wishlist and listings in the browser and updates the heart counter
function store() {
    localStorage.ecoProducts = JSON.stringify(saved);
    localStorage.ecoWishlist = JSON.stringify(wishlist);
    $("wishlistCount").textContent = wishlist.length;
}


// =====================================
// 3. SHOW PRODUCTS
// =====================================

// Step 1: choose which products to show
function getProducts() {

    const allProducts = [...samples, ...saved];

    if (view === "wishlist") {
        return allProducts.filter(product => wishlist.includes(product.id));
    }

    if (view === "mine") {
        return [...saved];
    }

    // normal view: apply the search box and the category filter
    const searchText = $("search").value.toLowerCase();
    const category = $("category").value;

    return allProducts.filter(product => {

        const categoryMatch = category === "All" || product.type === category;

        const searchMatch = (product.name + product.city + product.type + product.desc)
            .toLowerCase()
            .includes(searchText);

        return categoryMatch && searchMatch;

    });

}

// Step 2: sort the products
function sortProducts(list) {

    const sortValue = $("sort").value;

    if (sortValue === "low") {
        list.sort((a, b) => a.price - b.price);
    }
    else if (sortValue === "high") {
        list.sort((a, b) => b.price - a.price);
    }
    else {
        list.sort((a, b) => b.id - a.id);   // newest first (id = time it was created)
    }

    return list;

}

// Step 3: build the HTML of one product card
function makeCard(product) {

    // WhatsApp chat link with a ready-made message
    const message = "Hello, I am interested in your " + product.name + " on Eco-Plastic.";
    const whatsappLink = "https://wa.me/91" + product.phone + "?text=" + encodeURIComponent(message);

    // In "My Listings" show a Delete button, otherwise a Contact button
    let button;

    if (view === "mine") {
        button = `<button class="btn outline" onclick="deleteListing(${product.id})">Delete listing</button>`;
    }
    else {
        button = `<a class="btn" href="${esc(whatsappLink)}" target="_blank">Contact seller</a>`;
    }

    // Filled heart if the product is in the wishlist
    const heart = wishlist.includes(product.id) ? "♥" : "♡";

    return `
        <div class="card">

            <div class="card-image">
                <img src="${esc(product.image)}" alt="${esc(product.name)}"
                     onerror="this.onerror=null; this.src='https://placehold.co/600x400?text=Image+Not+Available'">
                <span class="tag">${esc(product.type)}</span>
                <button class="heart" onclick="toggleWishlist(${product.id})">${heart}</button>
            </div>

            <div class="card-body">
                <h3>${esc(product.name)}</h3>
                <div class="price">₹${Number(product.price)} <small>/ kg</small></div>
                <p>${Number(product.qty)} kg · ${esc(product.city)}</p>
                <p>${esc(product.desc)}</p>
                ${button}
            </div>

        </div>
    `;

}

// Step 4: put everything on the page
function show() {

    const list = sortProducts(getProducts());

    // text above the cards
    if (view === "wishlist") {
        $("status").textContent = "My Wishlist: " + list.length;
    }
    else if (view === "mine") {
        $("status").textContent = "My Listings: " + list.length;
    }
    else {
        $("status").textContent = "Showing " + list.length + " products";
    }

    // message when there is nothing to show
    if (list.length === 0) {

        let message = "No listings found. Try a different search.";

        if (view === "wishlist") message = "Your wishlist is empty. Tap ♡ on a product to save it.";
        if (view === "mine") message = "You haven't listed any products yet.";

        $("grid").innerHTML = `<div class="empty">${message}</div>`;
        return;

    }

    // turn every product into a card and join them together
    $("grid").innerHTML = list.map(makeCard).join("");

}

// Change the view, refresh the cards and scroll down to them
function go(newView) {
    view = newView;
    show();
    $("buy").scrollIntoView({ behavior: "smooth" });
}


// =====================================
// 4. SEARCH, FILTERS AND NAVBAR BUTTONS
// =====================================

// Typing in the search box or changing the category shows the normal view again
function searchAgain() {
    view = "all";
    show();
}

$("search").addEventListener("input", searchAgain);
$("category").addEventListener("input", searchAgain);
$("sort").addEventListener("input", show);

// Magnifying glass button
$("searchBtn").addEventListener("click", () => go("all"));

// Pressing Enter inside the search box
$("search").addEventListener("keydown", event => {
    if (event.key === "Enter") go("all");
});

// Heart button in the navbar
$("wishlistBtn").addEventListener("click", () => go("wishlist"));

// My Listings button in the navbar
$("cartBtn").addEventListener("click", () => go("mine"));


// =====================================
// 5. WISHLIST AND DELETE
// =====================================

// Add or remove a product from the wishlist
function toggleWishlist(id) {

    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);   // remove
    }
    else {
        wishlist.push(id);                                 // add
    }

    store();
    show();

}

// Delete one of the user's own listings
function deleteListing(id) {

    if (!confirm("Are you sure you want to delete this listing?")) return;

    saved = saved.filter(product => product.id !== id);
    wishlist = wishlist.filter(item => item !== id);

    store();
    show();

}


// =====================================
// 6. SELL FORM
// =====================================

// Shrinks the chosen photo so it fits in the browser storage
async function shrinkImage(file) {

    const img = await createImageBitmap(file);

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 800 / img.width);   // maximum width 800px

    canvas.width = img.width * scale;
    canvas.height = img.height * scale;

    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

    // returns the picture as text (a "data URL") that can be saved
    return canvas.toDataURL("image/jpeg", 0.7);

}

// Runs when the "Publish listing" button is pressed
$("sellForm").addEventListener("submit", async event => {

    event.preventDefault();   // stops the page from reloading

    const file = $("image").files[0];

    if (file.size > 5 * 1024 * 1024) {
        alert("Image must be smaller than 5 MB.");
        return;
    }

    try {

        const image = await shrinkImage(file);

        saved.push({
            id: Date.now(),
            name: $("name").value.trim(),
            type: $("type").value,
            qty: $("qty").value,
            price: $("price").value,
            city: $("city").value.trim(),
            phone: $("phone").value,
            desc: $("desc").value.trim(),
            image: image
        });

        store();
        event.target.reset();   // clears the form
        go("all");
        alert("Your listing has been published.");

    }
    catch (error) {

        // saving failed (browser storage is probably full), so undo
        saved = JSON.parse(localStorage.ecoProducts || "[]");
        alert("Could not publish. Try a smaller image.");

    }

});


// =====================================
// 7. START THE PAGE
// =====================================

$("year").textContent = new Date().getFullYear();

store();   // shows the wishlist count
show();    // shows the products