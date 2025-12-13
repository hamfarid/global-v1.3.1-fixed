#!/usr/bin/env node

/**
 * Docker Helper Script
 * Utility script for Docker operations
 */

const { exec } = require('child_process')
const fs = require('fs')
const path = require('path')

const commands = {
  build: 'docker-compose build',
  up: 'docker-compose up -d',
  down: 'docker-compose down',
  logs: 'docker-compose logs -f',
  restart: 'docker-compose restart',
  ps: 'docker-compose ps',
  exec: (service, cmd) => `docker-compose exec ${service} ${cmd}`,
  dev: 'docker-compose -f docker-compose.dev.yml up',
  devDown: 'docker-compose -f docker-compose.dev.yml down'
}

function runCommand(command, options = {}) {
  return new Promise((resolve, reject) => {
    exec(command, options, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error: ${error.message}`)
        reject(error)
        return
      }
      if (stderr) {
        console.error(`Stderr: ${stderr}`)
      }
      console.log(stdout)
      resolve(stdout)
    })
  })
}

async function main() {
  const args = process.argv.slice(2)
  const command = args[0]

  try {
    switch (command) {
      case 'build':
        console.log('🔨 Building Docker images...')
        await runCommand(commands.build)
        break

      case 'up':
        console.log('🚀 Starting services...')
        await runCommand(commands.up)
        break

      case 'down':
        console.log('🛑 Stopping services...')
        await runCommand(commands.down)
        break

      case 'logs':
        const service = args[1] || ''
        console.log(`📋 Viewing logs${service ? ` for ${service}` : ''}...`)
        await runCommand(service ? `docker-compose logs -f ${service}` : commands.logs)
        break

      case 'restart':
        const restartService = args[1] || ''
        console.log(`🔄 Restarting${restartService ? ` ${restartService}` : ' all services'}...`)
        await runCommand(restartService ? `docker-compose restart ${restartService}` : commands.restart)
        break

      case 'ps':
        console.log('📊 Container status:')
        await runCommand(commands.ps)
        break

      case 'dev':
        console.log('🛠️ Starting development environment...')
        await runCommand(commands.dev)
        break

      case 'clean':
        console.log('🧹 Cleaning Docker resources...')
        await runCommand('docker-compose down -v')
        await runCommand('docker system prune -f')
        console.log('✅ Cleanup complete')
        break

      case 'health':
        console.log('🏥 Checking service health...')
        await runCommand('curl -f http://localhost:1005/api/health || echo "Backend not responding"')
        break

      default:
        console.log(`
Docker Helper - Ultimate Security Testing Dashboard

Usage: node scripts/docker-helper.js <command> [options]

Commands:
  build              Build Docker images
  up                 Start all services
  down               Stop all services
  logs [service]     View logs (optionally for specific service)
  restart [service]  Restart services (optionally specific service)
  ps                 Show container status
  dev                Start development environment
  clean              Clean up Docker resources
  health             Check service health

Examples:
  node scripts/docker-helper.js build
  node scripts/docker-helper.js up
  node scripts/docker-helper.js logs backend
  node scripts/docker-helper.js restart backend
        `)
    }
  } catch (error) {
    console.error('❌ Command failed:', error.message)
    process.exit(1)
  }
}

if (require.main === module) {
  main()
}

module.exports = { runCommand, commands }

