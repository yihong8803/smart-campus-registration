export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'organizer'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          role: 'admin' | 'organizer'
          is_active?: boolean
        }
        Update: {
          email?: string
          name?: string
          role?: 'admin' | 'organizer'
          is_active?: boolean
        }
      }
      devices: {
        Row: {
          id: string
          name: string
          location: string
          venue: string
          is_active: boolean
          portal_slug: string
          last_seen_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          location: string
          venue: string
          is_active?: boolean
          portal_slug: string
          last_seen_at?: string | null
        }
        Update: {
          name?: string
          location?: string
          venue?: string
          is_active?: boolean
          portal_slug?: string
          last_seen_at?: string | null
        }
      }
      device_organizers: {
        Row: {
          device_id: string
          organizer_id: string
        }
        Insert: {
          device_id: string
          organizer_id: string
        }
      }
      sessions: {
        Row: {
          id: string
          title: string
          type_label: string
          start_at: string
          end_at: string
          device_id: string
          created_by: string
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          type_label: string
          start_at: string
          end_at: string
          device_id: string
          created_by: string
          status?: 'active' | 'inactive'
        }
        Update: {
          title?: string
          type_label?: string
          start_at?: string
          end_at?: string
          device_id?: string
          status?: 'active' | 'inactive'
        }
      }
      scan_records: {
        Row: {
          id: string
          session_id: string
          device_id: string
          student_email: string
          student_name: string
          student_id: string
          scanned_at: string
        }
        Insert: {
          id?: string
          session_id: string
          device_id: string
          student_email: string
          student_name: string
          student_id: string
          scanned_at?: string
        }
      }
    }
    Functions: {
      activate_session: {
        Args: { p_session_id: string }
        Returns: Database['public']['Tables']['sessions']['Row']
      }
      set_session_status: {
        Args: { p_session_id: string; p_status: string }
        Returns: Database['public']['Tables']['sessions']['Row']
      }
    }
  }
}

export type DeviceRow = Database['public']['Tables']['devices']['Row']
export type DeviceOrganizerRow = Database['public']['Tables']['device_organizers']['Row']
export type SessionRow = Database['public']['Tables']['sessions']['Row']
export type ScanRecordRow = Database['public']['Tables']['scan_records']['Row']
export type ProfileRow = Database['public']['Tables']['profiles']['Row']

export type DeviceWithOrganizers = DeviceRow & {
  device_organizers: { organizer_id: string }[]
}
