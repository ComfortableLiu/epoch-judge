export interface HealthChecksResponse {
  database: 'up' | 'down';
  redis: 'up' | 'down';
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  checks: HealthChecksResponse;
  service: 'epoch-judge-api';
}
