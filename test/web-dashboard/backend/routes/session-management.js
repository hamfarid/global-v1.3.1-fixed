/**
 * Session Management Routes
 * Handles session creation, validation, revocation, and security
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

// Database connection (if using SQLite)
let db = null;
try {
    const Database = require('better-sqlite3');
    const dbPath = path.join(__dirname, '../database/test_results.db');
    if (fs.existsSync(dbPath)) {
        db = new Database(dbPath);
    }
} catch (e) {
    console.log('Database not available, using in-memory storage');
}

// In-memory session store (fallback)
const sessions = new Map();
const loginAttempts = new Map();

// Configuration
const config = {
    sessionMaxAge: 24 * 60 * 60 * 1000, // 24 hours
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    tokenLength: 64
};

/**
 * Generate secure session ID
 */
function generateSessionId() {
    return crypto.randomBytes(config.tokenLength).toString('hex');
}

/**
 * Hash a value using SHA-256
 */
function hashValue(value) {
    return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Get client IP from request
 */
function getClientIP(req) {
    return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 
           req.connection?.remoteAddress || 
           req.ip || 
           'unknown';
}

/**
 * Get device fingerprint from request
 */
function getDeviceFingerprint(req) {
    const ua = req.headers['user-agent'] || '';
    const accept = req.headers['accept'] || '';
    const acceptLang = req.headers['accept-language'] || '';
    return hashValue(`${ua}|${accept}|${acceptLang}`).substring(0, 16);
}

// ============================================================================
// SESSION ROUTES
// ============================================================================

/**
 * Create a new session
 * POST /api/sessions
 */
router.post('/sessions', async (req, res) => {
    try {
        const { userId, metadata = {} } = req.body;
        const sessionId = generateSessionId();
        const ip = getClientIP(req);
        const userAgent = req.headers['user-agent'] || '';
        const fingerprint = getDeviceFingerprint(req);
        const expiresAt = new Date(Date.now() + config.sessionMaxAge);

        const session = {
            sessionId,
            userId,
            ipAddress: ip,
            userAgent,
            deviceFingerprint: fingerprint,
            geoLocation: metadata.geoLocation || null,
            isActive: true,
            lastActivity: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString()
        };

        // Store in database or memory
        if (db) {
            const stmt = db.prepare(`
                INSERT INTO user_sessions 
                (session_id, user_id, user_agent, ip_address, device_fingerprint, geo_location, is_active, last_activity, created_at, expires_at)
                VALUES (?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'), ?)
            `);
            stmt.run(sessionId, userId, userAgent, ip, fingerprint, JSON.stringify(metadata.geoLocation), expiresAt.toISOString());
        } else {
            sessions.set(sessionId, session);
        }

        // Log the event
        logAuditEvent('session_created', 'auth', 'info', userId, sessionId, ip, userAgent);

        res.json({
            success: true,
            message: 'Session created successfully',
            data: {
                sessionId,
                expiresAt: expiresAt.toISOString()
            }
        });
    } catch (error) {
        console.error('Session creation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create session',
            message: error.message
        });
    }
});

/**
 * Validate a session
 * GET /api/sessions/:sessionId/validate
 */
router.get('/sessions/:sessionId/validate', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const ip = getClientIP(req);
        const fingerprint = getDeviceFingerprint(req);

        let session = null;

        if (db) {
            session = db.prepare(`
                SELECT * FROM user_sessions 
                WHERE session_id = ? AND is_active = 1 AND revoked_at IS NULL
            `).get(sessionId);
        } else {
            session = sessions.get(sessionId);
        }

        if (!session) {
            return res.status(401).json({
                success: false,
                error: 'Invalid session',
                code: 'SESSION_INVALID'
            });
        }

        // Check expiration
        if (new Date(session.expiresAt || session.expires_at) < new Date()) {
            return res.status(401).json({
                success: false,
                error: 'Session expired',
                code: 'SESSION_EXPIRED'
            });
        }

        // Check for suspicious activity (IP or fingerprint change)
        const storedFingerprint = session.deviceFingerprint || session.device_fingerprint;
        const storedIP = session.ipAddress || session.ip_address;
        
        const warnings = [];
        if (storedFingerprint && storedFingerprint !== fingerprint) {
            warnings.push('device_fingerprint_changed');
            logSecurityEvent('fingerprint_mismatch', 'medium', ip, session.userId || session.user_id, sessionId);
        }
        if (storedIP && storedIP !== ip) {
            warnings.push('ip_changed');
            logSecurityEvent('ip_change', 'low', ip, session.userId || session.user_id, sessionId);
        }

        // Update last activity
        if (db) {
            db.prepare(`UPDATE user_sessions SET last_activity = datetime('now') WHERE session_id = ?`).run(sessionId);
        } else if (session) {
            session.lastActivity = new Date().toISOString();
        }

        res.json({
            success: true,
            data: {
                valid: true,
                userId: session.userId || session.user_id,
                expiresAt: session.expiresAt || session.expires_at,
                warnings: warnings.length > 0 ? warnings : undefined
            }
        });
    } catch (error) {
        console.error('Session validation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to validate session',
            message: error.message
        });
    }
});

