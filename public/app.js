const API_BASE = '/api';

// State management
let currentUser = null;
let authToken = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

// Check if user is already logged in
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        authToken = token;
        currentUser = JSON.parse(user);
        redirectByRole();
    } else {
        showPage('login-page');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Auth forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('signup-form').addEventListener('submit', handleSignup);
    document.getElementById('show-signup').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('signup-page');
    });
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('login-page');
    });

    // Logout buttons
    document.getElementById('employee-logout')?.addEventListener('click', handleLogout);
    document.getElementById('hod-logout')?.addEventListener('click', handleLogout);

    // Dashboard tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });

    // Booking form
    document.getElementById('booking-form')?.addEventListener('submit', handleBookingSubmit);

    // Schedule date
    document.getElementById('load-schedule')?.addEventListener('click', loadSchedule);
    
    // Set today's date as default for date inputs
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('booking-date')?.setAttribute('min', today);
    document.getElementById('schedule-date')?.setAttribute('min', today);
    document.getElementById('schedule-date')?.setAttribute('value', today);
}

// Show specific page
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId)?.classList.remove('hidden');
}

// Switch tab
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`)?.classList.add('active');

    // Load data based on tab
    if (currentUser) {
        if (currentUser.role === 'EMPLOYEE') {
            if (tabName === 'rooms') loadRooms();
            if (tabName === 'book') {
                loadRoomsForBooking();
                loadMyBookings();
            }
            if (tabName === 'my-bookings') loadMyBookings();
        } else if (currentUser.role === 'HOD') {
            if (tabName === 'pending') loadPendingBookings();
            if (tabName === 'schedule') loadSchedule();
        }
    }
}

// API helper
async function apiCall(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    } catch (error) {
        throw error;
    }
}

// Auth handlers
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        errorDiv.classList.remove('show');
        const data = await apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        authToken = data.token;
        currentUser = data.user;
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        redirectByRole();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const fullName = document.getElementById('signup-name').value;
    const officialEmail = document.getElementById('signup-email').value;
    const department = document.getElementById('signup-department').value;
    const password = document.getElementById('signup-password').value;
    const errorDiv = document.getElementById('signup-error');

    try {
        errorDiv.classList.remove('show');
        const data = await apiCall('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ fullName, officialEmail, department, password })
        });

        authToken = data.token;
        currentUser = data.user;
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('user', JSON.stringify(currentUser));

        redirectByRole();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

function handleLogout() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    showPage('login-page');
}

function redirectByRole() {
    if (currentUser.role === 'HOD') {
        showHODDashboard();
    } else {
        showEmployeeDashboard();
    }
}

function showEmployeeDashboard() {
    showPage('employee-dashboard');
    document.getElementById('employee-name').textContent = currentUser.fullName;
    loadRooms();
}

function showHODDashboard() {
    showPage('hod-dashboard');
    document.getElementById('hod-name').textContent = currentUser.fullName;
    loadPendingBookings();
}

// Load rooms
async function loadRooms() {
    try {
        const rooms = await apiCall('/rooms');
        const container = document.getElementById('rooms-list');
        
        if (rooms.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No rooms available</h4></div>';
            return;
        }

        container.innerHTML = rooms.map(room => `
            <div class="room-card">
                <h4>${room.name}</h4>
                <p>Capacity: ${room.capacity} people</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
}

async function loadRoomsForBooking() {
    try {
        const rooms = await apiCall('/rooms');
        const select = document.getElementById('booking-room');
        select.innerHTML = '<option value="">Select a room</option>' +
            rooms.map(room => `<option value="${room._id}">${room.name} (${room.capacity} people)</option>`).join('');
    } catch (error) {
        console.error('Error loading rooms:', error);
    }
}

