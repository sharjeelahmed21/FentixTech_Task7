document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');
    const tableBody = document.getElementById('studentTableBody');
    const emptyState = document.getElementById('emptyState');
    const submitBtn = form.querySelector('.submit-btn');
    
    // State management
    let students = JSON.parse(localStorage.getItem('students')) || [];
    let editingId = null;

    // Initialize UI
    renderTable();

    // Form Submission Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            const studentData = {
                name: document.getElementById('fullName').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                course: document.getElementById('course').value.trim()
            };

            if (editingId) {
                // Update existing student
                const index = students.findIndex(s => s.id === editingId);
                if (index !== -1) {
                    students[index] = { ...studentData, id: editingId };
                }
                editingId = null;
                submitBtn.textContent = 'Register Student';
            } else {
                // Add new student
                studentData.id = Date.now().toString(); // Generate unique ID
                students.push(studentData);
            }

            saveData();
            renderTable();
            
            // Reset form and validation states
            form.reset();
            resetValidation();
        }
    });

    // Validation Function
    function validateForm() {
        let isValid = true;
        
        const nameInput = document.getElementById('fullName');
        const emailInput = document.getElementById('email');
        const phoneInput = document.getElementById('phone');
        const courseInput = document.getElementById('course');

        // Reset previous validation classes
        resetValidation();

        // Validate Name (minimum 3 characters)
        if (nameInput.value.trim().length < 3) {
            setInvalid(nameInput);
            isValid = false;
        } else {
            setValid(nameInput);
        }

        // Validate Email (regex for basic email format)
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
            setInvalid(emailInput);
            isValid = false;
        } else {
            setValid(emailInput);
        }

        // Validate Phone (basic 10-digit check, allowing optional spaces/dashes)
        const phoneRegex = /^[\d\s\-]{10,14}$/;
        const cleanPhone = phoneInput.value.replace(/[\s\-]/g, '');
        if (cleanPhone.length < 10 || !phoneRegex.test(phoneInput.value.trim())) {
            setInvalid(phoneInput);
            isValid = false;
        } else {
            setValid(phoneInput);
        }

        // Validate Course (not empty)
        if (courseInput.value.trim() === '') {
            setInvalid(courseInput);
            isValid = false;
        } else {
            setValid(courseInput);
        }

        return isValid;
    }

    function setInvalid(element) {
        element.classList.add('is-invalid');
        element.classList.remove('is-valid');
    }

    function setValid(element) {
        element.classList.remove('is-invalid');
        element.classList.add('is-valid');
    }

    function resetValidation() {
        const inputs = form.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.classList.remove('is-invalid', 'is-valid');
        });
    }

    // Render Table
    function renderTable() {
        tableBody.innerHTML = '';
        
        if (students.length === 0) {
            emptyState.style.display = 'block';
            document.querySelector('.table').style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            document.querySelector('.table').style.display = 'table';
            
            students.forEach((student) => {
                const tr = document.createElement('tr');
                tr.className = 'student-row';
                tr.innerHTML = `
                    <td class="fw-medium">${escapeHTML(student.name)}</td>
                    <td>${escapeHTML(student.email)}</td>
                    <td>${escapeHTML(student.phone)}</td>
                    <td><span class="badge bg-secondary bg-opacity-10 text-secondary border border-secondary-subtle px-2 py-1 rounded-pill">${escapeHTML(student.course)}</span></td>
                    <td class="text-end">
                        <button class="btn action-btn edit-btn me-2" onclick="editStudent('${student.id}')">
                            Edit
                        </button>
                        <button class="btn action-btn delete-btn" onclick="deleteStudent('${student.id}')">
                            Delete
                        </button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
        }
    }

    // Save to Local Storage
    function saveData() {
        localStorage.setItem('students', JSON.stringify(students));
    }

    // Expose edit and delete functions to global scope for onclick handlers
    window.editStudent = (id) => {
        const student = students.find(s => s.id === id);
        if (student) {
            document.getElementById('fullName').value = student.name;
            document.getElementById('email').value = student.email;
            document.getElementById('phone').value = student.phone;
            document.getElementById('course').value = student.course;
            
            editingId = id;
            submitBtn.textContent = 'Update Student';
            
            // Scroll to form smoothly
            form.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // Reset validation visuals when editing
            resetValidation();
        }
    };

    window.deleteStudent = (id) => {
        if (confirm('Are you sure you want to delete this student record?')) {
            students = students.filter(s => s.id !== id);
            saveData();
            
            // If deleting the currently edited student, reset the form
            if (editingId === id) {
                form.reset();
                editingId = null;
                submitBtn.textContent = 'Register Student';
                resetValidation();
            }
            
            renderTable();
        }
    };

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