/**
 * Revoke a specific session
 * DELETE /api/sessions/:sessionId
 */
router.delete('/sessions/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { reason = 'logout' } = req.body;
        const ip = getClientIP(req);

        if (db) {
            db.prepare(`
                UPDATE user_sessions 
                SET is_active = 0, revoked_at = datetime('now'), revoked_reason = ?
                WHERE session_id = ?
            `).run(reason, sessionId);
        } else {
            sessions.delete(sessionId);
        }

        logAuditEvent('session_revoked', 'security', 'warning', null, sessionId, ip, null, { reason });

        res.json({
            success: true,
            message: 'Session revoked successfully'
        });
    } catch (error) {
        console.error('Session revocation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to revoke session',
            message: error.message
        });
    }
});

/**
 * Revoke all sessions for a user (logout all devices)
 * POST /api/sessions/revoke-all
 */
router.post('/sessions/revoke-all', async (req, res) => {
    try {
        const { userId, reason = 'logout_all_devices', exceptSessionId } = req.body;
        const ip = getClientIP(req);

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'userId is required'
            });
        }

        let revokedCount = 0;

        if (db) {
            let sql = `
                UPDATE user_sessions 
                SET is_active = 0, revoked_at = datetime('now'), revoked_reason = ?
                WHERE user_id = ? AND is_active = 1
            `;
            const params = [reason, userId];

            if (exceptSessionId) {
                sql += ' AND session_id != ?';
                params.push(exceptSessionId);
            }

            const result = db.prepare(sql).run(...params);
            revokedCount = result.changes;
        } else {
            for (const [id, session] of sessions.entries()) {
                if (session.userId === userId && id !== exceptSessionId) {
                    sessions.delete(id);
                    revokedCount++;
                }
            }
        }

        logAuditEvent('all_sessions_revoked', 'security', 'warning', userId, null, ip, null, { 
            reason, 
            revokedCount,
            exceptSessionId 
        });

        res.json({
            success: true,
            message: `${revokedCount} session(s) revoked successfully`,
            data: { revokedCount }
        });
    } catch (error) {
        console.error('Revoke all sessions error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to revoke sessions',
            message: error.message
        });
    }
});

/**
 * Get active sessions for a user
 * GET /api/sessions/user/:userId
 */
router.get('/sessions/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        let activeSessions = [];

        if (db) {
            activeSessions = db.prepare(`
                SELECT 
                    session_id as sessionId,
                    ip_address as ipAddress,
                    user_agent as userAgent,
                    device_fingerprint as deviceFingerprint,
                    geo_location as geoLocation,
                    last_activity as lastActivity,
                    created_at as createdAt,
                    expires_at as expiresAt
                FROM user_sessions 
                WHERE user_id = ? AND is_active = 1 AND revoked_at IS NULL
                ORDER BY last_activity DESC
            `).all(userId);
        } else {
            for (const [id, session] of sessions.entries()) {
                if (session.userId === userId && session.isActive) {
                    activeSessions.push({
                        sessionId: id,
                        ipAddress: session.ipAddress,
                        userAgent: session.userAgent,
                        lastActivity: session.lastActivity,
                        createdAt: session.createdAt
                    });
                }
            }
        }

        res.json({
            success: true,
            data: {
                sessions: activeSessions,
                count: activeSessions.length
            }
        });
    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get sessions',
            message: error.message
        });
    }
});

// ============================================================================
// LOGIN ATTEMPT TRACKING
// ============================================================================

/**
 * Record a login attempt
 * POST /api/auth/login-attempt
 */
