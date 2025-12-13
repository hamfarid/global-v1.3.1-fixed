/**
 * SSL/TLS Certificate Security Test
 * Tests for SSL certificate validity, configuration, and vulnerabilities
 */

const https = require('https');
const tls = require('tls');
const { URL } = require('url');

class SSLCertificateTest {
    constructor() {
        this.results = [];
        this.target = null;
    }

    async run(targetUrl) {
        console.log('\n🔐 SSL/TLS Certificate Security Test');
        console.log('═'.repeat(50));

        try {
            const url = new URL(targetUrl);
            this.target = url.hostname;
            const port = url.port || (url.protocol === 'https:' ? 443 : 80);

            if (url.protocol !== 'https:') {
                this.addResult('HTTPS Protocol', 'FAIL', 'Target is not using HTTPS');
                return this.generateReport();
            }

            // Run all SSL tests
            await this.testCertificateValidity(port);
            await this.testCertificateChain(port);
            await this.testProtocolVersions(port);
            await this.testCipherSuites(port);
            await this.testCertificateExpiry(port);
            await this.testHostnameVerification(port);
            await this.testHSTS(targetUrl);
            await this.testCertificateTransparency(port);
            await this.testOCSPStapling(port);
            await this.testWeakSignature(port);

        } catch (error) {
            this.addResult('SSL Test Error', 'ERROR', error.message);
        }

        return this.generateReport();
    }

    async testCertificateValidity(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false
            };

            const socket = tls.connect(options, () => {
                const cert = socket.getPeerCertificate();
                
                if (cert && Object.keys(cert).length > 0) {
                    const validFrom = new Date(cert.valid_from);
                    const validTo = new Date(cert.valid_to);
                    const now = new Date();

                    if (now >= validFrom && now <= validTo) {
                        this.addResult('Certificate Validity', 'PASS', 
                            `Valid from ${validFrom.toISOString()} to ${validTo.toISOString()}`);
                    } else {
                        this.addResult('Certificate Validity', 'FAIL', 'Certificate is expired or not yet valid');
                    }

                    // Check subject
                    this.addResult('Certificate Subject', 'INFO', 
                        `CN: ${cert.subject?.CN || 'N/A'}`);

                    // Check issuer
                    this.addResult('Certificate Issuer', 'INFO', 
                        `${cert.issuer?.O || 'Unknown'} (${cert.issuer?.CN || 'N/A'})`);

                } else {
                    this.addResult('Certificate Validity', 'FAIL', 'No certificate received');
                }

                socket.end();
                resolve();
            });

            socket.on('error', (err) => {
                this.addResult('Certificate Validity', 'ERROR', err.message);
                resolve();
            });

