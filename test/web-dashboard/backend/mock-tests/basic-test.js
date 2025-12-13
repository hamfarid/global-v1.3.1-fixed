/**
 * Basic Mock Test - للاختبار فقط
 * لا يتطلب أدوات خارجية
 */

module.exports = async function basicTest(targetUrl) {
    console.log(`🧪 Running Basic Test on ${targetUrl}`);
    
    try {
        // محاكاة اختبار بسيط
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // نتيجة عشوائية
        const rand = Math.random();
        
        if (rand < 0.7) {
            // 70% نجاح
            return {
                status: 'success',
                message: 'Basic test passed',
                timestamp: new Date().toISOString(),
                details: {
                    test: 'basic-test',
                    result: 'passed'
                }
            };
        } else if (rand < 0.85) {
            // 15% ثغرة
            return {
                status: 'warning',
                message: 'Potential vulnerability found',
                timestamp: new Date().toISOString(),
                vulnerability: {
                    severity: 'medium',
                    description: 'Test vulnerability detected',
                    recommendation: 'Fix this issue'
                }
            };
        } else {
            // 15% خطأ
            return {
                status: 'error',
                message: 'Test failed',
                timestamp: new Date().toISOString(),
                error: 'Connection timeout'
            };
        }
    } catch (error) {
        return {
            status: 'error',
            message: 'Test execution failed',
            timestamp: new Date().toISOString(),
            error: error.message
        };
    }
};

