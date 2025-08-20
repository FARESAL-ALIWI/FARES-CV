// Admin Dashboard Script
const dataManager = window.cvDataManager;
let currentEditItemId = null;
let currentSection = null;

// Utility functions for toasts
function showToast(message, type) {
    const toast = document.getElementById(`${type}-toast`);
    const msgElement = document.getElementById(`${type}-message`);
    msgElement.textContent = message;
    toast.classList.add("active");
    setTimeout(() => {
        toast.classList.remove("active");
    }, 3000);
}

function showSuccessToast(message) {
    showToast(message, "success");
}

function showErrorToast(message) {
    showToast(message, "error");
}

// Modal functions
function showAddModal(section) {
    currentSection = section;
    currentEditItemId = null;
    document.getElementById("modal-title").textContent = `Add ${section.replace(/s$/, "").replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}`;
    populateModalFields(section);
    document.getElementById("modal-form").reset();
    document.getElementById("modal-overlay").classList.add("active");
}

function showEditModal(section, itemId) {
    currentSection = section;
    currentEditItemId = itemId;
    document.getElementById("modal-title").textContent = `Edit ${section.replace(/s$/, "").replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}`;
    populateModalFields(section, itemId);
    document.getElementById("modal-overlay").classList.add("active");
}

function closeModal() {
    document.getElementById("modal-overlay").classList.remove("active");
    document.getElementById("modal-form").reset();
    currentEditItemId = null;
    currentSection = null;
}

function populateModalFields(section, itemId = null) {
    const modalFields = document.getElementById("modal-fields");
    modalFields.innerHTML = ""; // Clear previous fields

    let fields = [];
    let itemData = {};

    if (itemId) {
        const data = dataManager.getData();
        itemData = data[section].find(item => item.id === itemId);
    }

    switch (section) {
        case "skills":
            fields = [
                { id: "skill_name", label: "Skill Name", type: "text", required: true },
                { id: "proficiency", label: "Proficiency (0-100)", type: "number", min: 0, max: 100 },
                { id: "category", label: "Category", type: "text", placeholder: "e.g., Technical Skills, Personal Skills" }
            ];
            break;
        case "projects":
            fields = [
                { id: "project_name", label: "Project Name", type: "text", required: true },
                { id: "client", label: "Client", type: "text" },
                { id: "status", label: "Status", type: "select", options: ["Completed", "In Progress", "Planned"] },
                { id: "technology", label: "Technology (comma-separated)", type: "text" },
                { id: "result", label: "Result", type: "textarea" }
            ];
            break;
        case "experience":
            fields = [
                { id: "company", label: "Company", type: "text", required: true },
                { id: "role", label: "Role", type: "text", required: true },
                { id: "period", label: "Period (e.g., 2020 - Present)", type: "text", required: true },
                { id: "technologies", label: "Technologies (comma-separated)", type: "text" }
            ];
            break;
        default:
            break;
    }

    fields.forEach(field => {
        const div = document.createElement("div");
        div.className = "form-group";

        const label = document.createElement("label");
        label.htmlFor = field.id;
        label.textContent = field.label + (field.required ? " *" : "");
        div.appendChild(label);

        let inputElement;
        if (field.type === "textarea") {
            inputElement = document.createElement("textarea");
            inputElement.rows = 3;
        } else if (field.type === "select") {
            inputElement = document.createElement("select");
            field.options.forEach(optionText => {
                const option = document.createElement("option");
                option.value = optionText;
                option.textContent = optionText;
                inputElement.appendChild(option);
            });
        } else {
            inputElement = document.createElement("input");
            inputElement.type = field.type;
            if (field.min !== undefined) inputElement.min = field.min;
            if (field.max !== undefined) inputElement.max = field.max;
        }

        inputElement.id = field.id;
        inputElement.name = field.id;
        inputElement.required = field.required || false;
        if (field.placeholder) inputElement.placeholder = field.placeholder;
        
        if (itemId && itemData[field.id] !== undefined) {
            inputElement.value = itemData[field.id];
        }

        div.appendChild(inputElement);
        modalFields.appendChild(div);
    });
}

// Handle form submissions
document.getElementById("personal-info-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const personalInfo = Object.fromEntries(formData.entries());
    dataManager.updatePersonalInfo(personalInfo);
    showSuccessToast("Personal information saved!");
});

document.getElementById("kpis-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const kpis = Object.fromEntries(formData.entries());
    // Convert numbers
    kpis.projects = parseInt(kpis.projects);
    kpis.experience_years = parseInt(kpis.experience_years);
    kpis.satisfaction_rate = parseInt(kpis.satisfaction_rate);
    dataManager.updateKPIs(kpis);
    showSuccessToast("KPIs saved!");
});

