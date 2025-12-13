/**
const logger = require('./utils/logger');
 * VPN Handler
 * Manages VPN connections (Tor, Proxychains, Commercial VPNs, Custom Proxy)
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const axios = require('axios');

const execAsync = promisify(exec);

class VPNHandler {
    constructor() {
        this.currentVPN = null;
        this.isConnected = false;
        this.originalIP = null;
        this.maskedIP = null;
        this.vpnLocation = null;
        this.connections = new Map();
        this.maxConnections = 10;
        this.connectionTimeout = 30 * 60 * 1000; // 30 minutes
    }

    /**
     * Get current public IP address
     */
    async getCurrentIP() {
        try {
            const response = await axios.get('https://api.ipify.org?format=json', {
                timeout: 5000
            });
            return response.data.ip;
        } catch (error) {
            logger.error('Error getting IP:', error.message);
            return null;
        }
    }

    /**
     * Connect to VPN
     */
    async connect(vpnType, config = {}) {
        try {
            // Get original IP before connecting
            if (!this.originalIP) {
                this.originalIP = await this.getCurrentIP();
            }

            let result;
            switch (vpnType) {
                case 'tor':
                    result = await this._connectTor();
                    break;
                case 'proxychains':
                    result = await this._connectProxychains(config);
                    break;
                case 'nordvpn':
                case 'mullvad':
                case 'protonvpn':
                case 'expressvpn':
                    result = await this._connectCommercialVPN(vpnType, config);
                    break;
                case 'custom':
                    result = await this._connectCustomProxy(config);
                    break;
                default:
                    throw new Error(`Unsupported VPN type: ${vpnType}`);
            }

            if (result.success) {
                this.currentVPN = vpnType;
                this.isConnected = true;
                this.maskedIP = await this.getCurrentIP();
                this.vpnLocation = result.location || 'Unknown';
                
                // Track connection for cleanup
                this._trackConnection(vpnType);
                
                // Clean old connections if limit exceeded
                await this._cleanupOldConnections();
            }

            return result;
        } catch (error) {
            logger.error('VPN connection error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Disconnect from VPN
     */
    async disconnect() {
        try {
            if (!this.isConnected) {
                return {
                    success: true,
                    message: 'No active VPN connection'
                };
            }

            let result;
            switch (this.currentVPN) {
                case 'tor':
                    result = await this._disconnectTor();
                    break;
                case 'proxychains':
                    result = await this._disconnectProxychains();
                    break;
                case 'nordvpn':
                case 'mullvad':
                case 'protonvpn':
                case 'expressvpn':
                    result = await this._disconnectCommercialVPN(this.currentVPN);
                    break;
                case 'custom':
                    result = await this._disconnectCustomProxy();
                    break;
                default:
                    result = { success: true };
            }

            if (result.success) {
                // Remove from tracked connections
                this.connections.delete(this.currentVPN);
                
                this.currentVPN = null;
                this.isConnected = false;
                this.maskedIP = null;
                this.vpnLocation = null;
            }

            return result;
        } catch (error) {
            logger.error('VPN disconnection error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get VPN status
     */
    getStatus() {
        return {
            isConnected: this.isConnected,
            vpnType: this.currentVPN,
            originalIP: this.originalIP,
            maskedIP: this.maskedIP,
            location: this.vpnLocation
        };
    }

    /**
     * Connect to Tor Network
     */
    async _connectTor() {
        try {
            // Check if Tor is installed
            await execAsync('tor --version');

            // Start Tor service
            await execAsync('tor &');

            // Wait for Tor to start
            await new Promise(resolve => setTimeout(resolve, 5000));

            return {
                success: true,
                message: 'Connected to Tor Network',
                location: 'Tor Network'
            };
        } catch (error) {
            return {
                success: false,
                error: 'Tor is not installed or failed to start'
            };
        }
    }

    /**
     * Disconnect from Tor Network
     */
    async _disconnectTor() {
        try {
            await execAsync('killall tor');
            return {
                success: true,
                message: 'Disconnected from Tor Network'
            };
        } catch (error) {
            return {
                success: true,
                message: 'Tor already stopped'
            };
        }
    }

    /**
     * Connect to Proxychains
     */
    async _connectProxychains(config) {
        try {
            // Check if proxychains is installed
            await execAsync('proxychains4 --version');

            return {
                success: true,
                message: 'Proxychains configured',
                location: 'Proxy Chain'
            };
        } catch (error) {
            return {
                success: false,
                error: 'Proxychains is not installed'
            };
        }
    }

    /**
     * Disconnect from Proxychains
     */
    async _disconnectProxychains() {
        return {
            success: true,
            message: 'Proxychains disabled'
        };
    }

    /**
     * Connect to Commercial VPN
     */
    async _connectCommercialVPN(vpnType, config) {
        try {
            let command;
            switch (vpnType) {
                case 'nordvpn':
                    command = 'nordvpn connect';
                    break;
                case 'mullvad':
                    command = 'mullvad connect';
                    break;
                case 'protonvpn':
                    command = 'protonvpn connect';
                    break;
                case 'expressvpn':
                    command = 'expressvpn connect';
                    break;
            }

            await execAsync(command);

            return {
                success: true,
                message: `Connected to ${vpnType}`,
                location: config.location || 'Auto'
            };
        } catch (error) {
            return {
                success: false,
                error: `${vpnType} is not installed or failed to connect`
            };
        }
    }

    /**
     * Disconnect from Commercial VPN
     */
    async _disconnectCommercialVPN(vpnType) {
        try {
            let command;
            switch (vpnType) {
                case 'nordvpn':
                    command = 'nordvpn disconnect';
                    break;
                case 'mullvad':
                    command = 'mullvad disconnect';
                    break;
                case 'protonvpn':
                    command = 'protonvpn disconnect';
                    break;
                case 'expressvpn':
                    command = 'expressvpn disconnect';
                    break;
            }

            await execAsync(command);

            return {
                success: true,
                message: `Disconnected from ${vpnType}`
            };
        } catch (error) {
            return {
                success: true,
                message: `${vpnType} already disconnected`
            };
        }
    }

    /**
     * Connect to Custom Proxy
     */
    async _connectCustomProxy(config) {
        if (!config.host || !config.port) {
            return {
                success: false,
                error: 'Proxy host and port are required'
            };
        }

        // Set environment variables for proxy
        process.env.HTTP_PROXY = `http://${config.host}:${config.port}`;
        process.env.HTTPS_PROXY = `http://${config.host}:${config.port}`;

        return {
            success: true,
            message: 'Custom proxy configured',
            location: `${config.host}:${config.port}`
        };
    }

    /**
     * Disconnect from Custom Proxy
     */
    async _disconnectCustomProxy() {
        delete process.env.HTTP_PROXY;
        delete process.env.HTTPS_PROXY;
        
        return {
            success: true,
            message: 'Custom proxy disabled'
        };
    }

    /**
     * Track VPN connection for cleanup
     * @private
     */
    _trackConnection(vpnType) {
        this.connections.set(vpnType, {
            connectedAt: Date.now(),
            vpnType: vpnType
        });
    }

    /**
     * Clean up old connections if limit exceeded
     * @private
     */
    async _cleanupOldConnections() {
        // Remove connections older than timeout
        const now = Date.now();
        for (const [vpnType, conn] of this.connections.entries()) {
            if (now - conn.connectedAt > this.connectionTimeout) {
                this.connections.delete(vpnType);
            }
        }

        // If still over limit, remove oldest
        if (this.connections.size >= this.maxConnections) {
            const oldest = Array.from(this.connections.entries())
                .sort((a, b) => a[1].connectedAt - b[1].connectedAt)[0];
            
            if (oldest) {
                this.connections.delete(oldest[0]);
            }
        }
    }

    /**
     * Cleanup all connections (call on shutdown)
     */
    async cleanup() {
        if (this.isConnected) {
            await this.disconnect();
        }
        this.connections.clear();
    }
}

module.exports = VPNHandler;

