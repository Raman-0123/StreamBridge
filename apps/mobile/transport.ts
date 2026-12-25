import { requireNativeModule } from 'expo-modules-core'
import * as SecureStore from 'expo-secure-store'

export type Device = { address: string; name: string }
export type Target = { address: string; pin: string }
export type Session = Target & { token: string }
export type Status = { state: string; title: string; position: number; duration: number; seekable: boolean; next: number; file?: string; offset?: number; count?: number }
type Reply = Partial<Status> & { error?: string; ticket?: string; pending?: boolean; token?: string; ok?: boolean }
export const lan = requireNativeModule<{
  discover(): void
  stop(): void
  addListener(name: 'device', callback: (device: Device) => void): { remove(): void }
  request(address: string, pin: string, data: string): Promise<string>
  readRange(uri: string, offset: number, length: number): Promise<string>
}>('StreamBridgeLan')

const key = 'streambridge.session'
export const restore = async (): Promise<Session | null> => JSON.parse(await SecureStore.getItemAsync(key) || 'null')
export const persist = (session: Session | null) => session
  ? SecureStore.setItemAsync(key, JSON.stringify(session))
  : SecureStore.deleteItemAsync(key)

export async function exchange(target: Target, op: string, payload: object): Promise<Reply> {
  try {
    const data = await lan.request(target.address, target.pin, JSON.stringify({ v: 1, op, ...payload }))
    return JSON.parse(data)
  } catch {
    return { error: 'offline' }
  }
}

// Commands and file replies share a monotonically increasing sequence.
let queue: Promise<unknown> = Promise.resolve()
export function send(session: Session, op: string, payload: object, expected?: number) {
  const result = queue.then(async () => {
    const snapshot = expected ? { next: expected } : await exchange(session, 'status', { token: session.token })
    if (!snapshot.next) return snapshot as Reply
    return exchange(session, op, { token: session.token, seq: snapshot.next, ...payload })
  })
  queue = result.catch(() => {})
  return result
}