document.getElementById("notes-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const notes = formData.get("notes_content");
    dataManager.updateNotes(notes);
    showSuccessToast("Notes saved!");
});

document.getElementById("modal-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const newItem = Object.fromEntries(formData.entries());

    // Convert proficiency to number for skills
    if (currentSection === "skills" && newItem.proficiency) {
        newItem.proficiency = parseInt(newItem.proficiency);
    }

    if (currentEditItemId) {
        dataManager.updateItem(currentSection, currentEditItemId, newItem);
        showSuccessToast("Item updated successfully!");
    } else {
        dataManager.addItem(currentSection, newItem);
        showSuccessToast("Item added successfully!");
    }
    closeModal();
    renderSectionList(currentSection); // Re-render the list to show changes
});

// Render functions for lists
function renderSectionList(section) {
    const container = document.getElementById(`${section}-list`);
    container.innerHTML = "";
    const data = dataManager.getData();
    const items = data[section];

    if (!items || items.length === 0) {
        container.innerHTML = `<p class="no-items">No ${section.replace(/_/g, " ")} added yet. Click "Add ${section.replace(/s$/, "").replace(/_/g, " ")}" to add one.</p>`;
        return;
    }

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";
        
        let title = "";
        let subtitle = "";

        switch (section) {
            case "skills":
                title = item.skill_name;
                subtitle = item.category ? `${item.category} - ${item.proficiency || 0}%` : `${item.proficiency || 0}%`;
                break;
            case "projects":
                title = item.project_name;
                subtitle = `${item.client || ""} - ${item.status || ""}`;
                break;
            case "experience":
                title = item.role;
                subtitle = `${item.company || ""} - ${item.period || ""}`;
                break;
            default:
                title = item.name || item.title || "";
                subtitle = item.description || "";
                break;
        }

        card.innerHTML = `
            <div class="item-details">
                <div class="item-title">${title}</div>
                <div class="item-subtitle">${subtitle}</div>
            </div>
            <div class="item-actions">
                <button class="btn-edit" onclick="showEditModal(\'${section}\', \'${item.id}\')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete" onclick="deleteItem(\'${section}\', \'${item.id}\')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function deleteItem(section, itemId) {
    if (confirm(`Are you sure you want to delete this ${section.replace(/s$/, "").replace(/_/g, " ")}?`)) {
        dataManager.deleteItem(section, itemId);
        showSuccessToast("Item deleted successfully!");
        renderSectionList(section);
    }
}

// Initial load of data into forms and lists
function loadDashboardData() {
    const data = dataManager.getData();

    // Personal Info
    for (const key in data.personal_info) {
        const input = document.getElementById(key);
        if (input) input.value = data.personal_info[key];
    }

    // KPIs
    for (const key in data.kpis) {
        const input = document.getElementById(`kpi_${key}`);
        if (input) input.value = data.kpis[key];
    }

    // Notes
    document.getElementById("notes_content").value = data.notes;

    // Render lists
    renderSectionList("skills");
    renderSectionList("projects");
    renderSectionList("experience");
}

// Navigation
document.querySelectorAll(".sidebar-nav .nav-item").forEach(item => {
    item.addEventListener("click", function(e) {
        e.preventDefault();
        document.querySelectorAll(".sidebar-nav .nav-item").forEach(nav => nav.classList.remove("active"));
        this.classList.add("active");

        const targetSectionId = this.getAttribute("data-section") + "-section";
        document.querySelectorAll(".main-content .content-section").forEach(section => {
            section.classList.remove("active");
        });
        document.getElementById(targetSectionId).classList.add("active");
    });
});

// Export/Import functionality
function exportData() {
    dataManager.exportData();
    showSuccessToast("Data exported as cv_data.json!");
}

function importData(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const jsonData = e.target.result;
            if (dataManager.importData(jsonData)) {
                showSuccessToast("Data imported successfully!");
                loadDashboardData(); // Reload dashboard with new data
            } else {
                showErrorToast("Failed to import data. Invalid JSON format.");
            }
        };
        reader.readAsText(file);
    }
}

// Reset Data
function resetAllData() {
    if (confirm("Are you sure you want to reset all data to default? This action cannot be undone.")) {
        dataManager.resetData();
        loadDashboardData();
        showSuccessToast("All data has been reset to default!");
    }
}

// Initialize dashboard on load
document.addEventListener("DOMContentLoaded", loadDashboardData);

// Listen for data updates from dataManager (e.g., if cv.html updates it)
window.addEventListener("cvDataUpdated", loadDashboardData);


