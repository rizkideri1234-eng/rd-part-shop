
/* =====================================
   RD PART SHOP - JAVASCRIPT
===================================== */

const productList = document.getElementById("productList");
const productForm = document.getElementById("productForm");
const message = document.getElementById("message");

const searchInput = document.getElementById("searchProduct");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");

const filterButtons = document.querySelectorAll(".filter-btn");
const categoryCards = document.querySelectorAll(".category-card");

const productCount = document.getElementById("productCount");

const STORAGE_KEY = "rd_part_shop_products";

let selectedCategory = "Semua";
let selectedImage = "";

/* DATA AWAL */

const sampleProducts = [
    {
        id: 1,
        name: "Handle Rem CNC",
        category: "Part Motor",
        price: 175000,
        description: "Handle rem aftermarket berkualitas.",
        image: "images/handle-rem.jpg"
    },
    {
        id: 2,
        name: "Cover Carbon",
        category: "Aksesori",
        price: 350000,
        description: "Komponen untuk merubah tampilan menjadi lebih elegan.",
        image: "images/cover-carbon.jpg"
    },
    {
        id: 3,
        name: "Lampu LED Motor",
        category: "Kelistrikan",
        price: 200000,
        description: "Lampu LED dengan pencahayaan optimal.",
        image: "images/lampu-led.jpg"
    },
    {
        id: 4,
        name: "Spion Motor Sport",
        category: "Aksesori",
        price: 125000,
        description: "Spion motor model sporty.",
        image: "images/spion.jpg"
    }
];

/* PENYIMPANAN DATA */

function loadProducts() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Gagal membaca data:", error);
    }

    return [...sampleProducts];
}

let products = loadProducts();

function saveProducts() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(products)
        );

        return true;
    } catch (error) {
        console.error("Gagal menyimpan data:", error);
        return false;
    }
}

/* FORMAT HARGA */

function formatRupiah(price) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(price);
}

/* KOMPRESI FOTO */

function compressImage(file) {
    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onerror = () => reject(
            new Error("Foto gagal dibaca.")
        );

        reader.onload = event => {

            const image = new Image();

            image.onerror = () => reject(
                new Error("Format gambar tidak valid.")
            );

            image.onload = () => {

                const canvas = document.createElement("canvas");

                const maxWidth = 900;
                const maxHeight = 900;

                let width = image.width;
                let height = image.height;

                const ratio = Math.min(
                    maxWidth / width,
                    maxHeight / height,
                    1
                );

                width = Math.round(width * ratio);
                height = Math.round(height * ratio);

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.drawImage(
                    image,
                    0,
                    0,
                    width,
                    height
                );

                resolve(
                    canvas.toDataURL("image/jpeg", 0.75)
                );
            };

            image.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });
}

/* PILIH FOTO */

imageInput.addEventListener("change", async function() {

    const file = this.files[0];

    selectedImage = "";

    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Gunakan foto JPG, PNG, atau WEBP.");
        this.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran foto maksimal 2 MB.");
        this.value = "";
        return;
    }

    try {

        selectedImage = await compressImage(file);

        imagePreview.src = selectedImage;
        imagePreview.hidden = false;

    } catch (error) {

        alert(error.message);
        this.value = "";

    }

});

/* TAMPILKAN PRODUK */

function renderProducts(data) {

    productList.innerHTML = "";

    productCount.textContent = `${data.length} Produk`;

    if (data.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";
        empty.textContent = "Produk tidak ditemukan.";

        productList.appendChild(empty);

        return;
    }

    data.forEach(product => {

        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");

        image.className = "product-image";
        image.alt = product.name;

        image.src = product.image ||
            "https://placehold.co/500x350/151D2B/00BFFF?text=RD+PART+SHOP";

        image.loading = "lazy";

        image.onerror = function() {
            this.onerror = null;
            this.src = "https://placehold.co/500x350/151D2B/00BFFF?text=RD+PART+SHOP";
        };

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = formatRupiah(product.price);

        const description = document.createElement("p");
        description.className = "description";
        description.textContent = product.description || "-";

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "Hapus Produk";

        deleteButton.addEventListener("click", () => {
            deleteProduct(product.id);
        });

        info.append(
            name,
            category,
            price,
            description,
            deleteButton
        );

        card.append(image, info);

        productList.appendChild(card);

    });

}

/* PENCARIAN DAN FILTER */

function filterProducts() {

    const keyword = searchInput.value.toLowerCase().trim();

    const filtered = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(keyword) ||
            product.category.toLowerCase().includes(keyword);

        const matchesCategory =
            selectedCategory === "Semua" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    renderProducts(filtered);

}

searchInput.addEventListener("input", filterProducts);

/* FILTER BUTTON */

function selectCategory(category) {

    selectedCategory = category;

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === category
        );

    });

    searchInput.value = "";

    filterProducts();

}

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        selectCategory(button.dataset.category);

    });

});

/* KATEGORI CARD */

categoryCards.forEach(card => {

    card.addEventListener("click", () => {

        selectCategory(card.dataset.category);

        document.getElementById("produk").scrollIntoView({
            behavior: "smooth"
        });

    });

});

/* TAMBAH PRODUK */

productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();

    const category = document.getElementById("category").value;

    const price = Number(
        document.getElementById("price").value
    );

    const description = document.getElementById("description")
        .value.trim();

    if (!name || !category || !Number.isSafeInteger(price) || price <= 0) {

        message.textContent = "Periksa kembali data produk.";

        return;

    }

    const product = {

        id: Date.now(),
        name,
        category,
        price,
        description,
        image: selectedImage

    };

    const oldProducts = [...products];

    products.push(product);

    if (!saveProducts()) {

        products = oldProducts;

        message.textContent =
            "Penyimpanan penuh. Kurangi foto atau jumlah produk.";

        return;

    }

    productForm.reset();

    selectedImage = "";

    imagePreview.hidden = true;
    imagePreview.removeAttribute("src");

    selectedCategory = "Semua";

    searchInput.value = "";

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === "Semua"
        );

    });

    filterProducts();

    message.textContent = "Produk berhasil ditambahkan!";

    document.getElementById("produk").scrollIntoView({
        behavior: "smooth"
    });

});

/* HAPUS PRODUK */

function deleteProduct(id) {

    const confirmation = confirm(
        "Apakah kamu yakin ingin menghapus produk ini?"
    );

    if (!confirmation) return;

    const oldProducts = [...products];

    products = products.filter(product => product.id !== id);

    if (!saveProducts()) {

        products = oldProducts;

        alert("Gagal menyimpan perubahan.");

        return;

    }

    filterProducts();

    message.textContent = "Produk berhasil dihapus.";

}

/* INISIALISASI */

renderProducts(products);
