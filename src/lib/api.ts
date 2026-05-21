export const resourceTypes = ['laptop', 'room', 'software', 'vehicle'] as const
export const resourceStatuses = ['available', 'assigned'] as const
export const userRoles = ['admin', 'member'] as const

export type ResourceType = (typeof resourceTypes)[number]
export type ResourceStatus = (typeof resourceStatuses)[number]
export type UserRole = (typeof userRoles)[number]

export type Resource = {
  id: number
  name: string
  type: ResourceType
  status: ResourceStatus
  location: string
  assignedToUserId: number | null
  createdAt: string
}

export type User = {
  id: number
  name: string
  email: string
  role: UserRole
  active: boolean
  createdAt: string
}

export type CreateResourcePayload = Pick<Resource, 'name' | 'type' | 'location'>
export type UpdateResourcePayload = Partial<Pick<Resource, 'name' | 'type' | 'status' | 'location'>>
export type CreateUserPayload = Pick<User, 'name' | 'email' | 'role'>
export type UpdateUserPayload = Partial<Pick<User, 'name' | 'email' | 'role' | 'active'>>

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

type QueryValue = string | number | boolean | null | undefined

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin)

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  })

  return `${url.pathname}${url.search}`
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  query?: Record<string, QueryValue>,
) {
  const response = await fetch(buildUrl(path, query), {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const details = await response.json().catch(() => undefined)
    const message =
      typeof details?.message === 'string'
        ? details.message
        : Array.isArray(details?.message)
          ? details.message.join(', ')
          : `Error ${response.status}`

    throw new Error(message)
  }

  return response.json() as Promise<T>
}

export const api = {
  listResources: (query?: { type?: ResourceType | ''; status?: ResourceStatus | '' }) =>
    request<Resource[]>('/resources', undefined, query),
  createResource: (payload: CreateResourcePayload) =>
    request<Resource>('/resources', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateResource: (id: number, payload: UpdateResourcePayload) =>
    request<Resource>(`/resources/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteResource: (id: number) => request<Resource>(`/resources/${id}`, { method: 'DELETE' }),
  assignResource: (resourceId: number, userId: number) =>
    request<Resource>(`/resources/${resourceId}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ userId }),
    }),
  releaseResource: (resourceId: number) =>
    request<Resource>(`/resources/${resourceId}/release`, { method: 'PATCH' }),
  listUsers: (query?: { role?: UserRole | ''; active?: '' | 'true' | 'false' }) =>
    request<User[]>('/users', undefined, query),
  createUser: (payload: CreateUserPayload) =>
    request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (id: number, payload: UpdateUserPayload) =>
    request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: number) => request<User>(`/users/${id}`, { method: 'DELETE' }),
  parseResourceAssignment: (command: string) =>
    request<Resource>('/users/parse-resource-assignment', {
      method: 'POST',
      body: JSON.stringify({ command }),
    }),
}
