module.exports = {
  apps: [{
    name: 'rideaway-api',
    script: './index.js',
    instances: process.env.NODE_ENV === 'production' ? 'max' : 1,
    exec_mode: 'cluster',
    env: { NODE_ENV: 'development' },
    env_production: { NODE_ENV: 'production' },
    log_file: './logs/pm2.log',
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    max_memory_restart: '500M',
    restart_delay: 3000,
    max_restarts: 10,
    min_uptime: '10s',
    kill_timeout: 5000,
    listen_timeout: 10000,
    watch: process.env.NODE_ENV !== 'production',
    ignore_watch: ['node_modules', 'logs', 'uploads'],
    merge_logs: true,
  }]
};
