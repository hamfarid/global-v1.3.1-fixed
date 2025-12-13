#!/usr/bin/env node

/**
 * Create Admin User Script
 * Creates an admin user in the database
 */

const { initDatabase, closeDatabase } = require('../database/db-factory')
const User = require('../models/User')
const readline = require('readline')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve)
  })
}

async function createAdmin() {
  try {
    console.log('🔄 Initializing database...')
    await initDatabase()

    console.log('👤 Creating admin user...\n')

    const email = await question('Email: ')
    if (!email) {
      console.error('❌ Email is required')
      process.exit(1)
    }

    // Check if user exists
    const existing = await User.findByEmail(email)
    if (existing) {
      console.log('⚠️ User already exists with this email')
      const update = await question('Update to admin? (y/n): ')
      if (update.toLowerCase() === 'y') {
        await User.update(existing.id, { role: 'admin' })
        console.log('✅ User updated to admin')
        await closeDatabase()
        process.exit(0)
      } else {
        console.log('❌ Cancelled')
        process.exit(0)
      }
    }

    const name = await question('Name: ') || 'Admin'
    const password = await question('Password: ')
    if (!password) {
      console.error('❌ Password is required')
      process.exit(1)
    }

    // Validate password
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/
    if (!passwordRegex.test(password)) {
      console.error('❌ Password does not meet requirements')
      console.error('   - At least 8 characters')
      console.error('   - At least one lowercase letter')
      console.error('   - At least one uppercase letter')
      console.error('   - At least one number')
      console.error('   - At least one special character')
      process.exit(1)
    }

    // Create admin user
    const user = await User.create({
      email,
      password,
      name,
      role: 'admin'
    })

    console.log('\n✅ Admin user created successfully!')
    console.log(`   ID: ${user.id}`)
    console.log(`   Email: ${user.email}`)
    console.log(`   Name: ${user.name}`)
    console.log(`   Role: ${user.role}`)

    await closeDatabase()
    process.exit(0)
  } catch (error) {
    console.error('❌ Error creating admin user:', error)
    await closeDatabase()
    process.exit(1)
  }
}

if (require.main === module) {
  createAdmin().finally(() => {
    rl.close()
  })
}

module.exports = { createAdmin }

