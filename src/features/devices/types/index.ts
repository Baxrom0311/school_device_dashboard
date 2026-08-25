// ============== Device Types ==============
export type DeviceStatus =
  | 'active'
  | 'inactive'
  | 'maintenance'
  | 'decommissioned'

export type RegistrationStatus = 'unregistered' | 'pending' | 'registered'

export type SubscriptionStatus = 'active' | 'past_due' | 'expired' | 'cancelled'

export type EntitlementState =
  | 'unknown'
  | 'active'
  | 'grace'
  | 'expired'
  | 'invalid_time'
  | 'no_token'

export interface Device {
  id: string
  device_id: string
  school_name: string
  name?: string
  address: string
  description: string
  status: DeviceStatus
  firmware_version: string
  hw_version?: string
  rtc_synced: boolean
  registration_status: RegistrationStatus
  registered_at: string | null
  subscription_status: SubscriptionStatus
  subscription_expires_at: string | null
  subscription_grace_until: string | null
  subscription_is_active: boolean
  entitlement_version?: number
  entitlement_state?: EntitlementState
  entitlement_last_sync_at?: string | null
  entitlement_valid_until?: string | null
  entitlement_grace_until?: string | null
  entitlement_last_error?: string
  last_seen?: string | null
  created_at: string
  updated_at: string
}

export interface DeviceListItem {
  id: string
  device_id: string
  school_name: string
  name?: string
  mac_address?: string
  status: DeviceStatus
  firmware_version: string
  hw_version?: string
  rtc_synced: boolean
  has_schedule: boolean
  registration_status: RegistrationStatus
  registered_at: string | null
  subscription_status: SubscriptionStatus
  subscription_expires_at: string | null
  subscription_grace_until: string | null
  subscription_is_active: boolean
  entitlement_version?: number
  entitlement_state?: EntitlementState
  entitlement_last_sync_at?: string | null
  entitlement_valid_until?: string | null
  entitlement_grace_until?: string | null
  entitlement_last_error?: string
  last_seen?: string | null
  schedules_count?: number
  rtc_battery_status?: RtcBatteryStatus
  wifi_mode?: WifiMode
  schedule_stale?: boolean
  schedule_version?: number | null
  device_schedule_version?: number | null
}

export type RtcBatteryStatus = 'ok' | 'low' | 'dead' | 'unknown'

export type WifiMode = 'sta' | 'ap' | 'ap_sta' | 'disconnected'

export interface DeviceDetail extends Device {
  mac_address?: string
  target_firmware: string | null
  target_firmware_version: string | null
  needs_ota_update: boolean
  schedule: ScheduleNested | null
  api_key: string | null
  is_registered: boolean
  rssi?: number | null
  uptime_sec?: number | null
  free_heap?: number | null
  rtc_battery_status?: RtcBatteryStatus
  rtc_drift_sec?: number | null
  schedule_stale?: boolean
  wifi_mode?: WifiMode
  device_schedule_version?: number | null
}

// ============== Bell Log Types ==============
export interface BellLog {
  id: string
  device: string
  device_id: string
  rang_at: string
  duration_ms: number
  trigger_source: 'schedule' | 'manual' | 'emergency' | 'test'
  created_at: string
}

export interface DeviceCreate {
  device_id: string
  school_name: string
  address?: string
  description?: string
  status?: DeviceStatus
}

export interface DeviceUpdate extends Partial<DeviceCreate> {
  subscription_status?: SubscriptionStatus
  subscription_expires_at?: string | null
  subscription_grace_until?: string | null
}

export interface DeviceSubscriptionEvent {
  id: string
  device: string
  actor: string | null
  actor_name: string
  previous_status: string
  new_status: SubscriptionStatus
  previous_expires_at: string | null
  new_expires_at: string | null
  previous_grace_until: string | null
  new_grace_until: string | null
  note: string
  created_at: string
}

// ============== API Key Types ==============
export interface DeviceAPIKey {
  id: string
  device_id: string
  api_key: string
  registration_status: RegistrationStatus
  registered_at: string | null
  warning?: string
}

