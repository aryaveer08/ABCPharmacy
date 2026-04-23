let currentEditingId = null;

// Load medicines on page load
document.addEventListener('DOMContentLoaded', function () {
    loadMedicines();

    // Event listeners
    document.getElementById('searchBtn').addEventListener('click', searchMedicines);
    document.getElementById('clearSearchBtn').addEventListener('click', clearSearch);
    document.getElementById('searchInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            searchMedicines();
        }
    });

    document.getElementById('saveMedicineBtn').addEventListener('click', saveMedicine);
    document.getElementById('addMedicineModal').addEventListener('hidden.bs.modal', resetForm);
});

// Load all medicines from API
function loadMedicines() {
    fetch('/api/medicines')
        .then(response => {
            if (!response.ok) throw new Error('Failed to load medicines');
            return response.json();
        })
        .then(medicines => {
            displayMedicines(medicines);
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error loading medicines', 'danger');
        });
}

// Display medicines in the table
function displayMedicines(medicines) {
    const tableBody = document.getElementById('medicinesTableBody');
    tableBody.innerHTML = '';

    if (medicines.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No medicines found</td></tr>';
        return;
    }

    medicines.forEach(medicine => {
        const row = document.createElement('tr');
        
        // Calculate row background color
        let rowStyle = '';
        const today = new Date();
        const expiryDate = new Date(medicine.expiryDate);
        const daysUntilExpiry = Math.floor((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        let hasRedFlag = daysUntilExpiry < 30;
        let hasYellowFlag = medicine.quantity < 10;

        if (hasRedFlag) {
            rowStyle = 'background-color: #ffcccc;';
        } else if (hasYellowFlag) {
            rowStyle = 'background-color: #ffff99;';
        }

        const formattedPrice = parseFloat(medicine.price).toFixed(2);
        const formattedExpiryDate = new Date(medicine.expiryDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        row.style.cssText = rowStyle;
        row.innerHTML = `
            <td>${escapeHtml(medicine.fullName)}</td>
            <td>${escapeHtml(medicine.brand)}</td>
            <td>${medicine.quantity}</td>
            <td>?${formattedPrice}</td>
            <td>${formattedExpiryDate}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editMedicine(${medicine.id})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteMedicine(${medicine.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Search medicines
function searchMedicines() {
    const searchQuery = document.getElementById('searchInput').value.trim();
    if (searchQuery === '') {
        loadMedicines();
        return;
    }

    fetch(`/api/medicines/search?query=${encodeURIComponent(searchQuery)}`)
        .then(response => {
            if (!response.ok) throw new Error('Search failed');
            return response.json();
        })
        .then(medicines => {
            displayMedicines(medicines);
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error searching medicines', 'danger');
        });
}

// Clear search
function clearSearch() {
    document.getElementById('searchInput').value = '';
    loadMedicines();
}

// Edit medicine
function editMedicine(id) {
    fetch(`/api/medicines/${id}`)
        .then(response => {
            if (!response.ok) throw new Error('Failed to load medicine');
            return response.json();
        })
        .then(medicine => {
            currentEditingId = id;
            document.getElementById('fullName').value = medicine.fullName;
            document.getElementById('brand').value = medicine.brand;
            document.getElementById('quantity').value = medicine.quantity;
            document.getElementById('price').value = medicine.price.toFixed(2);
            document.getElementById('notes').value = medicine.notes;
            
            // Format date for input (YYYY-MM-DD)
            const expiryDate = new Date(medicine.expiryDate);
            const year = expiryDate.getFullYear();
            const month = String(expiryDate.getMonth() + 1).padStart(2, '0');
            const day = String(expiryDate.getDate()).padStart(2, '0');
            document.getElementById('expiryDate').value = `${year}-${month}-${day}`;

            document.getElementById('modalTitle').textContent = 'Edit Medicine';
            const modal = new bootstrap.Modal(document.getElementById('addMedicineModal'));
            modal.show();
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Error loading medicine details', 'danger');
        });
}

// Save medicine (add or update)
function saveMedicine() {
    if (!validateForm()) {
        showAlert('Please fill in all required fields', 'warning');
        return;
    }

    const medicineData = {
        fullName: document.getElementById('fullName').value.trim(),
        brand: document.getElementById('brand').value.trim(),
        quantity: parseInt(document.getElementById('quantity').value),
        price: parseFloat(document.getElementById('price').value),
        expiryDate: document.getElementById('expiryDate').value,
        notes: document.getElementById('notes').value.trim()
    };

    const isUpdate = currentEditingId !== null;
    const url = isUpdate ? `/api/medicines/${currentEditingId}` : '/api/medicines';
    const method = isUpdate ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(medicineData)
    })
        .then(response => {
            if (!response.ok) throw new Error(`Failed to ${isUpdate ? 'update' : 'add'} medicine`);
            return response.ok ? true : response.json();
        })
        .then(() => {
            showAlert(`Medicine ${isUpdate ? 'updated' : 'added'} successfully!`, 'success');
            bootstrap.Modal.getInstance(document.getElementById('addMedicineModal')).hide();
            loadMedicines();
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert(`Error ${isUpdate ? 'updating' : 'adding'} medicine`, 'danger');
        });
}

// Delete medicine
function deleteMedicine(id) {
    if (confirm('Are you sure you want to delete this medicine?')) {
        fetch(`/api/medicines/${id}`, {
            method: 'DELETE'
        })
            .then(response => {
                if (!response.ok) throw new Error('Failed to delete medicine');
                showAlert('Medicine deleted successfully!', 'success');
                loadMedicines();
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('Error deleting medicine', 'danger');
            });
    }
}

// Validate form
function validateForm() {
    return document.getElementById('fullName').value.trim() !== '' &&
           document.getElementById('brand').value.trim() !== '' &&
           document.getElementById('quantity').value !== '' &&
           document.getElementById('price').value !== '' &&
           document.getElementById('expiryDate').value !== '';
}

// Reset form
function resetForm() {
    document.getElementById('medicineForm').reset();
    currentEditingId = null;
    document.getElementById('modalTitle').textContent = 'Add New Medicine';
}

// Show alert
function showAlert(message, type) {
    // Create alert container if it doesn't exist
    let alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) {
        alertContainer = document.createElement('div');
        alertContainer.id = 'alertContainer';
        alertContainer.style.position = 'fixed';
        alertContainer.style.top = '20px';
        alertContainer.style.right = '20px';
        alertContainer.style.zIndex = '9999';
        document.body.appendChild(alertContainer);
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    alertContainer.appendChild(alertDiv);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
