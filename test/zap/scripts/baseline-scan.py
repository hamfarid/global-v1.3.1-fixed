#!/usr/bin/env python3
"""
OWASP ZAP Baseline Scan
Quick security scan for basic vulnerabilities
"""

import os
import sys
import json
import subprocess
from datetime import datetime

# Configuration
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5502')
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5002')
REPORT_DIR = 'reports/zap'
ZAP_PORT = 8080

def run_zap_baseline(target_url, target_name):
    """Run ZAP baseline scan"""
    print(f"\n{'='*60}")
    print(f"Running ZAP Baseline Scan for {target_name}")
    print(f"Target: {target_url}")
    print(f"{'='*60}\n")
    
    # Create report directory
    os.makedirs(REPORT_DIR, exist_ok=True)
    
    # Generate report filename
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    report_html = f"{REPORT_DIR}/{target_name}-baseline-{timestamp}.html"
    report_json = f"{REPORT_DIR}/{target_name}-baseline-{timestamp}.json"
    report_md = f"{REPORT_DIR}/{target_name}-baseline-{timestamp}.md"
    
    # ZAP baseline scan command
    # Using Docker (recommended)
    cmd = [
        'docker', 'run', '--rm',
        '-v', f"{os.path.abspath(REPORT_DIR)}:/zap/wrk:rw",
        '-t', 'ghcr.io/zaproxy/zaproxy:stable',
        'zap-baseline.py',
        '-t', target_url,
        '-r', f"{target_name}-baseline-{timestamp}.html",
        '-J', f"{target_name}-baseline-{timestamp}.json",
        '-w', f"{target_name}-baseline-{timestamp}.md",
        '-a',  # Include alpha rules
        '-j',  # Use Ajax spider
        '-m', '5',  # Max time in minutes
    ]
    
    # Alternative: Using ZAP installed locally
    # cmd = [
    #     'zap-baseline.py',
    #     '-t', target_url,
    #     '-r', report_html,
    #     '-J', report_json,
    #     '-w', report_md,
    #     '-a',
    #     '-j',
    #     '-m', '5',
    # ]
    
    try:
        print("Starting ZAP baseline scan...")
        print(f"Command: {' '.join(cmd)}\n")
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=600  # 10 minutes timeout
        )
        
        print(result.stdout)
        
        if result.stderr:
            print("Errors/Warnings:")
            print(result.stderr)
        
        # ZAP returns:
        # 0 = No alerts
        # 1 = Low risk alerts
        # 2 = Medium risk alerts
        # 3 = High risk alerts
        
        if result.returncode == 0:
            print(f"\n✅ No vulnerabilities found for {target_name}")
        elif result.returncode == 1:
            print(f"\n⚠️  Low risk vulnerabilities found for {target_name}")
        elif result.returncode == 2:
            print(f"\n⚠️  Medium risk vulnerabilities found for {target_name}")
        elif result.returncode >= 3:
            print(f"\n🚨 High risk vulnerabilities found for {target_name}")
        
        print(f"\nReports saved:")
        print(f"  - HTML: {report_html}")
        print(f"  - JSON: {report_json}")
        print(f"  - Markdown: {report_md}")
        
        return result.returncode
        
    except subprocess.TimeoutExpired:
        print(f"\n❌ ZAP scan timed out for {target_name}")
        return -1
    except FileNotFoundError:
        print("\n❌ Error: ZAP not found!")
        print("\nPlease install ZAP:")
        print("  Docker: docker pull ghcr.io/zaproxy/zaproxy:stable")
        print("  Or download from: https://www.zaproxy.org/download/")
        return -1
    except Exception as e:
        print(f"\n❌ Error running ZAP scan: {e}")
        return -1

def main():
    """Main function"""
    print("\n" + "="*60)
    print("OWASP ZAP Baseline Security Scan")
    print("="*60)
    
    # Scan frontend
    frontend_result = run_zap_baseline(FRONTEND_URL, 'frontend')
    
    # Scan backend
    backend_result = run_zap_baseline(BACKEND_URL, 'backend')
    
    # Summary
    print("\n" + "="*60)
    print("SCAN SUMMARY")
    print("="*60)
    print(f"Frontend: {'✅ PASS' if frontend_result <= 1 else '❌ FAIL'}")
    print(f"Backend: {'✅ PASS' if backend_result <= 1 else '❌ FAIL'}")
    print("="*60 + "\n")
    
    # Exit with highest return code
    sys.exit(max(frontend_result, backend_result))

if __name__ == '__main__':
    main()