// Handle booking submission
async function handleBookingSubmit(e) {
    e.preventDefault();
    const roomId = document.getElementById('booking-room').value;
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('booking-start-time').value;
    const durationMinutes = parseInt(document.getElementById('booking-duration').value);
    const purpose = document.getElementById('booking-purpose').value;

    const errorDiv = document.getElementById('booking-error');
    const successDiv = document.getElementById('booking-success');

    try {
        errorDiv.classList.remove('show');
        successDiv.classList.remove('show');

        // Convert time format from HH:MM to HH:mm if needed
        const timeParts = startTime.split(':');
        const formattedTime = `${timeParts[0]}:${timeParts[1]}`;

        await apiCall('/bookings', {
            method: 'POST',
            body: JSON.stringify({
                roomId,
                date,
                startTime: formattedTime,
                durationMinutes,
                purpose
            })
        });

        successDiv.textContent = 'Booking request submitted successfully!';
        successDiv.classList.add('show');
        
        // Reset form
        e.target.reset();
        document.getElementById('booking-duration').value = 60;
        
        // Refresh bookings
        setTimeout(() => {
            switchTab('my-bookings');
        }, 1500);
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

// Load my bookings
async function loadMyBookings() {
    try {
        const bookings = await apiCall('/bookings/my-bookings');
        const container = document.getElementById('my-bookings-list');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No bookings yet</h4><p>Book a room to get started</p></div>';
            return;
        }

        container.innerHTML = bookings.map(booking => `
            <div class="booking-card">
                <div class="booking-header">
                    <h4>${booking.roomId.name}</h4>
                    <span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span>
                </div>
                <div class="booking-details">
                    <div class="booking-detail">
                        <label>Date</label>
                        <span>${formatDate(booking.date)}</span>
                    </div>
                    <div class="booking-detail">
                        <label>Time</label>
                        <span>${booking.startTime} - ${booking.endTime}</span>
                    </div>
                    <div class="booking-detail">
                        <label>Duration</label>
                        <span>${booking.durationMinutes} minutes</span>
                    </div>
                    <div class="booking-detail">
                        <label>Purpose</label>
                        <span>${booking.purpose}</span>
                    </div>
                    ${booking.approvedBy ? `
                    <div class="booking-detail">
                        <label>Approved By</label>
                        <span>${booking.approvedBy.fullName}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Load pending bookings (HOD)
async function loadPendingBookings() {
    try {
        const bookings = await apiCall('/bookings/pending');
        const container = document.getElementById('pending-bookings-list');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No pending bookings</h4><p>All requests have been processed</p></div>';
            return;
        }

        container.innerHTML = bookings.map(booking => `
            <div class="booking-card">
                <div class="booking-header">
                    <h4>${booking.roomId.name}</h4>
                    <span class="status-badge status-pending">${booking.status}</span>
                </div>
                <div class="booking-details">
                    <div class="booking-detail">
                        <label>Requested By</label>
                        <span>${booking.userId.fullName} (${booking.userId.department})</span>
                    </div>
                    <div class="booking-detail">
                        <label>Email</label>
                        <span>${booking.userId.email}</span>
                    </div>
                    <div class="booking-detail">
                        <label>Date</label>
                        <span>${formatDate(booking.date)}</span>
                    </div>
                    <div class="booking-detail">
                        <label>Time</label>
                        <span>${booking.startTime} - ${booking.endTime}</span>
                    </div>
                    <div class="booking-detail">
                        <label>Duration</label>
                        <span>${booking.durationMinutes} minutes</span>
                    </div>
                    <div class="booking-detail">
                        <label>Purpose</label>
                        <span>${booking.purpose}</span>
                    </div>
                </div>
                <div class="booking-actions">
                    <button class="btn btn-success" onclick="approveBooking('${booking._id}')">Approve</button>
                    <button class="btn btn-danger" onclick="rejectBooking('${booking._id}')">Reject</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading pending bookings:', error);
    }
}

// Approve booking
async function approveBooking(bookingId) {
    try {
        await apiCall(`/bookings/${bookingId}/approve`, {
            method: 'PATCH'
        });
        loadPendingBookings();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Reject booking
async function rejectBooking(bookingId) {
    if (!confirm('Are you sure you want to reject this booking?')) {
        return;
    }
    
    try {
        await apiCall(`/bookings/${bookingId}/reject`, {
            method: 'PATCH'
        });
        loadPendingBookings();
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load schedule (HOD)
async function loadSchedule() {
    const date = document.getElementById('schedule-date').value;
    
    if (!date) {
        alert('Please select a date');
        return;
    }

    try {
        const bookings = await apiCall(`/bookings/schedule/${date}`);
        const container = document.getElementById('schedule-list');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><h4>No bookings for this date</h4></div>';
            return;
        }

        // Group by room
        const grouped = {};
        bookings.forEach(booking => {
            const roomName = booking.roomId.name;
            if (!grouped[roomName]) {
                grouped[roomName] = [];
            }
            grouped[roomName].push(booking);
        });

        container.innerHTML = Object.entries(grouped).map(([roomName, roomBookings]) => `
            <div class="booking-card" style="margin-bottom: 20px;">
                <h4 style="color: #667eea; margin-bottom: 15px;">${roomName}</h4>
                ${roomBookings.map(booking => `
                    <div style="padding: 10px; background: #f8f9fa; border-radius: 8px; margin-bottom: 10px;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <strong>${booking.userId.fullName}</strong> (${booking.userId.department})
                                <br>
                                <small style="color: #666;">${booking.startTime} - ${booking.endTime}</small>
                            </div>
                            <span class="status-badge status-approved">${booking.status}</span>
                        </div>
                        <div style="margin-top: 8px; color: #666; font-size: 14px;">
                            ${booking.purpose}
                        </div>
                    </div>
                `).join('')}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading schedule:', error);
        alert('Error loading schedule: ' + error.message);
    }
}

// Helper function to format date
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Make functions available globally for onclick handlers
window.approveBooking = approveBooking;
window.rejectBooking = rejectBooking;