// ============== Credentials Types ==============
export interface DeviceCredentials {
  id: string
  device_id: string
  school_name: string
  api_key: string
  registration_status: RegistrationStatus
  mqtt_broker: string
  mqtt_port: number
  mqtt_username: string
  mqtt_password: string
  mqtt_use_tls: boolean
  topics: {
    command: string
    schedule: string
    config: string
    status: string
    ota_status: string
  }
  warning?: string
}

export interface DeviceStats {
  total_devices: number
  registered_devices: number
  pending_devices: number
  rtc_errors: number
  firmware_versions: Record<string, number>
}

// ============== Schedule Types ==============
export interface ScheduleNested {
  id: string
  times: string[]
  times_count: number
  is_active: boolean
  sync_pending: boolean
  version?: number
}

export interface Schedule {
  id: string
  device: string
  device_id: string
  device_name: string
  times: string[]
  times_count: number
  days_mask: number
  bell_duration: number
  is_active: boolean
  timezone: string
  synced_at: string | null
  sync_pending: boolean
  version: number
  created_at: string
  updated_at: string
}

export interface ScheduleCreate {
  device: string
  times: string[]
  is_active?: boolean
  timezone?: string
}

export interface ScheduleUpdate {
  times?: string[]
  is_active?: boolean
  timezone?: string
}

// ============== Firmware Types ==============
export interface FirmwareVersion {
  id: string
  version: string
  file: string
  checksum: string
  file_size: number
  changelog: string
  is_stable: boolean
  min_version: string
  compatible_hw_versions: string[]
  rollout_percentage: number
  created_at: string
  updated_at: string
}

export interface FirmwareListItem {
  id: string
  version: string
  is_stable: boolean
  compatible_hw_versions: string[]
  file_size: number
  created_at: string
}

export interface FirmwareCreate {
  version: string
  file: File
  changelog?: string
  is_stable?: boolean
  min_version?: string
  compatible_hw_versions?: string[]
}

// ============== OTA Batch Types ==============
export type OTABatchStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'cancelled'
export type OTADeviceStatus =
  | 'pending'
  | 'notified'
  | 'downloading'
  | 'success'
  | 'failed'
  | 'skipped'

export interface OTABatch {
  id: string
  name: string
  firmware: string
  firmware_version: string
  status: OTABatchStatus
  devices_per_hour: number
  scheduled_at: string | null
  started_at: string | null
  completed_at: string | null
  total_devices: number
  success_count: number
  failure_count: number
  created_at: string
}

export interface OTABatchDevice {
  id: string
  batch: string
  device: string
  device_id: string
  status: OTADeviceStatus
  notified_at: string | null
  completed_at: string | null
  error_message: string
}

// ============== Device Log Types ==============
export type LogLevel = 'debug' | 'info' | 'warning' | 'error' | 'critical'
export type LogSource = 'device' | 'server' | 'ota' | 'mqtt'

export interface RtcDiagnosticEntry {
  id: string
  device: string
  drift_sec: number
  battery_status: RtcBatteryStatus
  checked_at: string
}

export interface DeviceLog {
  id: string
  device: string
  device_id: string
  level: LogLevel
  source: LogSource
  message: string
  metadata: Record<string, unknown>
  created_at: string
}

// ============== API Response Types ==============
export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface ActionResponse {
  status: 'success' | 'error' | 'queued'
  message: string
  [key: string]: unknown
}

export interface BulkActionResponse {
  status: string
  total: number
  success: number
  failed: number
  offline?: number
  results?: Record<string, boolean>
  details?: Array<{
    device_id: string
    status: string
    message?: string
  }>
}

// ============== Device Claim Types ==============
export interface DeviceClaimRequest {
  device_id: string
  device_name?: string
}

export interface DeviceClaimResponse {
  status: string
  message: string
  device: {
    id: string
    device_id: string
    school_name: string
    status: DeviceStatus
    registration_status: RegistrationStatus
    registered_at: string
    owner_email: string
  }
}
