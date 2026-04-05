// ============================================================
// ESTATEOS — Core TypeScript Types
// ============================================================

export type UserRole = 'admin' | 'resident' | 'technician' | 'security';
export type ApartmentStatus = 'occupied' | 'vacant' | 'maintenance';
export type MaintenanceStatus = 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
export type MaintenancePriority = 'low' | 'medium' | 'high' | 'urgent';
export type MaintenanceCategory = 'plumbing' | 'electrical' | 'hvac' | 'carpentry' | 'cleaning' | 'security' | 'internet' | 'other';
export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'waived' | 'partial';
export type PaymentType = 'rent' | 'service_charge' | 'utility' | 'penalty' | 'deposit' | 'other';
export type VisitorStatus = 'expected' | 'checked_in' | 'checked_out' | 'denied' | 'expired';
export type AlertLevel = 'info' | 'warning' | 'critical';
export type PostVisibility = 'estate' | 'block' | 'public';
export type TechnicianStatus = 'available' | 'busy' | 'offline';

// ============================================================
// CORE ENTITIES
// ============================================================

export interface Estate {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  logo_url?: string;
  accent_color: string;
  subscription_plan: string;
  subscription_expires_at?: string;
  max_units: number;
  is_active: boolean;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  estate_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  is_active: boolean;
  last_seen?: string;
  notification_settings: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  created_at: string;
  updated_at: string;
  // Joined
  estate?: Estate;
}

export interface Block {
  id: string;
  estate_id: string;
  name: string;
  description?: string;
  floor_count: number;
  created_at: string;
  updated_at: string;
}

export interface Apartment {
  id: string;
  estate_id: string;
  block_id?: string;
  unit_number: string;
  floor: number;
  bedrooms: number;
  bathrooms: number;
  area_sqm?: number;
  status: ApartmentStatus;
  monthly_rent?: number;
  service_charge: number;
  description?: string;
  amenities: string[];
  images: string[];
  created_at: string;
  updated_at: string;
  // Joined
  block?: Block;
}

export interface Lease {
  id: string;
  estate_id: string;
  apartment_id: string;
  resident_id: string;
  start_date: string;
  end_date: string;
  monthly_rent: number;
  security_deposit: number;
  is_active: boolean;
  lease_document_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined
  apartment?: Apartment;
  resident?: Profile;
}

// ============================================================
// PAYMENTS
// ============================================================

export interface Payment {
  id: string;
  estate_id: string;
  lease_id?: string;
  resident_id: string;
  apartment_id: string;
  amount: number;
  payment_type: PaymentType;
  status: PaymentStatus;
  due_date: string;
  paid_at?: string;
  reference?: string;
  payment_method?: string;
  receipt_url?: string;
  notes?: string;
  period_month?: number;
  period_year?: number;
  created_at: string;
  updated_at: string;
  // Joined
  resident?: Profile;
  apartment?: Apartment;
}

// ============================================================
// MAINTENANCE
// ============================================================

export interface MaintenanceRequest {
  id: string;
  estate_id: string;
  apartment_id: string;
  resident_id: string;
  technician_id?: string;
  title: string;
  description: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  images: string[];
  scheduled_at?: string;
  completed_at?: string;
  resident_rating?: number;
  resident_feedback?: string;
  estimated_cost?: number;
  actual_cost?: number;
  created_at: string;
  updated_at: string;
  // Joined
  resident?: Profile;
  technician?: Profile;
  apartment?: Apartment;
}

export interface TechnicianProfile {
  id: string;
  estate_id: string;
  specializations: MaintenanceCategory[];
  status: TechnicianStatus;
  rating: number;
  total_jobs: number;
  bio?: string;
  certifications: string[];
  created_at: string;
  updated_at: string;
  // Joined
  profile?: Profile;
}

// ============================================================
// COMMUNITY
// ============================================================

export interface CommunityPost {
  id: string;
  estate_id: string;
  author_id: string;
  block_id?: string;
  title?: string;
  content: string;
  images: string[];
  visibility: PostVisibility;
  is_anonymous: boolean;
  anonymous_alias?: string;
  likes_count: number;
  comments_count: number;
  is_pinned: boolean;
  is_announcement: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  author?: Profile;
  block?: Block;
  user_has_liked?: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  is_anonymous: boolean;
  anonymous_alias?: string;
  parent_id?: string;
  likes_count: number;
  created_at: string;
  updated_at: string;
  // Joined
  author?: Profile;
  replies?: PostComment[];
}

// ============================================================
// MESSAGING
// ============================================================

export interface Conversation {
  id: string;
  estate_id: string;
  name?: string;
  is_group: boolean;
  avatar_url?: string;
  created_by?: string;
  last_message_at?: string;
  last_message_preview?: string;
  created_at: string;
  updated_at: string;
  // Joined
  participants?: ConversationParticipant[];
  unread_count?: number;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  last_read_at?: string;
  is_admin: boolean;
  // Joined
  user?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content?: string;
  media_url?: string;
  media_type?: string;
  is_deleted: boolean;
  reply_to?: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Joined
  sender?: Profile;
  reply?: Message;
}

// ============================================================
// VISITORS
// ============================================================

export interface Visitor {
  id: string;
  estate_id: string;
  host_resident_id: string;
  apartment_id: string;
  visitor_name: string;
  visitor_phone?: string;
  visitor_photo_url?: string;
  vehicle_plate?: string;
  purpose?: string;
  expected_at: string;
  valid_until: string;
  qr_code: string;
  status: VisitorStatus;
  checked_in_at?: string;
  checked_out_at?: string;
  checked_in_by?: string;
  denied_reason?: string;
  created_at: string;
  updated_at: string;
  // Joined
  host?: Profile;
  apartment?: Apartment;
}

// ============================================================
// SECURITY
// ============================================================

export interface SecurityAlert {
  id: string;
  estate_id: string;
  reported_by?: string;
  title: string;
  description: string;
  level: AlertLevel;
  location?: string;
  is_resolved: boolean;
  resolved_at?: string;
  resolved_by?: string;
  resolution_note?: string;
  images: string[];
  created_at: string;
  updated_at: string;
  // Joined
  reporter?: Profile;
}

// ============================================================
// NOTIFICATIONS
// ============================================================

export interface Notification {
  id: string;
  estate_id: string;
  user_id: string;
  title: string;
  body: string;
  type: 'payment' | 'maintenance' | 'visitor' | 'community' | 'security' | 'general';
  reference_id?: string;
  reference_type?: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

// ============================================================
// UI TYPES
// ============================================================

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
  roles?: UserRole[];
  children?: NavItem[];
}

export interface DashboardStat {
  label: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: string;
  color?: string;
}

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  render?: (value: unknown, row: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}
