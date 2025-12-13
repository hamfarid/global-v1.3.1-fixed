// Dashboard JavaScript
let allReports = [];
let resultsChart = null;
let scoresChart = null;

// Load reports on page load
document.addEventListener('DOMContentLoaded', () => {
    loadReports();
});

async function loadReports() {
    try {
        // Simulate loading reports (in real implementation, fetch from ../reports/)
        const mockReports = generateMockReports();
        allReports = mockReports;
        
        updateStats();
        updateCharts();
        displayReports();
    } catch (error) {
        console.error('Error loading reports:', error);
        document.getElementById('reportsList').innerHTML = 
            '<p class="loading">❌ فشل تحميل التقارير</p>';
    }
}

function generateMockReports() {
    return [
        {
            name: 'CSRF Protection Test',
            grade: 'A+',
            score: 95,
            timestamp: new Date().toISOString(),
            passed: 5,
            failed: 0,
            warnings: 1,
            total: 6
        },
        {
            name: 'XSS Detection Test',
            grade: 'A',
            score: 88,
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            passed: 4,
            failed: 1,
            warnings: 1,
            total: 6
        },
        {
            name: 'CORS Configuration Test',
            grade: 'B',
            score: 75,
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            passed: 4,
            failed: 1,
            warnings: 1,
            total: 6
        },
        {
            name: 'Session Management Test',
            grade: 'A',
            score: 85,
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            passed: 5,
            failed: 0,
            warnings: 1,
            total: 6
        },
        {
            name: 'API Rate Limiting Test',
            grade: 'A+',
            score: 92,
            timestamp: new Date(Date.now() - 14400000).toISOString(),
            passed: 4,
            failed: 0,
            warnings: 1,
            total: 5
        }
    ];
}

function updateStats() {
    const totalTests = allReports.reduce((sum, r) => sum + r.total, 0);
    const passedTests = allReports.reduce((sum, r) => sum + r.passed, 0);
    const failedTests = allReports.reduce((sum, r) => sum + r.failed, 0);
    const warningTests = allReports.reduce((sum, r) => sum + r.warnings, 0);
    
    document.getElementById('totalTests').textContent = totalTests;
    document.getElementById('passedTests').textContent = passedTests;
    document.getElementById('failedTests').textContent = failedTests;
    document.getElementById('warningTests').textContent = warningTests;
    
    // Animate numbers
    animateValue('totalTests', 0, totalTests, 1000);
    animateValue('passedTests', 0, passedTests, 1000);
    animateValue('failedTests', 0, failedTests, 1000);
    animateValue('warningTests', 0, warningTests, 1000);
}

function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

function updateCharts() {
    // Results distribution chart
    const totalPassed = allReports.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = allReports.reduce((sum, r) => sum + r.failed, 0);
    const totalWarnings = allReports.reduce((sum, r) => sum + r.warnings, 0);
    
    const ctx1 = document.getElementById('resultsChart');
    if (resultsChart) resultsChart.destroy();
    
    resultsChart = new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: ['نجح', 'فشل', 'تحذيرات'],
            datasets: [{
                data: [totalPassed, totalFailed, totalWarnings],
                backgroundColor: ['#00C851', '#ff4444', '#ffbb33']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    // Scores chart
    const ctx2 = document.getElementById('scoresChart');
    if (scoresChart) scoresChart.destroy();
    
    scoresChart = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: allReports.map(r => r.name),
            datasets: [{
                label: 'الدرجة',
                data: allReports.map(r => r.score),
                backgroundColor: allReports.map(r => {
                    if (r.score >= 90) return '#00C851';
                    if (r.score >= 80) return '#2BBBAD';
                    if (r.score >= 70) return '#ffbb33';
                    return '#ff4444';
                })
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function displayReports() {
    const reportsList = document.getElementById('reportsList');
    
    if (allReports.length === 0) {
        reportsList.innerHTML = '<p class="loading">لا توجد تقارير متاحة</p>';
        return;
    }
    
    reportsList.innerHTML = allReports.map(report => `
        <div class="report-item" onclick="viewReport('${report.name}')">
            <div class="report-header">
                <div class="report-title">${report.name}</div>
                <div class="report-grade grade-${report.grade.toLowerCase().replace('+', '')}">${report.grade}</div>
            </div>
            <div class="report-details">
                <span>📊 الدرجة: ${report.score}/100</span>
                <span>✅ نجح: ${report.passed}</span>
                <span>❌ فشل: ${report.failed}</span>
                <span>⚠️ تحذيرات: ${report.warnings}</span>
                <span>🕐 ${formatDate(report.timestamp)}</span>
            </div>
        </div>
    `).join('');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function viewReport(reportName) {
    alert(`عرض تفاصيل: ${reportName}\n\nهذه الميزة ستفتح التقرير الكامل في نافذة جديدة.`);
}

function exportPDF() {
    alert('🔄 جاري تصدير التقرير إلى PDF...\n\nهذه الميزة ستقوم بإنشاء ملف PDF يحتوي على جميع نتائج الاختبارات.');
    
    // In real implementation, use jsPDF to generate PDF
    // const { jsPDF } = window.jspdf;
    // const doc = new jsPDF();
    // doc.text('Ultimate Testing Report', 10, 10);
    // doc.save('testing-report.pdf');
}

function compareReports() {
    const section = document.getElementById('comparisonSection');
    if (section.style.display === 'none') {
        section.style.display = 'block';
        section.scrollIntoView({ behavior: 'smooth' });
        
        // Create comparison chart
        const comparisonData = allReports.map(r => ({
            name: r.name,
            score: r.score,
            passed: r.passed,
            failed: r.failed
        }));
        
        section.innerHTML = `
            <h2>📊 مقارنة التقارير</h2>
            <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-top: 20px;">
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #667eea; color: white;">
                            <th style="padding: 15px; text-align: right;">اسم الاختبار</th>
                            <th style="padding: 15px; text-align: center;">الدرجة</th>
                            <th style="padding: 15px; text-align: center;">نجح</th>
                            <th style="padding: 15px; text-align: center;">فشل</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${comparisonData.map(r => `
                            <tr style="border-bottom: 1px solid #ddd;">
                                <td style="padding: 15px;">${r.name}</td>
                                <td style="padding: 15px; text-align: center; font-weight: bold;">${r.score}/100</td>
                                <td style="padding: 15px; text-align: center; color: #00C851;">${r.passed}</td>
                                <td style="padding: 15px; text-align: center; color: #ff4444;">${r.failed}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } else {
        section.style.display = 'none';
    }
}

