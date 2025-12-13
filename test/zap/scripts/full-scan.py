#!/usr/bin/env python3
"""
OWASP ZAP Full Scan
Comprehensive security scan with active attacks
WARNING: Only run against systems you have permission to test!
"""

import os
import sys
import subprocess
from datetime import datetime

# Configuration
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5502')
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:5002')
REPORT_DIR = 'reports/zap'

def run_zap_full_scan(target_url, target_name):
    """Run ZAP full scan"""
    print(f"\n{'='*60}")
    print(f"Running ZAP Full Scan for {target_name}")
    print(f"Target: {target_url}")
    print(f"⚠️  WARNING: This is an active scan that may affect the target")
    print(f"{'='*60}\n")
    
    # Create report directory
    os.makedirs(REPORT_DIR, exist_ok=True)
    
    # Generate report filename
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    report_html = f"{REPORT_DIR}/{target_name}-full-{timestamp}.html"
    report_json = f"{REPORT_DIR}/{target_name}-full-{timestamp}.json"
    report_md = f"{REPORT_DIR}/{target_name}-full-{timestamp}.md"
    
    # ZAP full scan command
    cmd = [
        'docker', 'run', '--rm',
        '-v', f"{os.path.abspath(REPORT_DIR)}:/zap/wrk:rw",
        '-t', 'ghcr.io/zaproxy/zaproxy:stable',
        'zap-full-scan.py',
        '-t', target_url,
        '-r', f"{target_name}-full-{timestamp}.html",
        '-J', f"{target_name}-full-{timestamp}.json",
        '-w', f"{target_name}-full-{timestamp}.md",
        '-a',  # Include alpha rules
        '-j',  # Use Ajax spider
        '-m', '30',  # Max time in minutes
    ]
    
    try:
        print("Starting ZAP full scan...")
        print(f"Command: {' '.join(cmd)}\n")
        print("This may take 30+ minutes...\n")
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=3600  # 60 minutes timeout
        )
        
        print(result.stdout)
        
        if result.stderr:
            print("Errors/Warnings:")
            print(result.stderr)
        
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
        return -1
    except Exception as e:
        print(f"\n❌ Error running ZAP scan: {e}")
        return -1

def main():
    """Main function"""
    print("\n" + "="*60)
    print("OWASP ZAP Full Security Scan")
    print("⚠️  WARNING: Active scan - may affect target system")
    print("="*60)
    
    # Confirm before proceeding
    response = input("\nDo you want to proceed? (yes/no): ")
    if response.lower() != 'yes':
        print("Scan cancelled.")
        sys.exit(0)
    
    # Scan frontend
    frontend_result = run_zap_full_scan(FRONTEND_URL, 'frontend')
    
    # Scan backend
    backend_result = run_zap_full_scan(BACKEND_URL, 'backend')
    
    # Summary
    print("\n" + "="*60)
    print("SCAN SUMMARY")
    print("="*60)
    print(f"Frontend: {'✅ PASS' if frontend_result <= 1 else '❌ FAIL'}")
    print(f"Backend: {'✅ PASS' if backend_result <= 1 else '❌ FAIL'}")
    print("="*60 + "\n")
    
    sys.exit(max(frontend_result, backend_result))

if __name__ == '__main__':
    main()

