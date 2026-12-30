const $ = id => document.getElementById(id);

let items = JSON.parse(localStorage.getItem("items")) || [];
let budgets = JSON.parse(localStorage.getItem("budgets")) || [];

items = items.map(item => ({
    ...item,
    category: ["Pribadi", "Tim", "Logistik Tim"].includes(item.category)
        ? item.category
        : item.category === "Konsumsi"
            ? "Logistik Tim"
            : "Pribadi"
}));

budgets = budgets.map(item => ({
    ...item,
    category: item.category || "Keperluan Mendaki"
}));

function save() {
    localStorage.setItem("items", JSON.stringify(items));
    localStorage.setItem("budgets", JSON.stringify(budgets));
}

function money(value) {
    return "Rp" + value.toLocaleString("id-ID");
}

function addItem() {
    const name = $("itemName").value.trim();
    const category = $("category").value;

    if (!name) {
        alert("Masukkan nama barang terlebih dahulu!");
        return;
    }

    items.push({
        name,
        category,
        done: false
    });

    $("itemName").value = "";

    save();
    renderItems();
}

function toggleItem(index) {
    items[index].done = !items[index].done;

    save();
    renderItems();
}

function deleteItem(index) {
    items.splice(index, 1);

    save();
    renderItems();
}

function renderItems() {
    const list = $("checklist");
    list.innerHTML = "";

   const categories = [
    "Pakaian",
    "Kesehatan",
    "Kebersihan",
    "Bahan Masakan",
    "Alat Masak",
    "Barang Pribadi",
    "Logistik Pribadi"
];

function renderItems() {
    checklist.innerHTML = "";

    categories.forEach(category => {
        const categoryItems = items.filter(item => item.category === category);

        const section = document.createElement("div");
        section.className = "checklist-category";

        section.innerHTML = `
            <h3>${category}</h3>
            <div class="category-items"></div>
        `;

        const itemContainer = section.querySelector(".category-items");

        categoryItems.forEach(item => {
            const itemElement = document.createElement("div");
            itemElement.className = "checklist-item";

            itemElement.innerHTML = `
                <label>
                    <input type="checkbox" ${item.checked ? "checked" : ""}>
                    <span>${item.name}</span>
                </label>
                <button class="delete-btn">Hapus</button>
            `;

            itemElement.querySelector("input").addEventListener("change", event => {
                item.checked = event.target.checked;
                save();
                updateProgress();
            });

            itemElement.querySelector(".delete-btn").addEventListener("click", () => {
                items = items.filter(i => i.id !== item.id);
                save();
                renderItems();
                updateProgress();
            });

            itemContainer.appendChild(itemElement);
        });

        checklist.appendChild(section);
    });

    updateProgress();
}

    const titles = {
        "Pribadi": "🎒 Perlengkapan Pribadi",
        "Tim": "⛺ Perlengkapan Tim",
        "Logistik Tim": "🍱 Logistik Tim"
    };

    categories.forEach(category => {
        const filtered = items
            .map((item, index) => ({
                ...item,
                index
            }))
            .filter(item => item.category === category);

        const heading = document.createElement("h3");
        heading.textContent = titles[category];
        list.appendChild(heading);

        if (filtered.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "Belum ada barang.";
            empty.style.color = "#929b94";
            empty.style.fontSize = "13px";
            list.appendChild(empty);
        }

        filtered.forEach(item => {
            const row = document.createElement("div");

            row.className = "item" +
                (item.done ? " done" : "");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.done;

            checkbox.addEventListener("change", () => {
                toggleItem(item.index);
            });

            const name = document.createElement("span");
            name.textContent = item.name;

            const del = document.createElement("button");
            del.className = "delete";
            del.textContent = "Hapus";

            del.addEventListener("click", () => {
                deleteItem(item.index);
            });

            row.append(checkbox, name, del);
            list.appendChild(row);
        });
    });

    const done = items.filter(item => item.done).length;

    $("progressText").textContent =
        `${done} dari ${items.length} barang siap`;

    const percentage = items.length
        ? done / items.length * 100
        : 0;

    $("progressBar").style.width = percentage + "%";
}

function addBudget() {
    const name = $("budgetName").value.trim();
    const category = $("budgetCategory").value;
    const price = Number($("price").value);
    const quantity = Number($("quantity").value);

    if (
        !name ||
        $("price").value === "" ||
        price < 0 ||
        !Number.isSafeInteger(price) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
    ) {
        alert("Periksa nama barang, harga, dan jumlah!");
        return;
    }

    budgets.push({
        name,
        category,
        price,
        quantity
    });

    $("budgetName").value = "";
    $("price").value = "";
    $("quantity").value = 1;

    save();
    renderBudget();
}

function deleteBudget(index) {
    budgets.splice(index, 1);

    save();
    renderBudget();
}

function renderBudget() {
    const list = $("budgetList");
    list.innerHTML = "";

    let mountain = 0;
    let logistic = 0;
    let rental = 0;

    budgets.forEach((item, index) => {
        const subtotal = item.price * item.quantity;

        if (item.category === "Keperluan Mendaki") {
            mountain += subtotal;
        }

        if (item.category === "Logistik") {
            logistic += subtotal;
        }

        if (item.category === "Sewa") {
            rental += subtotal;
        }

        const row = document.createElement("tr");

        const values = [
            item.name,
            item.category,
            money(item.price),
            item.quantity,
            money(subtotal)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const action = document.createElement("td");

        const del = document.createElement("button");
        del.textContent = "×";
        del.className = "delete";

        del.addEventListener("click", () => {
            deleteBudget(index);
        });

        action.appendChild(del);
        row.appendChild(action);
        list.appendChild(row);
    });

    const total = mountain + logistic + rental;
    const target = Number($("target").value) || 0;

    $("mountainTotal").textContent = money(mountain);
    $("logisticTotal").textContent = money(logistic);
    $("rentalTotal").textContent = money(rental);

    $("totalView").textContent = money(total);
    $("remainingView").textContent = money(target - total);

    $("remainingView").style.color =
        target > 0 && total > target
            ? "#c0392b"
            : "#315d46";
}

const tripFields = [
    "mountain",
    "date",
    "duration",
    "companions"
];

tripFields.forEach(id => {
    const saved = localStorage.getItem("trip_" + id);

    if (saved) {
        $(id).value = saved;
    }

    $(id).addEventListener("input", () => {
        localStorage.setItem("trip_" + id, $(id).value);
    });
});

const savedTarget = localStorage.getItem("target");

if (savedTarget !== null) {
    $("target").value = savedTarget;
}

$("target").addEventListener("input", () => {
    localStorage.setItem("target", $("target").value);
    renderBudget();
});

$("addItemBtn").addEventListener("click", addItem);
$("addBudgetBtn").addEventListener("click", addBudget);

save();
renderItems();
renderBudget();