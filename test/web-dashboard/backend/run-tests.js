#!/usr/bin/env node

/**
 * CLI Test Runner
 * Run security tests from command line
 * Usage: node run-tests.js [test-id] [target-url]
 */

const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const TEST_DIR = path.join(__dirname, 'tests');
const allTests = require('./all-tests-config.js');

function printBanner() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║         SECURITY TESTING DASHBOARD - CLI RUNNER            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
}

function printHelp() {
    console.log('Usage: node run-tests.js <command> [options]\n');
    console.log('Commands:');
    console.log('  list                   List all available tests');
    console.log('  run <test-id> <url>    Run a specific test');
    console.log('  run-all <url>          Run all non-destructive tests');
    console.log('  categories             List test categories\n');
    console.log('Examples:');
    console.log('  node run-tests.js list');
    console.log('  node run-tests.js run basic-security https://example.com');
    console.log('  node run-tests.js run-all https://example.com');
}

function listTests() {
    console.log('📋 Available Tests (' + allTests.length + ' total):\n');

    // Group by category
    const categories = {};
    for (const test of allTests) {
        if (!categories[test.category]) {
            categories[test.category] = [];
        }
        categories[test.category].push(test);
    }

    for (const [category, tests] of Object.entries(categories)) {
        console.log(`\n🏷️  ${category.toUpperCase()} (${tests.length} tests)`);
        console.log('─'.repeat(50));
        for (const test of tests) {
            const destructive = test.destructive ? '⚠️ ' : '  ';
            console.log(`${destructive}${test.id.padEnd(30)} ${test.name}`);
        }
    }
}

function listCategories() {
    const categories = {};
    for (const test of allTests) {
        if (!categories[test.category]) {
            categories[test.category] = 0;
        }
        categories[test.category]++;
    }

    console.log('📁 Test Categories:\n');
    for (const [category, count] of Object.entries(categories)) {
        console.log(`   ${category.padEnd(20)} ${count} tests`);
    }
}

async function runTest(testId, targetUrl) {
    const test = allTests.find(t => t.id === testId);
    
    if (!test) {
        console.error(`❌ Test not found: ${testId}`);
        console.log('\nUse "node run-tests.js list" to see available tests');
        process.exit(1);
    }

    const testPath = path.join(TEST_DIR, test.path);
    
    if (!fs.existsSync(testPath)) {
        console.error(`❌ Test file not found: ${test.path}`);
        process.exit(1);
    }

    console.log(`🧪 Running: ${test.name}`);
    console.log(`📍 Target: ${targetUrl}`);
    console.log(`📁 File: ${test.path}\n`);
    console.log('─'.repeat(60));

    return new Promise((resolve, reject) => {
        const child = spawn('node', [testPath, targetUrl], {
            stdio: 'inherit',
            env: { ...process.env, TARGET_URL: targetUrl }
        });

        child.on('close', (code) => {
            console.log('─'.repeat(60));
            if (code === 0) {
                console.log('\n✅ Test completed successfully');
                resolve();
            } else {
                console.log(`\n⚠️ Test exited with code: ${code}`);
                resolve();
            }
        });

        child.on('error', (err) => {
            console.error('❌ Error running test:', err.message);
            reject(err);
        });
    });
}

async function runAllTests(targetUrl) {
    const nonDestructive = allTests.filter(t => !t.destructive);
    
    console.log(`🚀 Running ${nonDestructive.length} non-destructive tests`);
    console.log(`📍 Target: ${targetUrl}\n`);

    let passed = 0;
    let failed = 0;

    for (const test of nonDestructive) {
        const testPath = path.join(TEST_DIR, test.path);
        
        if (!fs.existsSync(testPath)) {
            console.log(`⏭️  Skipping ${test.id} (file not found)`);
            continue;
        }

        process.stdout.write(`🧪 ${test.id}... `);

        try {
            await new Promise((resolve, reject) => {
                const child = spawn('node', [testPath, targetUrl], {
                    stdio: 'pipe',
                    env: { ...process.env, TARGET_URL: targetUrl }
                });

                let output = '';
                child.stdout.on('data', (data) => output += data);
                child.stderr.on('data', (data) => output += data);

                const timeout = setTimeout(() => {
                    child.kill();
                    reject(new Error('Timeout'));
                }, 60000);

                child.on('close', (code) => {
                    clearTimeout(timeout);
                    if (code === 0) {
                        resolve();
                    } else {
                        reject(new Error(`Exit code: ${code}`));
                    }
                });

                child.on('error', reject);
            });

            console.log('✅');
            passed++;
        } catch (err) {
            console.log(`❌ (${err.message})`);
            failed++;
        }
    }

    console.log('\n' + '═'.repeat(60));
    console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
    console.log(`📈 Pass rate: ${Math.round(passed / (passed + failed) * 100)}%`);
}

// Main
async function main() {
    printBanner();

    const args = process.argv.slice(2);
    const command = args[0];

    switch (command) {
        case 'list':
            listTests();
            break;
        case 'categories':
            listCategories();
            break;
        case 'run':
            if (args.length < 3) {
                console.error('❌ Missing arguments');
                console.log('Usage: node run-tests.js run <test-id> <target-url>');
                process.exit(1);
            }
            await runTest(args[1], args[2]);
            break;
        case 'run-all':
            if (args.length < 2) {
                console.error('❌ Missing target URL');
                console.log('Usage: node run-tests.js run-all <target-url>');
                process.exit(1);
            }
            await runAllTests(args[1]);
            break;
        case 'help':
        case '--help':
        case '-h':
            printHelp();
            break;
        default:
            printHelp();
    }
}

main().catch(console.error);

