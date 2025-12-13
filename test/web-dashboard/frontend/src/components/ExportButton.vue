<template>
  <div class="export-button">
    <button @click="toggleMenu" class="btn-export" :class="{ active: showMenu }">
      <span class="export-icon">📥</span>
      <span class="export-text">تصدير</span>
      <span class="dropdown-arrow">▼</span>
    </button>

    <div v-if="showMenu" class="export-menu">
      <button @click="exportPDF" class="menu-item" :disabled="exporting">
        <span class="menu-icon">📄</span>
        <span class="menu-text">تصدير PDF</span>
      </button>
      <button @click="exportJSON" class="menu-item" :disabled="exporting">
        <span class="menu-icon">📋</span>
        <span class="menu-text">تصدير JSON</span>
      </button>
      <button @click="exportCSV" class="menu-item" :disabled="exporting">
        <span class="menu-icon">📊</span>
        <span class="menu-text">تصدير CSV</span>
      </button>
    </div>

    <div v-if="exporting" class="export-overlay">
      <div class="export-spinner"></div>
      <p>جاري التصدير...</p>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

export default {
  name: 'ExportButton',
  props: {
    data: {
      type: Object,
      required: true
    },
    filename: {
      type: String,
      default: 'test-report'
    },
    type: {
      type: String,
      default: 'analysis', // 'analysis', 'monitoring', 'comparison'
      validator: (value) => ['analysis', 'monitoring', 'comparison', 'tests'].includes(value)
    }
  },
  setup(props) {
    const showMenu = ref(false)
    const exporting = ref(false)

    const toggleMenu = () => {
      showMenu.value = !showMenu.value
    }

    const closeMenu = () => {
      showMenu.value = false
    }

    const exportPDF = async () => {
      exporting.value = true
      closeMenu()

      try {
        // Create PDF with RTL support
        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        })

        // Add Arabic font support (simplified - in production use proper Arabic font)
        const pageWidth = doc.internal.pageSize.getWidth()
        const pageHeight = doc.internal.pageSize.getHeight()
        let yPos = 20

        // Title
        doc.setFontSize(20)
        doc.text('Ultimate Security Testing Dashboard', pageWidth / 2, yPos, { align: 'center' })
        yPos += 15

        // Report Type
        doc.setFontSize(14)
        const reportTypes = {
          analysis: 'Analysis Report',
          monitoring: 'Monitoring Report',
          comparison: 'Comparison Report',
          tests: 'Tests Report'
        }
        doc.text(reportTypes[props.type] || 'Report', pageWidth / 2, yPos, { align: 'center' })
        yPos += 10

        // Date
        doc.setFontSize(10)
        const date = new Date().toLocaleString('en-US')
        doc.text(`Generated: ${date}`, pageWidth / 2, yPos, { align: 'center' })
        yPos += 15

        // Content based on type
        if (props.type === 'analysis' && props.data.analysisResults) {
          const results = props.data.analysisResults

          // Overall Score
          doc.setFontSize(12)
          doc.text(`Overall Score: ${results.overallScore}/100`, 20, yPos)
          yPos += 10

          // DNS Information
          if (results.dns) {
            doc.setFontSize(11)
            doc.text('DNS Information:', 20, yPos)
            yPos += 7
            doc.setFontSize(9)
            doc.text(`Hostname: ${results.dns.hostname}`, 25, yPos)
            yPos += 5
            if (results.dns.records.A) {
              doc.text(`IPv4: ${results.dns.records.A.join(', ')}`, 25, yPos)
              yPos += 5
            }
          }

          // SSL Information
          if (results.ssl) {
            yPos += 5
            doc.setFontSize(11)
            doc.text('SSL/TLS Information:', 20, yPos)
            yPos += 7
            doc.setFontSize(9)
            doc.text(`Grade: ${results.ssl.grade}`, 25, yPos)
            yPos += 5
            doc.text(`TLS Version: ${results.ssl.tlsVersion}`, 25, yPos)
            yPos += 5
          }

          // Performance
          if (results.performance) {
            yPos += 5
            doc.setFontSize(11)
            doc.text('Performance:', 20, yPos)
            yPos += 7
            doc.setFontSize(9)
            doc.text(`TTFB: ${results.performance.ttfb}ms`, 25, yPos)
            yPos += 5
            doc.text(`Total Time: ${results.performance.totalTime}ms`, 25, yPos)
            yPos += 5
            doc.text(`Performance Score: ${results.performance.performanceScore}/100`, 25, yPos)
            yPos += 5
          }

          // Security
          if (results.security) {
            yPos += 5
            doc.setFontSize(11)
            doc.text('Security:', 20, yPos)
            yPos += 7
            doc.setFontSize(9)
            doc.text(`Security Score: ${results.security.securityScore}/100`, 25, yPos)
            yPos += 5
            doc.text(`Headers Present: ${results.security.headersPresent.length}`, 25, yPos)
            yPos += 5
            doc.text(`Headers Missing: ${results.security.headersMissing.length}`, 25, yPos)
            yPos += 5
          }
        } else if (props.type === 'monitoring' && props.data.stats) {
          // Monitoring Stats
          doc.setFontSize(12)
          doc.text('Test Statistics:', 20, yPos)
          yPos += 10

          const tableData = [
            ['Total Tests', props.data.stats.totalTests.toString()],
            ['Passed', props.data.stats.totalPassed.toString()],
            ['Failed', props.data.stats.totalFailed.toString()],
            ['Warnings', props.data.stats.totalWarnings.toString()]
          ]

          doc.autoTable({
            startY: yPos,
            head: [['Metric', 'Value']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [102, 126, 234] }
          })
        } else if (props.type === 'comparison' && props.data.comparisonResult) {
          // Comparison Results
          const comp = props.data.comparisonResult

          doc.setFontSize(12)
          doc.text('Comparison Results:', 20, yPos)
          yPos += 10

          const tableData = [
            ['Metric', 'Report 1', 'Report 2', 'Change'],
            ['Score', `${comp.report1.score}/100`, `${comp.report2.score}/100`, `${comp.changes.score > 0 ? '+' : ''}${comp.changes.score}`],
            ['Passed', comp.report1.passed.toString(), comp.report2.passed.toString(), `${comp.changes.passed > 0 ? '+' : ''}${comp.changes.passed}`],
            ['Failed', comp.report1.failed.toString(), comp.report2.failed.toString(), `${comp.changes.failed > 0 ? '+' : ''}${comp.changes.failed}`],
            ['Warnings', comp.report1.warnings.toString(), comp.report2.warnings.toString(), `${comp.changes.warnings > 0 ? '+' : ''}${comp.changes.warnings}`]
          ]

          doc.autoTable({
            startY: yPos,
            head: [tableData[0]],
            body: tableData.slice(1),
            theme: 'grid',
            headStyles: { fillColor: [102, 126, 234] }
          })
        }

        // Save PDF
        doc.save(`${props.filename}.pdf`)
      } catch (error) {
        console.error('Error exporting PDF:', error)
        alert('خطأ في تصدير PDF: ' + error.message)
      } finally {
        exporting.value = false
      }
    }

    const exportJSON = () => {
      exporting.value = true
      closeMenu()

      try {
        const jsonData = JSON.stringify(props.data, null, 2)
        const blob = new Blob([jsonData], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${props.filename}.json`
        link.click()
        URL.revokeObjectURL(url)
      } catch (error) {
        console.error('Error exporting JSON:', error)
        alert('خطأ في تصدير JSON: ' + error.message)
      } finally {
        exporting.value = false
      }
    }

    const exportCSV = () => {
      exporting.value = true
      closeMenu()

      try {
        let csvContent = ''

        if (props.type === 'analysis' && props.data.analysisResults) {
          const results = props.data.analysisResults
          csvContent = 'Category,Metric,Value\n'
          csvContent += `Overall,Score,${results.overallScore}\n`
          
          if (results.dns) {
            csvContent += `DNS,Hostname,${results.dns.hostname}\n`
            if (results.dns.records.A) {
              csvContent += `DNS,IPv4,${results.dns.records.A.join(';')}\n`
            }
          }

          if (results.ssl) {
            csvContent += `SSL,Grade,${results.ssl.grade}\n`
            csvContent += `SSL,TLS Version,${results.ssl.tlsVersion}\n`
          }

          if (results.performance) {
            csvContent += `Performance,TTFB,${results.performance.ttfb}\n`
            csvContent += `Performance,Total Time,${results.performance.totalTime}\n`
            csvContent += `Performance,Score,${results.performance.performanceScore}\n`
          }

          if (results.security) {
            csvContent += `Security,Score,${results.security.securityScore}\n`
            csvContent += `Security,Headers Present,${results.security.headersPresent.length}\n`
            csvContent += `Security,Headers Missing,${results.security.headersMissing.length}\n`
          }
        } else if (props.type === 'monitoring' && props.data.stats) {
          csvContent = 'Metric,Value\n'
          csvContent += `Total Tests,${props.data.stats.totalTests}\n`
          csvContent += `Passed,${props.data.stats.totalPassed}\n`
          csvContent += `Failed,${props.data.stats.totalFailed}\n`
          csvContent += `Warnings,${props.data.stats.totalWarnings}\n`
        } else if (props.type === 'comparison' && props.data.comparisonResult) {
          const comp = props.data.comparisonResult
          csvContent = 'Metric,Report 1,Report 2,Change\n'
          csvContent += `Score,${comp.report1.score},${comp.report2.score},${comp.changes.score}\n`
          csvContent += `Passed,${comp.report1.passed},${comp.report2.passed},${comp.changes.passed}\n`
          csvContent += `Failed,${comp.report1.failed},${comp.report2.failed},${comp.changes.failed}\n`
          csvContent += `Warnings,${comp.report1.warnings},${comp.report2.warnings},${comp.changes.warnings}\n`
        }

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${props.filename}.csv`
        link.click()
        URL.revokeObjectURL(url)
      } catch (error) {
        console.error('Error exporting CSV:', error)
        alert('خطأ في تصدير CSV: ' + error.message)
      } finally {
        exporting.value = false
      }
    }

    // Close menu when clicking outside
    if (typeof window !== 'undefined') {
      window.addEventListener('click', (e) => {
        if (!e.target.closest('.export-button')) {
          showMenu.value = false
        }
      })
    }

    return {
      showMenu,
      exporting,
      toggleMenu,
      closeMenu,
      exportPDF,
      exportJSON,
      exportCSV
    }
  }
}
</script>

<style scoped>
.export-button {
  position: relative;
  display: inline-block;
}

.btn-export {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-family: 'Cairo', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

.btn-export:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-export.active {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.export-icon {
  font-size: 1.2rem;
}

.export-text {
  font-weight: 600;
}

.dropdown-arrow {
  font-size: 0.8rem;
  transition: transform 0.3s ease;
}

.btn-export.active .dropdown-arrow {
  transform: rotate(180deg);
}

.export-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  z-index: 1000;
  min-width: 200px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.875rem 1.25rem;
  background: white;
  border: none;
  border-bottom: 1px solid #e2e8f0;
  cursor: pointer;
  font-family: 'Cairo', sans-serif;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  text-align: right;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover:not(:disabled) {
  background: linear-gradient(90deg, #f7fafc 0%, #edf2f7 100%);
  color: #667eea;
}

.menu-item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.menu-icon {
  font-size: 1.2rem;
}

.menu-text {
  font-weight: 500;
}

.export-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  color: white;
}

.export-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.export-overlay p {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0;
}
</style>

