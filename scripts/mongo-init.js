// DBMonitor MongoDB init script
db = db.getSiblingDB('dbmonitor');

db.createCollection('alert_rules');
db.createCollection('metrics_snapshots');

db.alert_rules.createIndex({ engine: 1, severity: 1 });
db.metrics_snapshots.createIndex({ engine: 1, timestamp: -1 });

print('DBMonitor MongoDB initialized ✓');
