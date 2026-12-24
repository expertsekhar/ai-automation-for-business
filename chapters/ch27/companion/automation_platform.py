"""Dependency-free educational reference: durable, tenant-scoped automation engine."""
import json, sqlite3, time, uuid
from contextlib import contextmanager

SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, tenant TEXT NOT NULL,
 kind TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, next_at REAL NOT NULL DEFAULT 0,
 created_at REAL NOT NULL);
CREATE TABLE IF NOT EXISTS outbox (id TEXT PRIMARY KEY, tenant TEXT NOT NULL,
 job_id TEXT NOT NULL, event_type TEXT NOT NULL, payload TEXT NOT NULL,
 delivered INTEGER NOT NULL DEFAULT 0, UNIQUE(job_id,event_type));
CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY AUTOINCREMENT,
 tenant TEXT NOT NULL, job_id TEXT NOT NULL, action TEXT NOT NULL,
 at REAL NOT NULL);
"""
MAX_ATTEMPTS=3

class Platform:
    def __init__(self, path=':memory:'):
        self.db=sqlite3.connect(path)
        self.db.row_factory=sqlite3.Row
        self.db.executescript(SCHEMA)
    def submit(self,tenant,kind,payload,job_id=None):
        if not tenant or not kind: raise ValueError('tenant and kind required')
        if kind != 'saas_onboarding': raise ValueError('unsupported workflow')
        job_id=job_id or str(uuid.uuid4())
        with self.db:
            self.db.execute('INSERT INTO jobs VALUES (?,?,?,?,?,?,?,?)',
                (job_id,tenant,kind,json.dumps(payload),'pending',0,0,time.time()))
            self._audit(tenant,job_id,'submitted')
        return job_id
    def _audit(self,tenant,job_id,action):
        self.db.execute('INSERT INTO audit(tenant,job_id,action,at) VALUES (?,?,?,?)',
            (tenant,job_id,action,time.time()))
    def get(self,tenant,job_id):
        row=self.db.execute('SELECT * FROM jobs WHERE tenant=? AND id=?',
            (tenant,job_id)).fetchone()
        if row is None: raise KeyError('job not found in tenant scope')
        return dict(row)
    def process(self,tenant,job_id,approved=False,simulate_failure=False):
        with self.db:
            job=self.get(tenant,job_id)
            if job['status'] in ('completed','dead_letter'): return job['status']
            if job['next_at']>time.time(): return 'backoff'
            if not approved:
                self._audit(tenant,job_id,'approval_required')
                return 'approval_required'
            if simulate_failure:
                attempt=job['attempts']+1
                status='dead_letter' if attempt>=MAX_ATTEMPTS else 'retry'
                next_at=time.time()+min(2**attempt,60)
                self.db.execute('UPDATE jobs SET attempts=?,status=?,next_at=? WHERE id=? AND tenant=?',
                    (attempt,status,next_at,job_id,tenant))
                self._audit(tenant,job_id,status)
                return status
            self.db.execute('UPDATE jobs SET status=? WHERE id=? AND tenant=?',
                ('completed',job_id,tenant))
            event_id=str(uuid.uuid4())
            self.db.execute('INSERT OR IGNORE INTO outbox VALUES (?,?,?,?,?,0)',
                (event_id,tenant,job_id,'onboarding.review_completed',
                 json.dumps({'job_id':job_id,'tenant':tenant,'result':'review_only'})))
            self._audit(tenant,job_id,'completed_review_only')
            return 'completed'
    def pending_events(self,tenant):
        return [dict(x) for x in self.db.execute(
            'SELECT * FROM outbox WHERE tenant=? AND delivered=0',(tenant,))]
    def mark_delivered(self,tenant,event_id):
        with self.db:
            cur=self.db.execute('UPDATE outbox SET delivered=1 WHERE tenant=? AND id=?',
                (tenant,event_id))
            if cur.rowcount!=1: raise KeyError('event not found in tenant scope')
