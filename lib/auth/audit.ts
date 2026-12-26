import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma/client'

export interface AuditLogInput {
  userId: string
  userName: string
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW'
  tableName: string
  recordId: string
  oldValues?: Record<string, unknown>
  newValues?: Record<string, unknown>
  request?: Request
}

/**
 * Convierte una fila de Prisma (o un objeto validado con Zod) al tipo Json de
 * AuditLog. Prisma serializa los campos Json con JSON.stringify, así que los
 * Date se guardan como string ISO.
 */
export function toAuditJson(value: Record<string, unknown>): Prisma.InputJsonObject {
  return value as Prisma.InputJsonObject
}

export async function logAudit(input: AuditLogInput): Promise<void> {
  try {
    const ipAddress = input.request?.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown'
    const userAgent = input.request?.headers.get('user-agent') || 'unknown'

    await prisma.auditLog.create({
      data: {
        user_id: input.userId,
        user_name: input.userName,
        action: input.action,
        table_name: input.tableName,
        record_id: input.recordId,
        old_values: toAuditJson(input.oldValues || {}),
        new_values: toAuditJson(input.newValues || {}),
        ip_address: ipAddress,
        user_agent: userAgent,
      }
    })
  } catch (error) {
    console.error('Audit Log Error:', error)
    // El sistema de auditoría nunca debe detener el flujo del usuario
  }
}