            socket.setTimeout(10000, () => {
                this.addResult('Certificate Validity', 'ERROR', 'Connection timeout');
                socket.destroy();
                resolve();
            });
        });
    }

    async testCertificateChain(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: true
            };

            const socket = tls.connect(options, () => {
                this.addResult('Certificate Chain', 'PASS', 'Certificate chain is valid and trusted');
                socket.end();
                resolve();
            });

            socket.on('error', (err) => {
                if (err.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' || 
                    err.code === 'SELF_SIGNED_CERT_IN_CHAIN') {
                    this.addResult('Certificate Chain', 'FAIL', 'Self-signed or untrusted certificate');
                } else {
                    this.addResult('Certificate Chain', 'WARN', err.message);
                }
                resolve();
            });

            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    async testProtocolVersions(port) {
        const protocols = [
            { name: 'SSLv3', minVersion: 'SSLv3', maxVersion: 'SSLv3', secure: false },
            { name: 'TLSv1.0', minVersion: 'TLSv1', maxVersion: 'TLSv1', secure: false },
            { name: 'TLSv1.1', minVersion: 'TLSv1.1', maxVersion: 'TLSv1.1', secure: false },
            { name: 'TLSv1.2', minVersion: 'TLSv1.2', maxVersion: 'TLSv1.2', secure: true },
            { name: 'TLSv1.3', minVersion: 'TLSv1.3', maxVersion: 'TLSv1.3', secure: true }
        ];

        for (const proto of protocols) {
            try {
                const supported = await this.checkProtocol(port, proto.minVersion, proto.maxVersion);
                if (supported) {
                    if (proto.secure) {
                        this.addResult(`Protocol ${proto.name}`, 'PASS', 'Supported (secure)');
                    } else {
                        this.addResult(`Protocol ${proto.name}`, 'FAIL', 'Supported but INSECURE - should be disabled');
                    }
                } else {
                    if (proto.secure) {
                        this.addResult(`Protocol ${proto.name}`, 'WARN', 'Not supported');
                    } else {
                        this.addResult(`Protocol ${proto.name}`, 'PASS', 'Disabled (good)');
                    }
                }
            } catch (error) {
                // Protocol not supported or error
            }
        }
    }

    async checkProtocol(port, minVersion, maxVersion) {
        return new Promise((resolve) => {
            try {
                const options = {
                    host: this.target,
                    port: port,
                    servername: this.target,
                    minVersion: minVersion,
                    maxVersion: maxVersion,
                    rejectUnauthorized: false
                };

                const socket = tls.connect(options, () => {
                    socket.end();
                    resolve(true);
                });

                socket.on('error', () => {
                    resolve(false);
                });

                socket.setTimeout(5000, () => {
                    socket.destroy();
                    resolve(false);
                });
            } catch (e) {
                resolve(false);
            }
        });
    }

    async testCipherSuites(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false
            };

            const socket = tls.connect(options, () => {
                const cipher = socket.getCipher();
                
                if (cipher) {
                    const weakCiphers = ['RC4', 'DES', '3DES', 'MD5', 'NULL', 'EXPORT'];
                    const isWeak = weakCiphers.some(w => cipher.name.includes(w));

                    if (isWeak) {
                        this.addResult('Cipher Suite', 'FAIL', 
                            `Weak cipher in use: ${cipher.name}`);
                    } else {
                        this.addResult('Cipher Suite', 'PASS', 
                            `${cipher.name} (${cipher.version})`);
                    }
                }

                socket.end();
                resolve();
            });

            socket.on('error', () => resolve());
            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    async testCertificateExpiry(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false
            };

            const socket = tls.connect(options, () => {
                const cert = socket.getPeerCertificate();
                
                if (cert && cert.valid_to) {
                    const expiryDate = new Date(cert.valid_to);
                    const now = new Date();
                    const daysUntilExpiry = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

                    if (daysUntilExpiry < 0) {
                        this.addResult('Certificate Expiry', 'FAIL', 
                            `Certificate EXPIRED ${Math.abs(daysUntilExpiry)} days ago`);
                    } else if (daysUntilExpiry < 30) {
                        this.addResult('Certificate Expiry', 'WARN', 
                            `Expires in ${daysUntilExpiry} days - RENEW SOON`);
                    } else if (daysUntilExpiry < 90) {
                        this.addResult('Certificate Expiry', 'INFO', 
                            `Expires in ${daysUntilExpiry} days`);
                    } else {
                        this.addResult('Certificate Expiry', 'PASS', 
                            `Expires in ${daysUntilExpiry} days`);
                    }
                }

                socket.end();
                resolve();
            });

            socket.on('error', () => resolve());
            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    async testHostnameVerification(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false,
                checkServerIdentity: (hostname, cert) => {
                    const altNames = cert.subjectaltname || '';
                    const cn = cert.subject?.CN || '';
                    
                    if (altNames.includes(hostname) || cn === hostname || 
                        altNames.includes(`*.${hostname.split('.').slice(1).join('.')}`)) {
                        return undefined; // Valid
                    }
                    return new Error('Hostname mismatch');
                }
            };

            const socket = tls.connect(options, () => {
                this.addResult('Hostname Verification', 'PASS', 
                    'Certificate matches hostname');
                socket.end();
                resolve();
            });

            socket.on('error', (err) => {
                if (err.message === 'Hostname mismatch') {
                    this.addResult('Hostname Verification', 'FAIL', 
                        'Certificate does not match hostname');
                }
                resolve();
            });

            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    async testHSTS(targetUrl) {
        return new Promise((resolve) => {
            https.get(targetUrl, { rejectUnauthorized: false }, (res) => {
                const hsts = res.headers['strict-transport-security'];
                
                if (hsts) {
                    const maxAge = hsts.match(/max-age=(\d+)/);
                    const includesSubdomains = hsts.includes('includeSubDomains');
                    const preload = hsts.includes('preload');

                    let details = [];
                    if (maxAge) details.push(`max-age=${maxAge[1]}`);
                    if (includesSubdomains) details.push('includeSubDomains');
                    if (preload) details.push('preload');

                    this.addResult('HSTS Header', 'PASS', details.join(', '));
                } else {
                    this.addResult('HSTS Header', 'FAIL', 
                        'Strict-Transport-Security header not set');
                }
                resolve();
            }).on('error', () => {
                this.addResult('HSTS Header', 'ERROR', 'Could not check HSTS');
                resolve();
            });
        });
    }

    async testCertificateTransparency(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false
            };

            const socket = tls.connect(options, () => {
                const cert = socket.getPeerCertificate(true);
                
                // Check for SCT (Signed Certificate Timestamp)
                if (cert.raw) {
                    // Basic check - real CT verification requires parsing ASN.1
                    this.addResult('Certificate Transparency', 'INFO', 
                        'Certificate received (CT verification requires external tools)');
                }

                socket.end();
                resolve();
            });

            socket.on('error', () => resolve());
            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    async testOCSPStapling(port) {
        // OCSP Stapling check (simplified)
        this.addResult('OCSP Stapling', 'INFO', 
            'OCSP stapling check requires external tools for full verification');
    }

    async testWeakSignature(port) {
        return new Promise((resolve) => {
            const options = {
                host: this.target,
                port: port,
                servername: this.target,
                rejectUnauthorized: false
            };

            const socket = tls.connect(options, () => {
                const cert = socket.getPeerCertificate();
                
                if (cert) {
                    const sigAlg = cert.sigalg || 'Unknown';
                    const weakAlgorithms = ['md5', 'sha1', 'md2', 'md4'];
                    const isWeak = weakAlgorithms.some(w => 
                        sigAlg.toLowerCase().includes(w));

                    if (isWeak) {
                        this.addResult('Signature Algorithm', 'FAIL', 
                            `Weak algorithm: ${sigAlg}`);
                    } else {
                        this.addResult('Signature Algorithm', 'PASS', sigAlg);
                    }
                }

                socket.end();
                resolve();
            });

            socket.on('error', () => resolve());
            socket.setTimeout(10000, () => {
                socket.destroy();
                resolve();
            });
        });
    }

    addResult(test, status, details) {
        const statusEmoji = {
            'PASS': '✅',
            'FAIL': '❌',
            'WARN': '⚠️',
            'INFO': 'ℹ️',
            'ERROR': '🔴'
        };

        this.results.push({
            test,
            status,
            details,
            emoji: statusEmoji[status] || '❓'
        });

        console.log(`   ${statusEmoji[status] || '❓'} ${test}: ${details}`);
    }

    generateReport() {
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const failed = this.results.filter(r => r.status === 'FAIL').length;
        const warnings = this.results.filter(r => r.status === 'WARN').length;

        console.log('\n' + '═'.repeat(50));
        console.log(`📊 SSL/TLS Test Summary:`);
        console.log(`   ✅ Passed: ${passed}`);
        console.log(`   ❌ Failed: ${failed}`);
        console.log(`   ⚠️ Warnings: ${warnings}`);
        console.log('═'.repeat(50));

        return {
            success: failed === 0,
            target: this.target,
            results: this.results,
            summary: { passed, failed, warnings }
        };
    }
}

module.exports = SSLCertificateTest;

// CLI execution
if (require.main === module) {
    const target = process.argv[2] || 'https://example.com';
    const test = new SSLCertificateTest();
    test.run(target).then(report => {
        process.exit(report.success ? 0 : 1);
    });
}

