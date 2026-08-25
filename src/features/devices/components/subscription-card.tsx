import { useMemo, useState } from 'react'
import { addDays, addMonths, addYears, format, formatDistanceToNow } from 'date-fns'
import { uz } from 'date-fns/locale'
import { CalendarClock, Power, Save, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useDeviceSubscriptionEvents,
  useUpdateDevice,
} from '@/features/devices/hooks'
import type {
  DeviceDetail,
  DeviceUpdate,
  EntitlementState,
  SubscriptionStatus,
} from '@/features/devices/types'

interface SubscriptionCardProps {
  device: DeviceDetail
}

const subscriptionLabels: Record<SubscriptionStatus, string> = {
  active: 'Faol',
  past_due: "To'lov kutilmoqda",
  expired: 'Muddati tugagan',
  cancelled: 'Bekor qilingan',
}

const subscriptionBadgeVariants: Record<
  SubscriptionStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  active: 'default',
  past_due: 'outline',
  expired: 'destructive',
  cancelled: 'secondary',
}

const entitlementLabels: Record<EntitlementState, string> = {
  unknown: "Noma'lum",
  active: 'Active',
  grace: 'Grace',
  expired: 'Expired',
  invalid_time: 'RTC xato',
  no_token: "Token yo'q",
}

export function SubscriptionCard({ device }: SubscriptionCardProps) {
  const updateDevice = useUpdateDevice()
  const { data: events } = useDeviceSubscriptionEvents(device.id)
  const [status, setStatus] = useState<SubscriptionStatus>(
    device.subscription_status
  )
  const [expiresAt, setExpiresAt] = useState(
    toDateInputValue(device.subscription_expires_at)
  )
  const [graceUntil, setGraceUntil] = useState(
    toDateInputValue(device.subscription_grace_until)
  )

  const entitlementText = useMemo(() => {
    if (!device.entitlement_version) return 'Hali yuborilmagan'
    return `v${device.entitlement_version}`
  }, [device.entitlement_version])

  function updateSubscription(data: DeviceUpdate) {
    updateDevice.mutate({ id: device.id, data })
  }

  function handleSave() {
    updateSubscription({
      subscription_status: status,
      subscription_expires_at: toEndOfDayIso(expiresAt),
      subscription_grace_until: toEndOfDayIso(graceUntil),
    })
  }

  function handleEnableForMonths(months: number) {
    const expires = endOfDay(addMonths(new Date(), months))
    const grace = endOfDay(addDays(expires, 7))

    setStatus('active')
    setExpiresAt(format(expires, 'yyyy-MM-dd'))
    setGraceUntil(format(grace, 'yyyy-MM-dd'))
    updateSubscription({
      subscription_status: 'active',
      subscription_expires_at: expires.toISOString(),
      subscription_grace_until: grace.toISOString(),
    })
  }

  function handleEnableForYear() {
    const expires = endOfDay(addYears(new Date(), 1))
    const grace = endOfDay(addDays(expires, 7))

    setStatus('active')
    setExpiresAt(format(expires, 'yyyy-MM-dd'))
    setGraceUntil(format(grace, 'yyyy-MM-dd'))
    updateSubscription({
      subscription_status: 'active',
      subscription_expires_at: expires.toISOString(),
      subscription_grace_until: grace.toISOString(),
    })
  }

  function handleDisable() {
    const yesterday = endOfDay(addDays(new Date(), -1))

    setStatus('expired')
    setExpiresAt(format(yesterday, 'yyyy-MM-dd'))
    setGraceUntil(format(yesterday, 'yyyy-MM-dd'))
    updateSubscription({
      subscription_status: 'expired',
      subscription_expires_at: yesterday.toISOString(),
      subscription_grace_until: yesterday.toISOString(),
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <ShieldCheck className='h-5 w-5' />
          Obuna boshqaruvi
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-5'>
        <div className='grid gap-4 sm:grid-cols-3'>
          <div>
            <p className='text-sm text-muted-foreground'>Holat</p>
            <Badge variant={subscriptionBadgeVariants[device.subscription_status]}>
              {subscriptionLabels[device.subscription_status]}
            </Badge>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Device ishlashi</p>
            <Badge
              variant={device.subscription_is_active ? 'default' : 'destructive'}
            >
              {device.subscription_is_active ? 'Ruxsat bor' : 'Bloklangan'}
            </Badge>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Entitlement</p>
            <p className='text-sm font-medium'>{entitlementText}</p>
          </div>
        </div>

        <div className='grid gap-4 rounded-md border p-3 sm:grid-cols-4'>
          <div>
            <p className='text-sm text-muted-foreground'>Firmware token</p>
            <p className='text-sm font-medium'>
              {entitlementLabels[device.entitlement_state || 'unknown']}
            </p>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Oxirgi sync</p>
            <p className='text-sm'>
              {device.entitlement_last_sync_at
                ? formatDistanceToNow(new Date(device.entitlement_last_sync_at), {
                    addSuffix: true,
                    locale: uz,
                  })
                : '-'}
            </p>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Token muddati</p>
            <p className='text-sm'>
              {device.entitlement_valid_until
                ? format(new Date(device.entitlement_valid_until), 'dd.MM.yyyy')
                : '-'}
            </p>
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Xato</p>
            <p className='truncate text-sm'>
              {device.entitlement_last_error || '-'}
            </p>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-3'>
          <div className='space-y-2'>
            <Label>Status</Label>
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as SubscriptionStatus)}
            >
              <SelectTrigger className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='active'>Faol</SelectItem>
                <SelectItem value='past_due'>To'lov kutilmoqda</SelectItem>
                <SelectItem value='expired'>Muddati tugagan</SelectItem>
                <SelectItem value='cancelled'>Bekor qilingan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-2'>
            <Label htmlFor='subscription_expires_at'>Tugash sanasi</Label>
            <Input
              id='subscription_expires_at'
              type='date'
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='subscription_grace_until'>Grace sanasi</Label>
            <Input
              id='subscription_grace_until'
              type='date'
              value={graceUntil}
              onChange={(event) => setGraceUntil(event.target.value)}
            />
          </div>
        </div>

        <div className='flex flex-wrap gap-2'>
          <Button
            size='sm'
            variant='outline'
            onClick={() => handleEnableForMonths(1)}
            disabled={updateDevice.isPending}
          >
            <CalendarClock className='mr-2 h-4 w-4' />
            1 oyga yoqish
          </Button>
          <Button
            size='sm'
            variant='outline'
            onClick={handleEnableForYear}
            disabled={updateDevice.isPending}
          >
            <CalendarClock className='mr-2 h-4 w-4' />
            1 yilga yoqish
          </Button>
          <Button
            size='sm'
            variant='destructive'
            onClick={handleDisable}
            disabled={updateDevice.isPending}
          >
            <Power className='mr-2 h-4 w-4' />
            O'chirish
          </Button>
          <Button
            size='sm'
            onClick={handleSave}
            disabled={updateDevice.isPending}
          >
            <Save className='mr-2 h-4 w-4' />
            Saqlash
          </Button>
        </div>

        <div className='space-y-3'>
          <div className='text-sm font-medium'>Obuna tarixi</div>
          <div className='space-y-2'>
            {events?.results.length ? (
              events.results.slice(0, 5).map((event) => (
                <div
                  key={event.id}
                  className='flex flex-col gap-1 rounded-md border p-3 text-sm sm:flex-row sm:items-center sm:justify-between'
                >
                  <div>
                    <span className='font-medium'>{event.actor_name}</span>
                    <span className='text-muted-foreground'>
                      {' '}
                      {event.previous_status || '-'} → {event.new_status}
                    </span>
                    <div className='text-xs text-muted-foreground'>
                      {formatNullableDate(event.previous_expires_at)} →{' '}
                      {formatNullableDate(event.new_expires_at)}
                    </div>
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    {formatDistanceToNow(new Date(event.created_at), {
                      addSuffix: true,
                      locale: uz,
                    })}
                  </span>
                </div>
              ))
            ) : (
              <p className='text-sm text-muted-foreground'>
                Hali obuna o'zgarishi yozilmagan.
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function toDateInputValue(value: string | null): string {
  if (!value) return ''
  return format(new Date(value), 'yyyy-MM-dd')
}

function toEndOfDayIso(value: string): string | null {
  if (!value) return null
  return endOfDay(new Date(`${value}T00:00:00`)).toISOString()
}

function endOfDay(date: Date): Date {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

function formatNullableDate(value: string | null): string {
  if (!value) return '-'
  return format(new Date(value), 'dd.MM.yyyy')
}
