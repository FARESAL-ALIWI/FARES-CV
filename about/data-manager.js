// CV Data Manager - Local Storage System
class CVDataManager {
    constructor() {
        this.storageKey = 'cv_dashboard_data';
        this.defaultData = {
            personal_info: {
                full_name: "FARES AL-ALIWI",
                professional_title: "Web Developer",
                email: "engf025@gmail.com",
                phone: "+967782295668",
                location: "Yemen",
                linkedin_url: "",
                website_url: "",
                about_me: ""
            },
            kpis: {
                projects: 5,
                experience_years: 1,
                satisfaction_rate: 80,
                availability: "Available"
            },
            skills: [
                { id: this.generateId(), name: "HTML", proficiency: 95, category: "Technical Skills" },
                { id: this.generateId(), name: "CSS", proficiency: 90, category: "Technical Skills" },
                { id: this.generateId(), name: "JavaScript", proficiency: 70, category: "Technical Skills" },
                { id: this.generateId(), name: "Effective communication", proficiency: null, category: "Personal Skills" },
                { id: this.generateId(), name: "Work within a team", proficiency: null, category: "Personal Skills" },
                { id: this.generateId(), name: "Solve problems", proficiency: null, category: "Personal Skills" },
                { id: this.generateId(), name: "Time management", proficiency: null, category: "Personal Skills" }
            ],
            projects: [
                // Example structure for projects, will be populated dynamically
                // { id: this.generateId(), name: "Project Name", client: "Client Name", status: "Completed", technology: "React", result: "+42% conversion" }
            ],
            experience: [
                // Example structure for experience, will be populated dynamically
                // { id: this.generateId(), company: "Company Name", role: "Role", period: "2023 - Present", technologies: "React, TypeScript" }
            ],
            notes: ""
        };
        
        this.initializeData();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    initializeData() {
        const existingData = localStorage.getItem(this.storageKey);
        if (!existingData) {
            this.saveData(this.defaultData);
        }
    }

    getData() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : this.defaultData;
    }

    saveData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
        this.dispatchUpdateEvent();
    }

    updatePersonalInfo(personalInfo) {
        const data = this.getData();
        data.personal_info = { ...data.personal_info, ...personalInfo };
        this.saveData(data);
    }

    updateKPIs(kpis) {
        const data = this.getData();
        data.kpis = { ...data.kpis, ...kpis };
        this.saveData(data);
    }

    // Generic methods for sections that are arrays (skills, projects, experience)
    addItem(sectionKey, item) {
        const data = this.getData();
        item.id = this.generateId();
        data[sectionKey].push(item);
        this.saveData(data);
    }

    updateItem(sectionKey, id, updatedItem) {
        const data = this.getData();
        const index = data[sectionKey].findIndex(item => item.id === id);
        if (index !== -1) {
            data[sectionKey][index] = { ...data[sectionKey][index], ...updatedItem };
            this.saveData(data);
        }
    }

    deleteItem(sectionKey, id) {
        const data = this.getData();
        data[sectionKey] = data[sectionKey].filter(item => item.id !== id);
        this.saveData(data);
    }

    updateNotes(notes) {
        const data = this.getData();
        data.notes = notes;
        this.saveData(data);
    }

    exportData() {
        const data = this.getData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cv_data.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            // Basic validation: check if it's an object and has some expected keys
            if (typeof data === 'object' && data !== null && data.personal_info) {
                this.saveData(data);
                return true;
            } else {
                console.error('Invalid data structure for import.');
                return false;
            }
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    resetData() {
        this.saveData(this.defaultData);
    }

    dispatchUpdateEvent() {
        window.dispatchEvent(new CustomEvent('cvDataUpdated'));
    }
}

// Initialize global data manager
window.cvDataManager = new CVDataManager();


