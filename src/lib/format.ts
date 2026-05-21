import type { Resource, ResourceStatus, ResourceType, User, UserRole } from './api'

export const resourceTypeLabels: Record<ResourceType, string> = {
  laptop: 'Portatil',
  room: 'Sala',
  software: 'Software',
  vehicle: 'Vehicle',
}

export const resourceStatusLabels: Record<ResourceStatus, string> = {
  available: 'Disponible',
  assigned: 'Assignat',
}

export const userRoleLabels: Record<UserRole, string> = {
  admin: 'Admin',
  member: 'Membre',
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('ca-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function assignedUserName(resource: Resource, users: User[]) {
  if (resource.assignedToUserId === null) {
    return 'Sense assignar'
  }

  return (
    users.find((user) => user.id === resource.assignedToUserId)?.name ??
    `Usuari #${resource.assignedToUserId}`
  )
}
