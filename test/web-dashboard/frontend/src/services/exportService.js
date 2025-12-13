import jsPDF from 'jspdf'
import 'jspdf-autotable'

/**
 * Export service for generating PDF and CSV reports
 */
export const exportService = {
  /**
   * Generate PDF report
   * @param {Object} report - Report data
   * @param {Object} options - PDF options
   */
  async generatePDF(report, options = {}) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    const {
      title = 'Security Test Report',
      includeDetails = true,
      includeCharts = false
    } = options

    // Colors
    const primaryColor = [59, 130, 246]
    const successColor = [34, 197, 94]
    const warningColor = [234, 179, 8]
    const dangerColor = [239, 68, 68]
    const textColor = [31, 41, 55]

    // Header
    doc.setFillColor(...primaryColor)
    doc.rect(0, 0, 210, 40, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.text(title, 105, 20, { align: 'center' })
    
    doc.setFontSize(12)
    doc.text(`Generated: ${new Date().toLocaleString('ar-SA')}`, 105, 32, { align: 'center' })

    // Reset text color
    doc.setTextColor(...textColor)

    let yPos = 55

    // Summary Section
    doc.setFontSize(16)
    doc.setFont(undefined, 'bold')
    doc.text('Summary', 15, yPos)
    yPos += 10

    // Score Box
    const scoreBoxWidth = 60
    const scoreBoxHeight = 30
    const scoreX = 15
    
    // Score background
    const scoreColor = report.score >= 70 ? successColor : 
                       report.score >= 50 ? warningColor : dangerColor
    doc.setFillColor(...scoreColor)
    doc.roundedRect(scoreX, yPos, scoreBoxWidth, scoreBoxHeight, 3, 3, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(24)
    doc.text(`${report.score}/100`, scoreX + scoreBoxWidth/2, yPos + 20, { align: 'center' })
    
    doc.setTextColor(...textColor)
    yPos += scoreBoxHeight + 15

    // Stats Grid
    doc.setFontSize(12)
    doc.setFont(undefined, 'normal')
    
    const statsData = [
      ['Target URL', report.url || 'N/A'],
      ['Status', report.status?.toUpperCase() || 'N/A'],
      ['Tests Passed', String(report.passed || 0)],
      ['Tests Failed', String(report.failed || 0)],
      ['Warnings', String(report.warnings || 0)],
      ['Date', new Date(report.timestamp).toLocaleString('ar-SA')]
    ]

    doc.autoTable({
      startY: yPos,
      head: [['Metric', 'Value']],
      body: statsData,
      theme: 'striped',
      headStyles: {
        fillColor: primaryColor,
        fontSize: 11
      },
      styles: {
        fontSize: 10,
        cellPadding: 4
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 120 }
      }
    })

    yPos = doc.lastAutoTable.finalY + 15

    // Test Results Section
    if (includeDetails && report.results && report.results.length > 0) {
      doc.setFontSize(16)
      doc.setFont(undefined, 'bold')
      doc.text('Test Results', 15, yPos)
      yPos += 10

      const testData = report.results.map(test => [
        test.name || 'Unknown Test',
        test.category || 'General',
        test.status?.toUpperCase() || 'PENDING',
        test.duration ? `${test.duration}ms` : 'N/A'
      ])

      doc.autoTable({
        startY: yPos,
        head: [['Test Name', 'Category', 'Status', 'Duration']],
        body: testData,
        theme: 'striped',
        headStyles: {
          fillColor: primaryColor,
          fontSize: 10
        },
        styles: {
          fontSize: 9,
          cellPadding: 3
        },
        didParseCell: (data) => {
          if (data.column.index === 2 && data.section === 'body') {
            const status = data.cell.raw
            if (status === 'PASSED') {
              data.cell.styles.textColor = successColor
            } else if (status === 'FAILED') {
              data.cell.styles.textColor = dangerColor
            } else if (status === 'WARNING') {
              data.cell.styles.textColor = warningColor
            }
          }
        }
      })

      yPos = doc.lastAutoTable.finalY + 15
    }

    // Recommendations Section
    if (report.recommendations && report.recommendations.length > 0) {
      // Check if we need a new page
      if (yPos > 250) {
        doc.addPage()
        yPos = 20
      }

      doc.setFontSize(16)
      doc.setFont(undefined, 'bold')
      doc.text('Recommendations', 15, yPos)
      yPos += 10

      doc.setFontSize(10)
      doc.setFont(undefined, 'normal')

      report.recommendations.forEach((rec, index) => {
        if (yPos > 280) {
          doc.addPage()
          yPos = 20
        }
        
        doc.text(`${index + 1}. ${rec}`, 15, yPos, { maxWidth: 180 })
        yPos += 8
      })
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(128, 128, 128)
      doc.text(
        `Page ${i} of ${pageCount} | Ultimate Security Testing Dashboard`,
        105,
        290,
        { align: 'center' }
      )
    }

    // Save PDF
    const filename = `security-report-${report.id || Date.now()}.pdf`
    doc.save(filename)

    return filename
  },

  /**
   * Generate CSV report
   * @param {Object|Array} data - Data to export
   * @param {Object} options - CSV options
   */
  generateCSV(data, options = {}) {
    const {
      filename = 'export',
      headers = null,
      delimiter = ','
    } = options

    let csvContent = ''
    const rows = Array.isArray(data) ? data : [data]

    // Determine headers
    const csvHeaders = headers || Object.keys(rows[0] || {})
    csvContent += csvHeaders.join(delimiter) + '\n'

    // Add rows
    rows.forEach(row => {
      const values = csvHeaders.map(header => {
        let value = row[header]
        
        // Handle nested objects
        if (typeof value === 'object' && value !== null) {
          value = JSON.stringify(value)
        }
        
        // Escape quotes and wrap in quotes if contains delimiter
        if (typeof value === 'string') {
          value = value.replace(/"/g, '""')
          if (value.includes(delimiter) || value.includes('\n') || value.includes('"')) {
            value = `"${value}"`
          }
        }
        
        return value ?? ''
      })
      
      csvContent += values.join(delimiter) + '\n'
    })

    // Create and download file
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}.csv`
    link.click()
    
    URL.revokeObjectURL(url)

    return `${filename}.csv`
  },

  /**
   * Generate Excel-compatible XML
   * @param {Array} data - Data to export
   * @param {Object} options - Options
   */
  generateExcel(data, options = {}) {
    const {
      filename = 'export',
      sheetName = 'Sheet1'
    } = options

    const rows = Array.isArray(data) ? data : [data]
    const headers = Object.keys(rows[0] || {})

    let xml = '<?xml version="1.0"?>\n'
    xml += '<?mso-application progid="Excel.Sheet"?>\n'
    xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\n'
    xml += '  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n'
    xml += `  <Worksheet ss:Name="${sheetName}">\n`
    xml += '    <Table>\n'

    // Headers
    xml += '      <Row>\n'
    headers.forEach(header => {
      xml += `        <Cell><Data ss:Type="String">${header}</Data></Cell>\n`
    })
    xml += '      </Row>\n'

    // Data rows
    rows.forEach(row => {
      xml += '      <Row>\n'
      headers.forEach(header => {
        const value = row[header]
        const type = typeof value === 'number' ? 'Number' : 'String'
        const cellValue = typeof value === 'object' ? JSON.stringify(value) : value
        xml += `        <Cell><Data ss:Type="${type}">${cellValue ?? ''}</Data></Cell>\n`
      })
      xml += '      </Row>\n'
    })

    xml += '    </Table>\n'
    xml += '  </Worksheet>\n'
    xml += '</Workbook>'

    // Create and download file
    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}.xls`
    link.click()
    
    URL.revokeObjectURL(url)

    return `${filename}.xls`
  },

  /**
   * Generate JSON export
   * @param {Object|Array} data - Data to export
   * @param {Object} options - Options
   */
  generateJSON(data, options = {}) {
    const {
      filename = 'export',
      pretty = true
    } = options

    const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
    
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `${filename}.json`
    link.click()
    
    URL.revokeObjectURL(url)

    return `${filename}.json`
  }
}

export default exportService

