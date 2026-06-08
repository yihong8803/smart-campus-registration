export interface ParsedStudentEmail {
  studentEmail: string
  studentName: string
  studentId: string
}

export function parseStudentEmail(email: string): ParsedStudentEmail {
  const localPart = email.split('@')[0] ?? email
  const underscoreIndex = localPart.indexOf('_')

  if (underscoreIndex === -1) {
    return {
      studentEmail: email,
      studentName: localPart,
      studentId: localPart.replace(/\D/g, '') || localPart,
    }
  }

  const studentName = localPart.slice(0, underscoreIndex)
  const studentId = localPart.slice(underscoreIndex + 1)

  return {
    studentEmail: email,
    studentName,
    studentId,
  }
}
