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
        old_values: (input.oldValues || {}) as any,
        new_values: (input.newValues || {}) as any,
        ip_address: ipAddress,
        user_agent: userAgent,
      }
    })
  } catch (error) {
    console.error('Audit Log Error:', error)
    // El sistema de auditoría nunca debe detener el flujo del usuario
  }
}