router.post('/auth/login-attempt', async (req, res) => {
    try {
        const { usernameOrEmail, success, failureReason } = req.body;
        const ip = getClientIP(req);
        const userAgent = req.headers['user-agent'] || '';

        // Check if account is locked
        const lockKey = `${ip}:${usernameOrEmail}`;
        const attempts = loginAttempts.get(lockKey) || { count: 0, firstAttempt: Date.now(), lockedUntil: null };

        if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
            const remainingMs = attempts.lockedUntil - Date.now();
            return res.status(429).json({
                success: false,
                error: 'Account temporarily locked',
                code: 'ACCOUNT_LOCKED',
                retryAfter: Math.ceil(remainingMs / 1000)
            });
        }

        // Store in database
        if (db) {
            db.prepare(`
                INSERT INTO login_attempts (username_or_email, ip_address, user_agent, success, failure_reason)
                VALUES (?, ?, ?, ?, ?)
            `).run(usernameOrEmail, ip, userAgent, success ? 1 : 0, failureReason);
        }

        // Update attempt tracking
        if (!success) {
            attempts.count++;
            if (attempts.count >= config.maxLoginAttempts) {
                attempts.lockedUntil = Date.now() + config.lockoutDuration;
                logSecurityEvent('account_locked', 'high', ip, null, null, { usernameOrEmail, attemptCount: attempts.count });
            }
            loginAttempts.set(lockKey, attempts);
        } else {
            // Reset on successful login
            loginAttempts.delete(lockKey);
        }

        res.json({
            success: true,
            data: {
                attemptsRemaining: Math.max(0, config.maxLoginAttempts - attempts.count),
                isLocked: attempts.lockedUntil && Date.now() < attempts.lockedUntil
            }
        });
    } catch (error) {
        console.error('Login attempt tracking error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to record login attempt',
            message: error.message
        });
    }
});

// ============================================================================
// SECURITY EVENTS
// ============================================================================

/**
 * Get recent security events
 * GET /api/security/events
 */
router.get('/security/events', async (req, res) => {
    try {
        const { limit = 50, severity, resolved } = req.query;
        let events = [];

        if (db) {
            let sql = `
                SELECT * FROM security_events 
                WHERE 1=1
            `;
            const params = [];

            if (severity) {
                sql += ' AND severity = ?';
                params.push(severity);
            }
            if (resolved !== undefined) {
                sql += ' AND is_resolved = ?';
                params.push(resolved === 'true' ? 1 : 0);
            }

            sql += ` ORDER BY created_at DESC LIMIT ?`;
            params.push(parseInt(limit));

            events = db.prepare(sql).all(...params);
        }

        res.json({
            success: true,
            data: events
        });
    } catch (error) {
        console.error('Get security events error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get security events',
            message: error.message
        });
    }
});

/**
 * Report a security event
 * POST /api/security/events
 */
router.post('/security/events', async (req, res) => {
    try {
        const { eventType, severity, targetUserId, details } = req.body;
        const ip = getClientIP(req);

        const eventId = logSecurityEvent(eventType, severity, ip, targetUserId, null, details);

        res.json({
            success: true,
            message: 'Security event reported',
            data: { eventId }
        });
    } catch (error) {
        console.error('Report security event error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to report security event',
            message: error.message
        });
    }
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Log an audit event
 */
function logAuditEvent(eventType, category, severity, userId, sessionId, ip, userAgent, metadata = {}) {
    try {
        if (db) {
            db.prepare(`
                INSERT INTO audit_logs 
                (event_type, event_category, severity, user_id, session_id, ip_address, user_agent, metadata, action, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            `).run(eventType, category, severity, userId, sessionId, ip, userAgent, JSON.stringify(metadata), eventType);
        }
        console.log(`[AUDIT] ${eventType} - ${category}/${severity} - User: ${userId} - IP: ${ip}`);
    } catch (e) {
        console.error('Audit log error:', e);
    }
}

/**
 * Log a security event
 */
function logSecurityEvent(eventType, severity, ip, userId, sessionId, details = {}) {
    try {
        if (db) {
            const result = db.prepare(`
                INSERT INTO security_events 
                (event_type, severity, source_ip, target_user_id, target_session_id, raw_data, detection_method, created_at)
                VALUES (?, ?, ?, ?, ?, ?, 'rule', datetime('now'))
            `).run(eventType, severity, ip, userId, sessionId, JSON.stringify(details));
            return result.lastInsertRowid;
        }
        console.log(`[SECURITY] ${eventType} - ${severity} - IP: ${ip}`);
        return Date.now();
    } catch (e) {
        console.error('Security log error:', e);
        return null;
    }
}

module.exports = router;

