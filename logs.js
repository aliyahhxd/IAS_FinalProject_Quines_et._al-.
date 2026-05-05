let logCounter = 0;

function addAuditLog(email, action, description, status) {
    const log = {
        id: ++logCounter,
        email,
        action,
        description,
        status,
        timestamp: new Date().toISOString()
    };
    
    const logs = JSON.parse(localStorage.getItem('gym_audit_logs') || '[]');
    logs.unshift(log); // Add to beginning (newest first)
    
    // Keep only last 1000 logs
    if (logs.length > 1000) {
        logs.length = 1000;
    }
    
    localStorage.setItem('gym_audit_logs', JSON.stringify(logs));
}

function getAuditLogs() {
    return JSON.parse(localStorage.getItem('gym_audit_logs') || '[]');
}

function displayLogs() {
    if (!requireAuth(['Admin'])) return;
    
    const logs = getAuditLogs();
    const tbody = document.querySelector('#logs-table tbody');
    tbody.innerHTML = '';
    
    logs.forEach(log => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${new Date(log.timestamp).toLocaleString()}</td>
            <td>${log.email}</td>
            <td>${log.action}</td>
            <td>${log.description}</td>
            <td><span class="status ${log.status.toLowerCase()}">${log.status}</span></td>
        `;
    });
}