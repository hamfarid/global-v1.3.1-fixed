/**
 * VPN Handler
 * 
 * Manages VPN connections for anonymous testing
 * Supports: Tor Network, Proxychains, Custom Proxy
 * 
 * Installation:
 * - Tor: sudo apt-get install tor
 * - Proxychains: sudo apt-get install proxychains
 */

const { exec } = require('child_process');
const axios = require('axios');
const { SocksProxyAgent } = require('socks-proxy-agent');

class VPNHandler {
    constructor() {
        this.currentVPN = null;
        this.isConnected = false;
        this.currentIP = null;
        this.maskedIP = null;
        this.location = null;
        this.torProcess = null;
    }

    /**
     * Connect to VPN
     * @param {string} vpnType - Type of VPN (tor, proxychains, custom)
     * @param {Object} config - VPN configuration
     * @returns {Promise<Object>} - Connection result
     */
    async connect(vpnType, config = {}) {
        try {
            console.log(`🔐 Connecting to ${vpnType}...`);

            // Get current IP before connection
            this.currentIP = await this.getCurrentIP();

            let result;
            switch (vpnType.toLowerCase()) {
                case 'tor':
                    result = await this.connectTor();
                    break;
                case 'proxychains':
                    result = await this.connectProxychains(config);
                    break;
                case 'custom':
                    result = await this.connectCustomProxy(config);
                    break;
                default:
                    throw new Error(`Unsupported VPN type: ${vpnType}`);
            }

            if (result.success) {
                this.currentVPN = vpnType;
                this.isConnected = true;
                this.maskedIP = result.maskedIP;
                this.location = result.location;

                console.log(`✅ Connected to ${vpnType}`);
                console.log(`   Original IP: ${this.currentIP}`);
                console.log(`   Masked IP: ${this.maskedIP}`);
                console.log(`   Location: ${this.location}`);
            }

            return result;
        } catch (error) {
            console.error(`❌ VPN connection failed: ${error.message}`);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Connect to Tor Network
     * @returns {Promise<Object>} - Connection result
     */
    async connectTor() {
        return new Promise((resolve) => {
            // Check if Tor is installed
            exec('which tor', (error) => {
                if (error) {
                    resolve({
                        success: false,
                        error: 'Tor not installed',
                        message: 'Tor is not installed. Install it with: sudo apt-get install tor',
                        remediation: {
                            steps: [
                                'Install Tor: sudo apt-get install tor',
                                'Start Tor service: sudo service tor start',
                                'Verify Tor is running: sudo service tor status'
                            ]
                        }
                    });
                    return;
                }

                // Start Tor service
                exec('sudo service tor start', (startError) => {
                    if (startError) {
                        resolve({
                            success: false,
                            error: 'Failed to start Tor',
                            message: startError.message
                        });
                        return;
                    }

                    // Wait for Tor to initialize (3 seconds)
                    setTimeout(async () => {
                        try {
                            // Get IP through Tor (SOCKS5 proxy on localhost:9050)
                            const agent = new SocksProxyAgent('socks5://127.0.0.1:9050');
                            const response = await axios.get('https://api.ipify.org?format=json', {
                                httpAgent: agent,
                                httpsAgent: agent,
                                timeout: 10000
                            });

                            const maskedIP = response.data.ip;

                            // Get location info
                            const locationResponse = await axios.get(`https://ipapi.co/${maskedIP}/json/`, {
                                timeout: 5000
                            });

                            const location = `${locationResponse.data.city}, ${locationResponse.data.country_name}`;

                            resolve({
                                success: true,
                                vpnType: 'tor',
                                maskedIP: maskedIP,
                                location: location,
                                message: 'Connected to Tor Network',
                                proxyConfig: {
                                    host: '127.0.0.1',
                                    port: 9050,
                                    type: 'socks5'
                                }
                            });
                        } catch (ipError) {
                            resolve({
                                success: false,
                                error: 'Failed to verify Tor connection',
                                message: ipError.message
                            });
                        }
                    }, 3000);
                });
            });
        });
    }

    /**
     * Connect to Proxychains
     * @param {Object} config - Proxychains configuration
     * @returns {Promise<Object>} - Connection result
     */
    async connectProxychains(config) {
        // Proxychains implementation
        // This is a wrapper that will be used when running tests
        return {
            success: true,
            vpnType: 'proxychains',
            message: 'Proxychains configured',
            note: 'Tests will be run with: proxychains <command>'
        };
    }

    /**
     * Connect to Custom Proxy
     * @param {Object} config - Proxy configuration {host, port, username, password}
     * @returns {Promise<Object>} - Connection result
     */
    async connectCustomProxy(config) {
        // Custom proxy implementation
        return {
            success: true,
            vpnType: 'custom',
            proxyConfig: config,
            message: 'Custom proxy configured'
        };
    }

    /**
     * Disconnect from VPN
     * @returns {Promise<Object>} - Disconnection result
     */
    async disconnect() {
        try {
            console.log(`🔓 Disconnecting from ${this.currentVPN}...`);

            if (this.currentVPN === 'tor') {
                // Stop Tor service
                await new Promise((resolve) => {
                    exec('sudo service tor stop', () => resolve());
                });
            }

            this.currentVPN = null;
            this.isConnected = false;
            this.maskedIP = null;
            this.location = null;

            console.log('✅ Disconnected from VPN');

            return {
                success: true,
                message: 'Disconnected from VPN'
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get current IP address
     * @returns {Promise<string>} - Current IP
     */
    async getCurrentIP() {
        try {
            const response = await axios.get('https://api.ipify.org?format=json', { timeout: 5000 });
            return response.data.ip;
        } catch (error) {
            return 'Unknown';
        }
    }

    /**
     * Get VPN status
     * @returns {Object} - VPN status
     */
    getStatus() {
        return {
            isConnected: this.isConnected,
            currentVPN: this.currentVPN,
            currentIP: this.currentIP,
            maskedIP: this.maskedIP,
            location: this.location
        };
    }
}

module.exports = new VPNHandler();

