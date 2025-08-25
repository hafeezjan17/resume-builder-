// Resume Builder Platform JavaScript

class ResumeBuilderApp {
    constructor() {
        this.state = {
            currentUser: null,
            currentResumeId: null,
            currentStep: 1,
            selectedTemplate: 'modern',
            formData: this.getEmptyFormData(),
            resumes: [],
            isAuthenticated: false
        };
        
        this.resumeTemplates = [
            {
                id: "modern",
                name: "Modern Professional",
                description: "Clean, contemporary design with emphasis on skills",
                color: "#2563eb"
            },
            {
                id: "classic",
                name: "Classic Formal",
                description: "Traditional layout perfect for corporate roles",
                color: "#1f2937"
            },
            {
                id: "creative",
                name: "Creative Design",
                description: "Colorful layout for creative professionals",
                color: "#7c3aed"
            },
            {
                id: "minimal",
                name: "Minimal Clean",
                description: "Simple, elegant design with plenty of white space",
                color: "#059669"
            }
        ];

        this.skillCategories = [
            "Programming Languages",
            "Frameworks & Libraries", 
            "Databases",
            "Cloud Platforms",
            "Development Tools",
            "Soft Skills"
        ];

        this.sampleData = {
            personalInfo: {
                fullName: "John Doe",
                email: "john.doe@email.com",
                phone: "+1 (555) 123-4567",
                location: "San Francisco, CA",
                linkedin: "linkedin.com/in/johndoe",
                github: "github.com/johndoe",
                website: "johndoe.dev"
            },
            education: [
                {
                    institution: "Stanford University",
                    degree: "Bachelor of Science in Computer Science",
                    location: "Stanford, CA",
                    startDate: "2018",
                    endDate: "2022",
                    gpa: "3.8/4.0"
                }
            ],
            projects: [
                {
                    title: "E-commerce Platform",
                    description: "Full-stack web application with React, Node.js, and MongoDB",
                    technologies: "React, Node.js, MongoDB, Stripe API",
                    startDate: "2023",
                    endDate: "2024",
                    link: "github.com/johndoe/ecommerce"
                },
                {
                    title: "Task Management App",
                    description: "Mobile-responsive task management application",
                    technologies: "Vue.js, Express, PostgreSQL",
                    startDate: "2023",
                    endDate: "2023",
                    link: "taskmaster.johndoe.dev"
                }
            ],
            skills: {
                "Programming Languages": ["JavaScript", "Python", "Java", "TypeScript"],
                "Frameworks & Libraries": ["React", "Node.js", "Express", "Vue.js"],
                "Databases": ["MongoDB", "PostgreSQL", "MySQL"],
                "Cloud Platforms": ["AWS", "Google Cloud", "Azure"],
                "Development Tools": ["Git", "Docker", "Jenkins", "VS Code"],
                "Soft Skills": ["Leadership", "Problem Solving", "Communication", "Team Collaboration"]
            }
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.initializeSkillsForm();
        this.showLandingPage();
        
        // Load mock data
        this.loadMockResumes();
    }

    bindEvents() {
        // Authentication events
        document.getElementById('loginBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showAuthModal('login');
        });
        document.getElementById('registerBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showAuthModal('register');
        });
        document.getElementById('closeAuthModal').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('authModal');
        });
        document.getElementById('switchToRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchAuthForm('register');
        });
        document.getElementById('switchToLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.switchAuthForm('login');
        });
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.handleLogout();
        });

        // Navigation events
        document.getElementById('getStartedBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showAuthModal('register');
        });
        document.getElementById('viewTemplatesBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showTemplateModal();
        });
        document.getElementById('createResumeBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.createNewResume();
        });
        document.getElementById('backToDashboard').addEventListener('click', (e) => {
            e.preventDefault();
            this.showDashboard();
        });

        // Builder events
        document.getElementById('prevBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.previousStep();
        });
        document.getElementById('nextBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.nextStep();
        });
        document.getElementById('finishBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.finishResume();
        });
        document.getElementById('saveResumeBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.saveResume();
        });
        document.getElementById('templateSelect').addEventListener('change', (e) => this.changeTemplate(e.target.value));

        // Template modal events
        document.getElementById('closeTemplateModal').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('templateModal');
        });

        // Export modal events
        document.getElementById('closeExportModal').addEventListener('click', (e) => {
            e.preventDefault();
            this.hideModal('exportModal');
        });
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportResume(e.target.closest('.export-btn').dataset.format);
            });
        });

        // Dynamic form events
        document.getElementById('addEducationBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.addEducationEntry();
        });
        document.getElementById('addProjectBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.addProjectEntry();
        });

        // Form input events for live preview
        this.bindFormInputs();

        // Modal backdrop clicks - Fixed to prevent closing when clicking inside modal content
        document.querySelectorAll('.modal__backdrop').forEach(backdrop => {
            backdrop.addEventListener('click', (e) => {
                // Only close if clicking directly on the backdrop, not on modal content
                if (e.target === backdrop) {
                    const modal = e.target.closest('.modal');
                    if (modal) this.hideModal(modal.id);
                }
            });
        });

        // Prevent modal from closing when clicking inside modal content
        document.querySelectorAll('.modal__content').forEach(content => {
            content.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    }

    bindFormInputs() {
        // Personal info inputs
        ['fullName', 'email', 'phone', 'location', 'linkedin', 'github', 'website'].forEach(field => {
            const input = document.getElementById(field);
            if (input) {
                input.addEventListener('input', () => this.updateFormData());
            }
        });

        // Template selector
        document.getElementById('templateSelect').addEventListener('change', (e) => {
            this.state.selectedTemplate = e.target.value;
            this.updatePreview();
        });
    }

    bindDynamicInputs() {
        // Education inputs
        document.querySelectorAll('.education-entry input').forEach(input => {
            input.addEventListener('input', () => this.updateFormData());
        });

        // Project inputs
        document.querySelectorAll('.project-entry input, .project-entry textarea').forEach(input => {
            input.addEventListener('input', () => this.updateFormData());
        });

        // Skills inputs
        document.querySelectorAll('.skills-input').forEach(input => {
            input.addEventListener('input', () => this.updateFormData());
        });

        // Remove buttons
        document.querySelectorAll('.entry-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const entry = e.target.closest('.education-entry, .project-entry');
                if (entry) {
                    entry.remove();
                    this.updateFormData();
                }
            });
        });
    }

    // Authentication methods
    showAuthModal(type) {
        const modal = document.getElementById('authModal');
        modal.classList.remove('hidden');
        this.switchAuthForm(type);
        
        // Focus on first input after modal is shown
        setTimeout(() => {
            const firstInput = modal.querySelector('input');
            if (firstInput) firstInput.focus();
        }, 100);
    }

    switchAuthForm(type) {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const authTitle = document.getElementById('authTitle');

        if (type === 'login') {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
            authTitle.textContent = 'Login';
        } else {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
            authTitle.textContent = 'Sign Up';
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        this.showLoading();
        
        // Simulate API call
        setTimeout(() => {
            this.hideLoading();
            this.state.currentUser = { email, name: email.split('@')[0] };
            this.state.isAuthenticated = true;
            this.hideModal('authModal');
            this.showToast('Login successful!', 'success');
            this.showDashboard();
            
            // Clear form
            document.getElementById('loginForm').reset();
        }, 1000);
    }

    async handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        if (!name || !email || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        this.showLoading();

        // Simulate API call
        setTimeout(() => {
            this.hideLoading();
            this.state.currentUser = { email, name };
            this.state.isAuthenticated = true;
            this.hideModal('authModal');
            this.showToast('Account created successfully!', 'success');
            this.showDashboard();
            
            // Clear form
            document.getElementById('registerForm').reset();
        }, 1000);
    }

    handleLogout() {
        this.state.currentUser = null;
        this.state.isAuthenticated = false;
        this.showToast('Logged out successfully', 'info');
        this.showLandingPage();
    }

    // Navigation methods
    showLandingPage() {
        document.getElementById('landingPage').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('resumeBuilder').classList.add('hidden');
        
        // Update header
        document.getElementById('loginBtn').classList.remove('hidden');
        document.getElementById('registerBtn').classList.remove('hidden');
    }

    showDashboard() {
        if (!this.state.isAuthenticated) {
            this.showAuthModal('login');
            return;
        }

        document.getElementById('landingPage').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        document.getElementById('resumeBuilder').classList.add('hidden');
        
        // Update header
        document.getElementById('loginBtn').classList.add('hidden');
        document.getElementById('registerBtn').classList.add('hidden');

        this.renderResumeCards();
    }

    showBuilder() {
        document.getElementById('landingPage').classList.add('hidden');
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('resumeBuilder').classList.remove('hidden');
        
        this.updateStepDisplay();
        this.updateProgressIndicator();
        this.updatePreview();
    }

    // Resume management
    createNewResume() {
        this.state.currentResumeId = this.generateId();
        this.state.formData = this.getEmptyFormData();
        this.state.currentStep = 1;
        this.populateFormWithData();
        this.showBuilder();
        this.showToast('New resume created! Fill out the form to get started.', 'info');
    }

    editResume(resumeId) {
        const resume = this.state.resumes.find(r => r.id === resumeId);
        if (resume) {
            this.state.currentResumeId = resumeId;
            this.state.formData = { ...resume.data };
            this.state.selectedTemplate = resume.template || 'modern';
            this.state.currentStep = 1;
            this.populateFormWithData();
            this.showBuilder();
            this.showToast('Resume loaded for editing', 'info');
        }
    }

    duplicateResume(resumeId) {
        const resume = this.state.resumes.find(r => r.id === resumeId);
        if (resume) {
            const newResume = {
                id: this.generateId(),
                name: `${resume.name} (Copy)`,
                template: resume.template,
                data: { ...resume.data },
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.state.resumes.push(newResume);
            this.renderResumeCards();
            this.showToast('Resume duplicated successfully!', 'success');
        }
    }

    deleteResume(resumeId) {
        if (confirm('Are you sure you want to delete this resume?')) {
            this.state.resumes = this.state.resumes.filter(r => r.id !== resumeId);
            this.renderResumeCards();
            this.showToast('Resume deleted successfully!', 'success');
        }
    }

    saveResume() {
        this.updateFormData();
        
        const resumeData = {
            id: this.state.currentResumeId,
            name: this.state.formData.personalInfo.fullName || 'Untitled Resume',
            template: this.state.selectedTemplate,
            data: { ...this.state.formData },
            createdAt: this.state.resumes.find(r => r.id === this.state.currentResumeId)?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const existingIndex = this.state.resumes.findIndex(r => r.id === this.state.currentResumeId);
        if (existingIndex >= 0) {
            this.state.resumes[existingIndex] = resumeData;
        } else {
            this.state.resumes.push(resumeData);
        }

        this.showToast('Resume saved successfully!', 'success');
    }

    // Form handling
    getEmptyFormData() {
        return {
            personalInfo: {
                fullName: '',
                email: '',
                phone: '',
                location: '',
                linkedin: '',
                github: '',
                website: ''
            },
            education: [
                {
                    institution: '',
                    degree: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    gpa: ''
                }
            ],
            projects: [
                {
                    title: '',
                    description: '',
                    technologies: '',
                    startDate: '',
                    endDate: '',
                    link: ''
                }
            ],
            skills: {}
        };
    }

    populateFormWithData() {
        // Personal info
        Object.keys(this.state.formData.personalInfo).forEach(key => {
            const input = document.getElementById(key);
            if (input) {
                input.value = this.state.formData.personalInfo[key] || '';
            }
        });

        // Education
        this.renderEducationEntries();
        
        // Projects
        this.renderProjectEntries();
        
        // Skills
        this.renderSkillsEntries();
        
        // Template
        document.getElementById('templateSelect').value = this.state.selectedTemplate;
        
        this.bindDynamicInputs();
        this.updatePreview();
    }

    updateFormData() {
        // Personal info
        Object.keys(this.state.formData.personalInfo).forEach(key => {
            const input = document.getElementById(key);
            if (input) {
                this.state.formData.personalInfo[key] = input.value;
            }
        });

        // Education
        this.state.formData.education = [];
        document.querySelectorAll('.education-entry').forEach(entry => {
            const educationData = {
                institution: entry.querySelector('.education-institution')?.value || '',
                degree: entry.querySelector('.education-degree')?.value || '',
                location: entry.querySelector('.education-location')?.value || '',
                startDate: entry.querySelector('.education-start')?.value || '',
                endDate: entry.querySelector('.education-end')?.value || '',
                gpa: entry.querySelector('.education-gpa')?.value || ''
            };
            this.state.formData.education.push(educationData);
        });

        // Projects
        this.state.formData.projects = [];
        document.querySelectorAll('.project-entry').forEach(entry => {
            const projectData = {
                title: entry.querySelector('.project-title')?.value || '',
                description: entry.querySelector('.project-description')?.value || '',
                technologies: entry.querySelector('.project-technologies')?.value || '',
                startDate: entry.querySelector('.project-start')?.value || '',
                endDate: entry.querySelector('.project-end')?.value || '',
                link: entry.querySelector('.project-link')?.value || ''
            };
            this.state.formData.projects.push(projectData);
        });

        // Skills
        this.state.formData.skills = {};
        this.skillCategories.forEach(category => {
            const input = document.querySelector(`[data-category="${category}"]`);
            if (input && input.value.trim()) {
                this.state.formData.skills[category] = input.value.split(',').map(s => s.trim()).filter(s => s);
            }
        });

        this.updatePreview();
    }

    // Step navigation
    nextStep() {
        if (this.validateCurrentStep()) {
            if (this.state.currentStep < 4) {
                this.state.currentStep++;
                this.updateStepDisplay();
                this.updateProgressIndicator();
                this.updateFormData(); // Save current step data
            }
        }
    }

    previousStep() {
        if (this.state.currentStep > 1) {
            this.state.currentStep--;
            this.updateStepDisplay();
            this.updateProgressIndicator();
            this.updateFormData(); // Save current step data
        }
    }

    validateCurrentStep() {
        const currentStepElement = document.getElementById(`step${this.state.currentStep}`);
        const requiredInputs = currentStepElement.querySelectorAll('input[required], textarea[required]');
        
        let isValid = true;
        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = 'var(--color-error)';
                isValid = false;
            } else {
                input.style.borderColor = '';
            }
        });

        if (!isValid) {
            this.showToast('Please fill in all required fields', 'error');
        }

        return isValid;
    }

    updateStepDisplay() {
        document.querySelectorAll('.form-step').forEach((step, index) => {
            if (index + 1 === this.state.currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Update navigation buttons
        document.getElementById('prevBtn').disabled = this.state.currentStep === 1;
        
        if (this.state.currentStep === 4) {
            document.getElementById('nextBtn').classList.add('hidden');
            document.getElementById('finishBtn').classList.remove('hidden');
        } else {
            document.getElementById('nextBtn').classList.remove('hidden');
            document.getElementById('finishBtn').classList.add('hidden');
        }

        document.getElementById('currentStep').textContent = this.state.currentStep;
    }

    updateProgressIndicator() {
        document.querySelectorAll('.progress-step').forEach((step, index) => {
            step.classList.remove('active', 'completed');
            if (index + 1 === this.state.currentStep) {
                step.classList.add('active');
            } else if (index + 1 < this.state.currentStep) {
                step.classList.add('completed');
            }
        });
    }

    finishResume() {
        if (this.validateCurrentStep()) {
            this.updateFormData();
            this.saveResume();
            this.showModal('exportModal');
        }
    }

    // Dynamic form entries
    addEducationEntry() {
        const container = document.getElementById('educationEntries');
        const newEntry = this.createEducationEntry();
        container.appendChild(newEntry);
        this.bindDynamicInputs();
        this.showToast('Education entry added', 'info');
    }

    addProjectEntry() {
        const container = document.getElementById('projectEntries');
        const newEntry = this.createProjectEntry();
        container.appendChild(newEntry);
        this.bindDynamicInputs();
        this.showToast('Project entry added', 'info');
    }

    createEducationEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'education-entry';
        div.innerHTML = `
            <button type="button" class="entry-remove" title="Remove">&times;</button>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Institution *</label>
                    <input type="text" class="form-control education-institution" required value="${data.institution || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Degree *</label>
                    <input type="text" class="form-control education-degree" required value="${data.degree || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Location</label>
                    <input type="text" class="form-control education-location" value="${data.location || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">GPA</label>
                    <input type="text" class="form-control education-gpa" value="${data.gpa || ''}">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Start Year</label>
                    <input type="text" class="form-control education-start" value="${data.startDate || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">End Year</label>
                    <input type="text" class="form-control education-end" value="${data.endDate || ''}">
                </div>
            </div>
        `;
        return div;
    }

    createProjectEntry(data = {}) {
        const div = document.createElement('div');
        div.className = 'project-entry';
        div.innerHTML = `
            <button type="button" class="entry-remove" title="Remove">&times;</button>
            <div class="form-group">
                <label class="form-label">Project Title *</label>
                <input type="text" class="form-control project-title" required value="${data.title || ''}">
            </div>
            <div class="form-group">
                <label class="form-label">Description *</label>
                <textarea class="form-control project-description" rows="3" required>${data.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Technologies Used</label>
                <input type="text" class="form-control project-technologies" placeholder="React, Node.js, MongoDB" value="${data.technologies || ''}">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Start Date</label>
                    <input type="text" class="form-control project-start" value="${data.startDate || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">End Date</label>
                    <input type="text" class="form-control project-end" value="${data.endDate || ''}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Project Link</label>
                <input type="url" class="form-control project-link" value="${data.link || ''}">
            </div>
        `;
        return div;
    }

    renderEducationEntries() {
        const container = document.getElementById('educationEntries');
        container.innerHTML = '';
        
        this.state.formData.education.forEach(edu => {
            container.appendChild(this.createEducationEntry(edu));
        });
    }

    renderProjectEntries() {
        const container = document.getElementById('projectEntries');
        container.innerHTML = '';
        
        this.state.formData.projects.forEach(project => {
            container.appendChild(this.createProjectEntry(project));
        });
    }

    initializeSkillsForm() {
        const container = document.getElementById('skillsEntries');
        container.innerHTML = '';
        
        this.skillCategories.forEach(category => {
            const div = document.createElement('div');
            div.className = 'skills-category';
            div.innerHTML = `
                <h4>${category}</h4>
                <input type="text" class="form-control skills-input" 
                       data-category="${category}" 
                       placeholder="Enter skills separated by commas">
            `;
            container.appendChild(div);
        });
    }

    renderSkillsEntries() {
        this.skillCategories.forEach(category => {
            const input = document.querySelector(`[data-category="${category}"]`);
            if (input && this.state.formData.skills[category]) {
                input.value = this.state.formData.skills[category].join(', ');
            }
        });
    }

    // Template and Preview
    changeTemplate(templateId) {
        this.state.selectedTemplate = templateId;
        this.updatePreview();
        this.showToast('Template changed successfully!', 'success');
    }

    updatePreview() {
        const previewContainer = document.getElementById('resumePreview');
        previewContainer.innerHTML = this.generateResumeHTML();
    }

    generateResumeHTML() {
        const data = this.state.formData;
        const template = this.state.selectedTemplate;
        
        return `
            <div class="resume-template ${template}">
                <div class="resume-header">
                    <div class="resume-name">${data.personalInfo.fullName || 'Your Name'}</div>
                    <div class="resume-contact">
                        ${data.personalInfo.email ? `<span>📧 ${data.personalInfo.email}</span>` : ''}
                        ${data.personalInfo.phone ? `<span>📱 ${data.personalInfo.phone}</span>` : ''}
                        ${data.personalInfo.location ? `<span>📍 ${data.personalInfo.location}</span>` : ''}
                        ${data.personalInfo.linkedin ? `<span>💼 ${data.personalInfo.linkedin}</span>` : ''}
                        ${data.personalInfo.github ? `<span>🔗 ${data.personalInfo.github}</span>` : ''}
                        ${data.personalInfo.website ? `<span>🌐 ${data.personalInfo.website}</span>` : ''}
                    </div>
                </div>

                ${data.education?.length > 0 && data.education[0].institution ? `
                    <div class="resume-section">
                        <h3>Education</h3>
                        ${data.education.map(edu => `
                            <div class="resume-item">
                                <div class="resume-item-header">
                                    <div>
                                        <div class="resume-item-title">${edu.institution}</div>
                                        <div class="resume-item-subtitle">${edu.degree}</div>
                                    </div>
                                    <div class="resume-item-date">${edu.startDate} - ${edu.endDate}</div>
                                </div>
                                ${edu.location || edu.gpa ? `
                                    <div class="resume-item-description">
                                        ${edu.location ? `Location: ${edu.location}` : ''}
                                        ${edu.gpa ? `${edu.location ? ' | ' : ''}GPA: ${edu.gpa}` : ''}
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${data.projects?.length > 0 && data.projects[0].title ? `
                    <div class="resume-section">
                        <h3>Projects</h3>
                        ${data.projects.map(project => `
                            <div class="resume-item">
                                <div class="resume-item-header">
                                    <div>
                                        <div class="resume-item-title">${project.title}</div>
                                        ${project.technologies ? `<div class="resume-item-subtitle">${project.technologies}</div>` : ''}
                                    </div>
                                    <div class="resume-item-date">${project.startDate} - ${project.endDate}</div>
                                </div>
                                ${project.description ? `<div class="resume-item-description">${project.description}</div>` : ''}
                                ${project.link ? `<div class="resume-item-description">🔗 ${project.link}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}

                ${Object.keys(data.skills || {}).length > 0 ? `
                    <div class="resume-section">
                        <h3>Skills</h3>
                        <div class="skills-grid">
                            ${Object.entries(data.skills).map(([category, skills]) => `
                                <div class="skill-category">
                                    <h4>${category}</h4>
                                    <div class="skill-list">
                                        ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Export functionality
    async exportResume(format) {
        const modal = document.getElementById('exportModal');
        const progressDiv = document.getElementById('exportProgress');
        const optionsDiv = modal.querySelector('.export-options');
        const progressFill = modal.querySelector('.progress-fill');
        const statusText = modal.querySelector('.export-status');
        
        optionsDiv.style.display = 'none';
        progressDiv.classList.remove('hidden');
        
        // Simulate export progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            progressFill.style.width = `${progress}%`;
            
            if (progress === 50) {
                statusText.textContent = `Generating ${format.toUpperCase()}...`;
            } else if (progress === 80) {
                statusText.textContent = 'Finalizing document...';
            }
            
            if (progress >= 100) {
                clearInterval(interval);
                this.completeExport(format);
            }
        }, 200);
    }

    completeExport(format) {
        const modal = document.getElementById('exportModal');
        const progressDiv = document.getElementById('exportProgress');
        const optionsDiv = modal.querySelector('.export-options');
        
        // Generate and download file
        if (format === 'html') {
            this.downloadHTML();
        } else if (format === 'pdf') {
            this.simulatePDFDownload();
        }
        
        // Reset modal
        setTimeout(() => {
            progressDiv.classList.add('hidden');
            optionsDiv.style.display = 'block';
            modal.querySelector('.progress-fill').style.width = '0%';
            modal.querySelector('.export-status').textContent = 'Generating your resume...';
            this.hideModal('exportModal');
            this.showToast(`Resume exported as ${format.toUpperCase()} successfully!`, 'success');
        }, 1000);
    }

    downloadHTML() {
        const htmlContent = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>${this.state.formData.personalInfo.fullName || 'Resume'}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
                    .resume-header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #333; }
                    .resume-name { font-size: 2em; font-weight: bold; margin-bottom: 10px; }
                    .resume-contact { display: flex; justify-content: center; flex-wrap: wrap; gap: 15px; }
                    .resume-section { margin-bottom: 30px; }
                    .resume-section h3 { font-size: 1.2em; text-transform: uppercase; margin-bottom: 15px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
                    .resume-item { margin-bottom: 20px; }
                    .resume-item-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .resume-item-title { font-weight: bold; }
                    .resume-item-subtitle { color: #666; }
                    .resume-item-date { color: #666; font-style: italic; }
                    .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
                    .skill-list { display: flex; flex-wrap: wrap; gap: 5px; }
                    .skill-tag { background: #f0f0f0; padding: 3px 8px; border-radius: 3px; font-size: 0.9em; }
                </style>
            </head>
            <body>
                ${this.generateResumeHTML()}
            </body>
            </html>
        `;
        
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.state.formData.personalInfo.fullName || 'resume'}_${Date.now()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    simulatePDFDownload() {
        // In a real application, you would use a library like jsPDF or html2pdf
        const fileName = `${this.state.formData.personalInfo.fullName || 'resume'}_${Date.now()}.pdf`;
        this.showToast(`PDF would be downloaded as: ${fileName}`, 'info');
    }

    // Template modal
    showTemplateModal() {
        const modal = document.getElementById('templateModal');
        const grid = document.getElementById('templatesGrid');
        
        grid.innerHTML = this.resumeTemplates.map(template => `
            <div class="template-card ${template.id === this.state.selectedTemplate ? 'selected' : ''}" 
                 onclick="app.selectTemplate('${template.id}')">
                <div class="template-card__preview" style="background: ${template.color}20; color: ${template.color}">
                    📄
                </div>
                <div class="template-card__info">
                    <div class="template-card__name">${template.name}</div>
                    <p class="template-card__description">${template.description}</p>
                </div>
            </div>
        `).join('');
        
        modal.classList.remove('hidden');
    }

    selectTemplate(templateId) {
        this.state.selectedTemplate = templateId;
        document.getElementById('templateSelect').value = templateId;
        this.updatePreview();
        this.hideModal('templateModal');
        this.showToast('Template updated!', 'success');
    }

    // Resume cards rendering
    renderResumeCards() {
        const grid = document.getElementById('resumesGrid');
        
        if (this.state.resumes.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <h3>No resumes yet</h3>
                    <p>Create your first resume to get started!</p>
                    <button class="btn btn--primary" onclick="app.createNewResume()">Create Resume</button>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = this.state.resumes.map(resume => `
            <div class="resume-card">
                <div class="resume-card__header">
                    <div class="resume-card__title">${resume.name}</div>
                    <div class="resume-card__meta">
                        Template: ${this.resumeTemplates.find(t => t.id === resume.template)?.name || resume.template} | 
                        Updated: ${new Date(resume.updatedAt).toLocaleDateString()}
                    </div>
                </div>
                <div class="resume-card__actions">
                    <button class="btn btn--primary btn--sm" onclick="app.editResume('${resume.id}')">Edit</button>
                    <button class="btn btn--outline btn--sm" onclick="app.duplicateResume('${resume.id}')">Duplicate</button>
                    <button class="btn btn--outline btn--sm" onclick="app.deleteResume('${resume.id}')" style="color: var(--color-error); border-color: var(--color-error);">Delete</button>
                </div>
            </div>
        `).join('');
    }

    // Utility methods
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    generateId() {
        return 'resume_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Load mock data
    loadMockResumes() {
        // Create sample resumes for demo
        this.state.resumes = [
            {
                id: 'sample1',
                name: 'John Doe - Software Engineer',
                template: 'modern',
                data: this.sampleData,
                createdAt: '2024-01-15T10:00:00Z',
                updatedAt: '2024-01-20T15:30:00Z'
            },
            {
                id: 'sample2',
                name: 'Jane Smith - Product Manager',
                template: 'classic',
                data: {
                    personalInfo: {
                        fullName: 'Jane Smith',
                        email: 'jane.smith@email.com',
                        phone: '+1 (555) 987-6543',
                        location: 'New York, NY',
                        linkedin: 'linkedin.com/in/janesmith',
                        github: 'github.com/janesmith',
                        website: 'janesmith.com'
                    },
                    education: [
                        {
                            institution: 'Harvard Business School',
                            degree: 'Master of Business Administration',
                            location: 'Boston, MA',
                            startDate: '2020',
                            endDate: '2022',
                            gpa: '3.9/4.0'
                        }
                    ],
                    projects: [
                        {
                            title: 'Product Launch Strategy',
                            description: 'Led cross-functional team to launch new mobile app',
                            technologies: 'Agile, Scrum, Analytics',
                            startDate: '2022',
                            endDate: '2023',
                            link: 'portfolio.janesmith.com'
                        }
                    ],
                    skills: {
                        'Product Management': ['Roadmap Planning', 'User Research', 'A/B Testing'],
                        'Leadership': ['Team Management', 'Stakeholder Communication', 'Strategic Planning'],
                        'Technical': ['SQL', 'Analytics', 'Wireframing'],
                        'Soft Skills': ['Communication', 'Problem Solving', 'Project Management']
                    }
                },
                createdAt: '2024-02-01T09:00:00Z',
                updatedAt: '2024-02-05T12:15:00Z'
            }
        ];
    }

    // Load sample data into form
    loadSampleData() {
        this.state.formData = { ...this.sampleData };
        this.state.selectedTemplate = 'modern';
        this.populateFormWithData();
        this.showToast('Sample data loaded!', 'success');
    }
}

// Initialize the application
const app = new ResumeBuilderApp();

// Make app globally available for onclick handlers
window.app = app;