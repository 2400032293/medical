// Application State Management
class MediConnectApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'home';
        this.currentTab = '';
        this.data = {
            users: [],
            appointments: [],
            prescriptions: [],
            medicalRecords: [],
            labReports: [],
            medications: [],
            billing: [],
            platformStats: {
                totalRevenue: 0,
                schemeUsage: {},
                averageFee: 0
            }
        };
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.populateDefaultData();
        this.showPage('home');
    }

    // Data Persistence
    loadData() {
        const savedData = localStorage.getItem('mediconnect_data');
        if (savedData) {
            this.data = JSON.parse(savedData);
        }
        const currentUser = sessionStorage.getItem('mediconnect_user');
        if (currentUser) {
            this.currentUser = JSON.parse(currentUser);
            this.showDashboard();
        }
    }

    saveData() {
        localStorage.setItem('mediconnect_data', JSON.stringify(this.data));
        if (this.currentUser) {
            sessionStorage.setItem('mediconnect_user', JSON.stringify(this.currentUser));
        }
    }

    populateDefaultData() {
        if (this.data.users.length === 0) {
            this.data.users = [
                { id: 1, name: 'Dr. Admin Wilson', email: 'admin@mediconnect.com', password: 'admin123', role: 'admin', title: 'Chief Medical Officer' },
                { id: 2, name: 'Dr. Sarah Johnson', email: 'sarah@mediconnect.com', password: 'doctor123', role: 'doctor', specialty: 'Cardiology', experience: '15 years', rating: 4.9, consultationFee: { video: 800, audio: 500 } },
                { id: 3, name: 'John Mitchell', email: 'john@patient.com', password: 'patient123', role: 'patient', age: 35, memberSince: '2023', governmentScheme: 'ayushman', schemeId: 'AYU123456789' },
                { id: 4, name: 'Michael Chen', email: 'mike@pharmacy.com', password: 'pharma123', role: 'pharmacist', pharmacy: 'MediConnect Pharmacy', license: 'RPH-2024' }
            ];
            
            // Initialize government schemes
            this.governmentSchemes = {
                'ayushman': { name: 'Ayushman Bharat', discount: 80, description: 'National Health Protection Scheme' },
                'cghs': { name: 'CGHS', discount: 70, description: 'Central Government Health Scheme' },
                'esic': { name: 'ESIC', discount: 75, description: 'Employee State Insurance Corporation' },
                'bpl': { name: 'BPL Card', discount: 90, description: 'Below Poverty Line' },
                'senior': { name: 'Senior Citizen', discount: 50, description: 'Senior Citizen Discount' }
            };
            
            // Add sample medical records
            this.data.medicalRecords = [
                {
                    id: 1,
                    patientId: 3,
                    doctorName: 'Dr. Sarah Johnson',
                    date: '2024-01-15',
                    title: 'Annual Physical Examination',
                    diagnosis: 'Excellent overall health',
                    treatment: 'Continue current lifestyle, annual follow-up recommended',
                    vitals: { bp: '120/80', hr: '72', temp: '98.6°F' }
                }
            ];
            
            // Add sample lab reports
            this.data.labReports = [
                {
                    id: 1,
                    patientId: 3,
                    testName: 'Complete Blood Count (CBC)',
                    date: '2024-01-10',
                    results: 'All values within normal range',
                    referenceRange: 'Normal',
                    status: 'completed'
                }
            ];
            
            this.saveData();
        }
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.getElementById('hamburger').addEventListener('click', this.toggleMobileMenu);
        
        // Forms
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('appointment-form').addEventListener('submit', (e) => this.handleAppointmentBooking(e));
        document.getElementById('prescription-form').addEventListener('submit', (e) => this.handlePrescriptionCreation(e));
        document.getElementById('medication-form').addEventListener('submit', (e) => this.handleMedicationInfo(e));
        
        // Fee calculation listeners
        document.addEventListener('change', (e) => {
            if (e.target.id === 'consultation-type' || e.target.id === 'government-scheme' || e.target.id === 'doctor-select') {
                setTimeout(() => this.calculateFees(), 100);
            }
        });

        // Real-time validation
        this.setupFormValidation();
    }

    setupFormValidation() {
        const forms = ['login-form', 'register-form'];
        forms.forEach(formId => {
            const form = document.getElementById(formId);
            if (form) {
                const inputs = form.querySelectorAll('input, select');
                inputs.forEach(input => {
                    input.addEventListener('blur', () => this.validateField(input));
                    input.addEventListener('input', () => this.clearError(input));
                });
            }
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        switch (fieldName) {
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!value) {
                    errorMessage = 'Email is required';
                    isValid = false;
                } else if (!emailRegex.test(value)) {
                    errorMessage = 'Please enter a valid email';
                    isValid = false;
                }
                break;
            case 'password':
                if (!value) {
                    errorMessage = 'Password is required';
                    isValid = false;
                } else if (value.length < 6) {
                    errorMessage = 'Password must be at least 6 characters';
                    isValid = false;
                }
                break;
            case 'name':
                if (!value) {
                    errorMessage = 'Name is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'Name must be at least 2 characters';
                    isValid = false;
                }
                break;
            case 'role':
                if (!value) {
                    errorMessage = 'Please select a role';
                    isValid = false;
                }
                break;
        }

        this.showFieldError(field, errorMessage, !isValid);
        return isValid;
    }

    showFieldError(field, message, show) {
        const errorElement = document.getElementById(`${field.name}-error`) || 
                           document.getElementById(`${field.id.replace('reg-', '')}-error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.toggle('show', show);
        }
        field.style.borderColor = show ? '#e74c3c' : '#e1e5e9';
    }

    clearError(field) {
        this.showFieldError(field, '', false);
    }

    // Navigation
    toggleMobileMenu() {
        const navMenu = document.getElementById('nav-menu');
        navMenu.classList.toggle('active');
    }

    showPage(pageId) {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById(pageId).classList.add('active');
        this.currentPage = pageId;
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${pageId}`) {
                link.classList.add('active');
            }
        });
    }

    showTab(tabId) {
        const dashboard = document.querySelector('.dashboard.active');
        if (dashboard) {
            dashboard.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            dashboard.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            
            const targetTab = dashboard.querySelector(`#${tabId}`);
            const targetBtn = dashboard.querySelector(`[onclick="showTab('${tabId}')"]`);
            
            if (targetTab) targetTab.classList.add('active');
            if (targetBtn) targetBtn.classList.add('active');
            
            this.currentTab = tabId;
            this.loadTabContent(tabId);
        }
    }

    // Authentication
    handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        // Validate form
        const emailField = document.getElementById('email');
        const passwordField = document.getElementById('password');
        const roleField = document.getElementById('role');

        let isValid = true;
        isValid &= this.validateField(emailField);
        isValid &= this.validateField(passwordField);
        isValid &= this.validateField(roleField);

        if (!isValid) return;

        // Check credentials
        const user = this.data.users.find(u => 
            u.email === email && u.password === password && u.role === role
        );

        if (user) {
            this.currentUser = user;
            this.saveData();
            this.showNotification(`Welcome back, ${user.name}!`, 'success');
            this.addLoadingState();
            setTimeout(() => {
                this.removeLoadingState();
                this.showDashboard();
            }, 1000);
        } else {
            this.showNotification('Invalid credentials. Please check your email, password, and role.', 'error');
        }
    }

    handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        // Validate form
        const nameField = document.getElementById('reg-name');
        const emailField = document.getElementById('reg-email');
        const passwordField = document.getElementById('reg-password');
        const roleField = document.getElementById('reg-role');

        let isValid = true;
        isValid &= this.validateField(nameField);
        isValid &= this.validateField(emailField);
        isValid &= this.validateField(passwordField);
        isValid &= this.validateField(roleField);

        if (!isValid) return;

        // Check if user exists
        if (this.data.users.find(u => u.email === email)) {
            this.showNotification('User with this email already exists!', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            role
        };

        this.data.users.push(newUser);
        this.saveData();
        this.showNotification('Registration successful! Please login.', 'success');
        this.showLogin();
    }

    showDashboard() {
        const dashboardId = `${this.currentUser.role}-dashboard`;
        this.showPage(dashboardId);
        this.loadDashboardData();
    }

    logout() {
        const userName = this.currentUser?.name || 'User';
        this.currentUser = null;
        sessionStorage.removeItem('mediconnect_user');
        this.showPage('home');
        this.showNotification(`Goodbye, ${userName}! You've been logged out securely.`, 'info');
    }
    
    calculateFees() {
        const consultationType = document.getElementById('consultation-type')?.value;
        const scheme = document.getElementById('government-scheme')?.value;
        const doctorId = parseInt(document.getElementById('doctor-select')?.value);
        
        if (!consultationType || !doctorId) {
            const feeSummary = document.getElementById('fee-summary');
            if (feeSummary) feeSummary.style.display = 'none';
            return;
        }
        
        const doctor = this.data.users.find(u => u.id === doctorId);
        const baseFee = doctor?.consultationFee?.[consultationType] || (consultationType === 'video' ? 500 : 300);
        
        let discount = 0;
        let finalFee = baseFee;
        
        if (scheme && this.governmentSchemes[scheme]) {
            discount = Math.round((baseFee * this.governmentSchemes[scheme].discount) / 100);
            finalFee = baseFee - discount;
        }
        
        // Update UI
        const baseFeeEl = document.getElementById('base-fee');
        const discountEl = document.getElementById('discount-amount');
        const totalFeeEl = document.getElementById('total-fee');
        const feeSummary = document.getElementById('fee-summary');
        const discountRow = document.getElementById('discount-row');
        
        if (baseFeeEl) baseFeeEl.textContent = `₹${baseFee}`;
        if (discountEl) discountEl.textContent = `-₹${discount}`;
        if (totalFeeEl) totalFeeEl.textContent = `₹${finalFee}`;
        
        if (feeSummary) feeSummary.style.display = 'block';
        if (discountRow) discountRow.style.display = discount > 0 ? 'flex' : 'none';
    }
    
    updatePlatformStats(amount, scheme) {
        this.data.platformStats.totalRevenue += amount;
        if (scheme) {
            this.data.platformStats.schemeUsage[scheme] = (this.data.platformStats.schemeUsage[scheme] || 0) + 1;
        }
        
        // Calculate average fee
        const totalBilling = this.data.billing.length;
        if (totalBilling > 0) {
            const totalAmount = this.data.billing.reduce((sum, bill) => sum + bill.amount, 0);
            this.data.platformStats.averageFee = Math.round(totalAmount / totalBilling);
        }
    }
    
    loadDoctorBilling() {
        const container = document.getElementById('billing-history');
        const doctorBilling = this.data.billing.filter(b => b.doctorId === this.currentUser.id);
        
        // Calculate stats
        const today = new Date().toDateString();
        const thisMonth = new Date().getMonth();
        
        const todayRevenue = doctorBilling
            .filter(b => new Date(b.date).toDateString() === today)
            .reduce((sum, b) => sum + b.amount, 0);
            
        const monthRevenue = doctorBilling
            .filter(b => new Date(b.date).getMonth() === thisMonth)
            .reduce((sum, b) => sum + b.amount, 0);
            
        const schemePatients = doctorBilling.filter(b => b.scheme).length;
        
        document.getElementById('today-revenue').textContent = `₹${todayRevenue}`;
        document.getElementById('month-revenue').textContent = `₹${monthRevenue}`;
        document.getElementById('scheme-patients').textContent = schemePatients;
        
        // Show billing history
        if (doctorBilling.length === 0) {
            container.innerHTML = '<p>No billing records found.</p>';
            return;
        }
        
        container.innerHTML = `
            <h4>Recent Transactions</h4>
            ${doctorBilling.slice(-10).reverse().map(bill => {
                const patient = this.data.users.find(u => u.id === bill.patientId);
                const schemeName = bill.scheme ? this.governmentSchemes[bill.scheme]?.name : null;
                return `
                    <div class="record-card">
                        <h4>${patient?.name || 'Unknown Patient'}</h4>
                        <p><strong>Amount:</strong> ₹${bill.amount}</p>
                        <p><strong>Date:</strong> ${new Date(bill.date).toLocaleDateString()}</p>
                        ${schemeName ? `<p><strong>Scheme:</strong> ${schemeName} <span class="scheme-badge">-${this.governmentSchemes[bill.scheme].discount}%</span></p>` : ''}
                        ${bill.discount > 0 ? `<p><strong>Discount:</strong> ₹${bill.discount}</p>` : ''}
                    </div>
                `;
            }).join('')}
        `;
    }
    
    loadRevenueAnalytics() {
        const totalRevenue = this.data.platformStats.totalRevenue;
        const schemeUsage = this.data.platformStats.schemeUsage;
        const averageFee = this.data.platformStats.averageFee;
        const totalAppointments = this.data.appointments.length;
        const schemeAppointments = this.data.appointments.filter(a => a.fees?.scheme).length;
        const schemePercentage = totalAppointments > 0 ? Math.round((schemeAppointments / totalAppointments) * 100) : 0;
        
        document.getElementById('total-platform-revenue').textContent = `₹${totalRevenue}`;
        document.getElementById('total-scheme-usage').textContent = `${schemePercentage}%`;
        document.getElementById('average-fee').textContent = `₹${averageFee}`;
        
        // Scheme breakdown
        const container = document.getElementById('scheme-breakdown');
        container.innerHTML = `
            <h4>Government Scheme Usage</h4>
            ${Object.entries(schemeUsage).map(([scheme, count]) => `
                <div class="scheme-item">
                    <div>
                        <div class="scheme-name">${this.governmentSchemes[scheme]?.name || scheme}</div>
                        <small>${this.governmentSchemes[scheme]?.description || ''}</small>
                    </div>
                    <div class="scheme-usage">
                        <span class="usage-count">${count} patients</span>
                        <span>${this.governmentSchemes[scheme]?.discount || 0}% discount</span>
                    </div>
                </div>
            `).join('') || '<p>No government schemes used yet.</p>'}
        `;
    }
    
    joinConsultation(appointmentId) {
        this.showNotification('Launching secure video consultation...', 'info');
        // Simulate consultation launch
        setTimeout(() => {
            this.showNotification('Consultation started successfully!', 'success');
        }, 2000);
    }

    // Dashboard Data Loading
    loadDashboardData() {
        switch (this.currentUser.role) {
            case 'patient':
                this.loadPatientData();
                break;
            case 'doctor':
                this.loadDoctorData();
                break;
            case 'pharmacist':
                this.loadPharmacistData();
                break;
            case 'admin':
                this.loadAdminData();
                break;
        }
    }

    loadTabContent(tabId) {
        switch (tabId) {
            case 'appointments':
                this.loadPatientAppointments();
                break;
            case 'records':
                this.loadMedicalRecords();
                break;
            case 'prescriptions':
                this.loadPatientPrescriptions();
                break;
            case 'lab-reports':
                this.loadLabReports();
                break;
            case 'doctor-appointments':
                this.loadDoctorAppointments();
                break;
            case 'patient-records':
                this.loadDoctorPatientRecords();
                break;
            case 'manage-prescriptions':
                this.loadPharmacistPrescriptions();
                break;
            case 'medication-info':
                this.loadMedicationInfo();
                break;
            case 'user-management':
                this.loadUserManagement();
                break;
            case 'billing':
                this.loadDoctorBilling();
                break;
            case 'revenue-analytics':
                this.loadRevenueAnalytics();
                break;
            case 'certifications':
                this.loadCertifications();
                break;
        }
    }

    // Patient Functions
    loadPatientData() {
        setTimeout(() => {
            this.populateDoctorSelect();
            this.setMinDate();
        }, 100);
        this.loadPatientAppointments();
    }
    
    setMinDate() {
        const dateInput = document.getElementById('appointment-date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }
    }

    populateDoctorSelect() {
        const select = document.getElementById('doctor-select');
        if (!select) return;
        
        const doctors = this.data.users.filter(u => u.role === 'doctor');
        select.innerHTML = '<option value="">Choose Doctor</option>';
        doctors.forEach(doctor => {
            select.innerHTML += `
                <option value="${doctor.id}">
                    ${doctor.name} - ${doctor.specialty || 'General Medicine'} 
                    ${doctor.rating ? `(★ ${doctor.rating})` : ''}
                </option>`;
        });
    }

    handleAppointmentBooking(e) {
        e.preventDefault();
        
        const doctorId = parseInt(document.getElementById('doctor-select').value);
        const consultationType = document.getElementById('consultation-type').value;
        const appointmentDate = document.getElementById('appointment-date').value;
        const appointmentTime = document.getElementById('appointment-time').value;
        const symptoms = document.getElementById('symptoms').value;
        const scheme = document.getElementById('government-scheme').value;
        const schemeId = document.getElementById('scheme-id').value;
        
        if (!doctorId || !consultationType || !appointmentDate || !appointmentTime) {
            this.showNotification('Please fill all required fields', 'error');
            return;
        }
        
        const doctor = this.data.users.find(u => u.id === doctorId);
        
        // Calculate fees
        const baseFee = doctor?.consultationFee?.[consultationType] || (consultationType === 'video' ? 500 : 300);
        let discount = 0;
        let finalFee = baseFee;
        
        if (scheme && this.governmentSchemes[scheme]) {
            discount = Math.round((baseFee * this.governmentSchemes[scheme].discount) / 100);
            finalFee = baseFee - discount;
        }
        
        const appointment = {
            id: Date.now(),
            patientId: this.currentUser.id,
            doctorId: doctorId,
            date: appointmentDate,
            time: appointmentTime,
            type: consultationType,
            symptoms: symptoms,
            status: 'pending',
            fees: {
                baseFee: baseFee,
                discount: discount,
                finalFee: finalFee,
                scheme: scheme,
                schemeId: schemeId
            },
            createdAt: new Date().toISOString()
        };

        this.data.appointments.push(appointment);
        
        // Add billing record
        this.data.billing.push({
            id: Date.now(),
            appointmentId: appointment.id,
            patientId: this.currentUser.id,
            doctorId: doctorId,
            amount: finalFee,
            scheme: scheme,
            discount: discount,
            date: new Date().toISOString(),
            status: 'paid'
        });
        
        // Update platform stats
        this.updatePlatformStats(finalFee, scheme);
        
        this.saveData();
        this.showNotification(`Appointment booked successfully! Amount paid: ₹${finalFee}`, 'success');
        this.loadPatientAppointments();
        e.target.reset();
        
        const feeSummary = document.getElementById('fee-summary');
        if (feeSummary) feeSummary.style.display = 'none';
    }

    loadPatientAppointments() {
        const container = document.getElementById('patient-appointments');
        const appointments = this.data.appointments.filter(a => a.patientId === this.currentUser.id);
        
        if (appointments.length === 0) {
            container.innerHTML = '<p>No appointments found.</p>';
            return;
        }

        container.innerHTML = appointments.map(appointment => {
            const doctor = this.data.users.find(u => u.id === appointment.doctorId);
            return `
                <div class="appointment-card">
                    <div class="appointment-header">
                        <h4>${doctor ? doctor.name : 'Unknown Doctor'}</h4>
                        <span class="status ${appointment.status}">${appointment.status.toUpperCase()}</span>
                    </div>
                    <div class="appointment-details">
                        <div class="detail-item">
                            <i class="fas fa-calendar"></i>
                            <span>${new Date(appointment.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-clock"></i>
                            <span>${appointment.time}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-video"></i>
                            <span>${appointment.type === 'video' ? 'Video Consultation' : 'Audio Consultation'}</span>
                        </div>
                        ${doctor?.specialty ? `
                        <div class="detail-item">
                            <i class="fas fa-stethoscope"></i>
                            <span>${doctor.specialty}</span>
                        </div>` : ''}
                    </div>
                    ${appointment.symptoms ? `
                    <div class="appointment-symptoms">
                        <strong>Reason for visit:</strong>
                        <p>${appointment.symptoms}</p>
                    </div>` : ''}
                    ${appointment.status === 'confirmed' ? `
                    <div class="appointment-actions">
                        <button class="btn btn-primary btn-sm" onclick="app.joinConsultation(${appointment.id})">
                            <i class="fas fa-video"></i> Join Consultation
                        </button>
                    </div>` : ''}
                </div>
            `;
        }).join('');
    }

    loadMedicalRecords() {
        const container = document.getElementById('medical-records');
        const records = this.data.medicalRecords.filter(r => r.patientId === this.currentUser.id);
        
        if (records.length === 0) {
            container.innerHTML = '<p>No medical records found.</p>';
            return;
        }

        container.innerHTML = records.map(record => `
            <div class="record-card">
                <h4>${record.title}</h4>
                <p><strong>Date:</strong> ${record.date}</p>
                <p><strong>Doctor:</strong> ${record.doctorName}</p>
                <p><strong>Diagnosis:</strong> ${record.diagnosis}</p>
                <p><strong>Treatment:</strong> ${record.treatment}</p>
            </div>
        `).join('');
    }

    loadPatientPrescriptions() {
        const container = document.getElementById('patient-prescriptions');
        const prescriptions = this.data.prescriptions.filter(p => p.patientId === this.currentUser.id);
        
        if (prescriptions.length === 0) {
            container.innerHTML = '<p>No prescriptions found.</p>';
            return;
        }

        container.innerHTML = prescriptions.map(prescription => `
            <div class="prescription-card">
                <h4>Prescription #${prescription.id}</h4>
                <p><strong>Date:</strong> ${prescription.date}</p>
                <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
                <p><strong>Medications:</strong></p>
                <pre>${prescription.medications}</pre>
                ${prescription.instructions ? `<p><strong>Instructions:</strong> ${prescription.instructions}</p>` : ''}
                <p><strong>Status:</strong> <span class="status ${prescription.status || 'pending'}">${prescription.status || 'pending'}</span></p>
            </div>
        `).join('');
    }

    loadLabReports() {
        const container = document.getElementById('patient-lab-reports');
        const reports = this.data.labReports.filter(r => r.patientId === this.currentUser.id);
        
        if (reports.length === 0) {
            container.innerHTML = '<p>No lab reports found.</p>';
            return;
        }

        container.innerHTML = reports.map(report => `
            <div class="record-card">
                <h4>${report.testName}</h4>
                <p><strong>Date:</strong> ${report.date}</p>
                <p><strong>Results:</strong> ${report.results}</p>
                <p><strong>Reference Range:</strong> ${report.referenceRange}</p>
                <p><strong>Status:</strong> <span class="status ${report.status}">${report.status}</span></p>
            </div>
        `).join('');
    }

    // Doctor Functions
    loadDoctorData() {
        this.populatePatientSelect();
        this.loadDoctorAppointments();
    }

    populatePatientSelect() {
        const select = document.getElementById('patient-select');
        const patients = this.data.users.filter(u => u.role === 'patient');
        select.innerHTML = '<option value="">Choose Patient</option>';
        patients.forEach(patient => {
            select.innerHTML += `<option value="${patient.id}">${patient.name}</option>`;
        });
    }

    loadDoctorAppointments() {
        const container = document.getElementById('doctor-appointments-list');
        const appointments = this.data.appointments.filter(a => a.doctorId === this.currentUser.id);
        
        if (appointments.length === 0) {
            container.innerHTML = '<p>No appointments found.</p>';
            return;
        }

        container.innerHTML = appointments.map(appointment => {
            const patient = this.data.users.find(u => u.id === appointment.patientId);
            return `
                <div class="appointment-card">
                    <h4>${patient ? patient.name : 'Unknown Patient'}</h4>
                    <p><strong>Date:</strong> ${appointment.date}</p>
                    <p><strong>Time:</strong> ${appointment.time}</p>
                    <p><strong>Type:</strong> ${appointment.type}</p>
                    <p><strong>Status:</strong> <span class="status ${appointment.status}">${appointment.status}</span></p>
                    ${appointment.symptoms ? `<p><strong>Symptoms:</strong> ${appointment.symptoms}</p>` : ''}
                    <button class="btn btn-primary" onclick="app.updateAppointmentStatus(${appointment.id}, 'confirmed')">Confirm</button>
                    <button class="btn btn-secondary" onclick="app.updateAppointmentStatus(${appointment.id}, 'completed')">Complete</button>
                </div>
            `;
        }).join('');
    }

    updateAppointmentStatus(appointmentId, status) {
        const appointment = this.data.appointments.find(a => a.id === appointmentId);
        if (appointment) {
            appointment.status = status;
            this.saveData();
            this.showNotification(`Appointment ${status}!`, 'success');
            this.loadDoctorAppointments();
        }
    }

    handlePrescriptionCreation(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const prescription = {
            id: Date.now(),
            patientId: parseInt(formData.get('patient')),
            doctorId: this.currentUser.id,
            doctorName: this.currentUser.name,
            date: formData.get('date'),
            medications: formData.get('medications'),
            instructions: formData.get('instructions'),
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        this.data.prescriptions.push(prescription);
        this.saveData();
        this.showNotification('Prescription created successfully!', 'success');
        e.target.reset();
    }

    loadDoctorPatientRecords() {
        const container = document.getElementById('doctor-patient-records');
        const doctorAppointments = this.data.appointments.filter(a => a.doctorId === this.currentUser.id);
        const patientIds = [...new Set(doctorAppointments.map(a => a.patientId))];
        
        if (patientIds.length === 0) {
            container.innerHTML = '<p>No patient records found.</p>';
            return;
        }

        container.innerHTML = patientIds.map(patientId => {
            const patient = this.data.users.find(u => u.id === patientId);
            const appointments = doctorAppointments.filter(a => a.patientId === patientId);
            return `
                <div class="record-card">
                    <h4>${patient ? patient.name : 'Unknown Patient'}</h4>
                    <p><strong>Total Appointments:</strong> ${appointments.length}</p>
                    <p><strong>Last Visit:</strong> ${appointments[appointments.length - 1]?.date || 'N/A'}</p>
                    <button class="btn btn-primary" onclick="app.viewPatientHistory(${patientId})">View History</button>
                </div>
            `;
        }).join('');
    }

    // Pharmacist Functions
    loadPharmacistData() {
        this.loadPharmacistPrescriptions();
    }

    loadPharmacistPrescriptions() {
        const container = document.getElementById('pharmacist-prescriptions');
        const prescriptions = this.data.prescriptions;
        
        if (prescriptions.length === 0) {
            container.innerHTML = '<p>No prescriptions found.</p>';
            return;
        }

        container.innerHTML = prescriptions.map(prescription => {
            const patient = this.data.users.find(u => u.id === prescription.patientId);
            return `
                <div class="prescription-card">
                    <h4>Prescription #${prescription.id}</h4>
                    <p><strong>Patient:</strong> ${patient ? patient.name : 'Unknown'}</p>
                    <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
                    <p><strong>Date:</strong> ${prescription.date}</p>
                    <p><strong>Medications:</strong></p>
                    <pre>${prescription.medications}</pre>
                    <p><strong>Status:</strong> <span class="status ${prescription.status}">${prescription.status}</span></p>
                    <button class="btn btn-primary" onclick="app.updatePrescriptionStatus(${prescription.id}, 'filled')">Mark as Filled</button>
                </div>
            `;
        }).join('');
    }

    updatePrescriptionStatus(prescriptionId, status) {
        const prescription = this.data.prescriptions.find(p => p.id === prescriptionId);
        if (prescription) {
            prescription.status = status;
            this.saveData();
            this.showNotification(`Prescription ${status}!`, 'success');
            this.loadPharmacistPrescriptions();
        }
    }

    handleMedicationInfo(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        const medication = {
            id: Date.now(),
            name: formData.get('name'),
            info: formData.get('info'),
            addedBy: this.currentUser.id,
            createdAt: new Date().toISOString()
        };

        this.data.medications.push(medication);
        this.saveData();
        this.showNotification('Medication information added!', 'success');
        this.loadMedicationInfo();
        e.target.reset();
    }

    loadMedicationInfo() {
        const container = document.getElementById('medication-list');
        const medications = this.data.medications;
        
        if (medications.length === 0) {
            container.innerHTML = '<p>No medication information found.</p>';
            return;
        }

        container.innerHTML = medications.map(medication => `
            <div class="record-card">
                <h4>${medication.name}</h4>
                <p>${medication.info}</p>
                <small>Added: ${new Date(medication.createdAt).toLocaleDateString()}</small>
            </div>
        `).join('');
    }

    // Admin Functions
    loadAdminData() {
        this.loadUserManagement();
        this.updateSecurityStats();
        this.loadCertifications();
    }
    
    loadCertifications() {
        // Certifications are static content, already loaded in HTML
        // This function can be used for dynamic certification management in the future
        this.showNotification('Certifications loaded successfully', 'success');
    }

    loadUserManagement() {
        const container = document.getElementById('users-list');
        const users = this.data.users;
        
        container.innerHTML = users.map(user => `
            <div class="user-card">
                <h4>${user.name}</h4>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Role:</strong> ${user.role}</p>
                <p><strong>ID:</strong> ${user.id}</p>
                <button class="btn btn-secondary" onclick="app.toggleUserStatus(${user.id})">Toggle Status</button>
            </div>
        `).join('');
    }

    updateSecurityStats() {
        document.getElementById('active-sessions').textContent = this.data.users.length;
        document.getElementById('failed-logins').textContent = '0';
    }

    // Utility Functions
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.innerHTML = `
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                'fa-info-circle'
            }"></i>
            <span>${message}</span>
        `;
        notification.className = `notification ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 4000);
    }
    
    addLoadingState() {
        document.body.classList.add('loading');
    }
    
    removeLoadingState() {
        document.body.classList.remove('loading');
    }

    showLogin() {
        this.showPage('login');
    }

    showRegister() {
        this.showPage('register');
    }
}

// Global Functions
function showPage(pageId) {
    app.showPage(pageId);
}

function showTab(tabId) {
    app.showTab(tabId);
}

function showLogin() {
    app.showLogin();
}

function showRegister() {
    app.showRegister();
}

function logout() {
    app.logout();
}

// Initialize Application
const app = new MediConnectApp();

// Navigation click handlers
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('href').substring(1);
            showPage(pageId);
        });
    });
});