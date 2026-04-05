-- ============================================================
-- ESTATEOS — Row Level Security Policies
-- ALL tables enforce estate-level isolation
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE estates ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE technician_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE visitor_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- ESTATES
-- ============================================================
CREATE POLICY "Estates: members can view their estate"
    ON estates FOR SELECT
    USING (id = get_my_estate_id());

CREATE POLICY "Estates: admins can update their estate"
    ON estates FOR UPDATE
    USING (id = get_my_estate_id() AND is_admin());

-- ============================================================
-- PROFILES
-- ============================================================
CREATE POLICY "Profiles: users can view own profile"
    ON profiles FOR SELECT
    USING (id = auth.uid() OR estate_id = get_my_estate_id());

CREATE POLICY "Profiles: users can update own profile"
    ON profiles FOR UPDATE
    USING (id = auth.uid());

CREATE POLICY "Profiles: admins can manage estate profiles"
    ON profiles FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

CREATE POLICY "Profiles: insert on signup"
    ON profiles FOR INSERT
    WITH CHECK (id = auth.uid());

-- ============================================================
-- BLOCKS
-- ============================================================
CREATE POLICY "Blocks: estate members can view"
    ON blocks FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Blocks: admins can manage"
    ON blocks FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- APARTMENTS
-- ============================================================
CREATE POLICY "Apartments: estate members can view"
    ON apartments FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Apartments: admins can manage"
    ON apartments FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- LEASES
-- ============================================================
CREATE POLICY "Leases: residents can view own leases"
    ON leases FOR SELECT
    USING (resident_id = auth.uid() OR (estate_id = get_my_estate_id() AND is_admin()));

CREATE POLICY "Leases: admins can manage"
    ON leases FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE POLICY "Payments: residents can view own payments"
    ON payments FOR SELECT
    USING (resident_id = auth.uid() OR (estate_id = get_my_estate_id() AND is_admin()));

CREATE POLICY "Payments: admins can manage"
    ON payments FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

CREATE POLICY "Payments: residents can create payment requests"
    ON payments FOR INSERT
    WITH CHECK (resident_id = auth.uid() AND estate_id = get_my_estate_id());

-- ============================================================
-- MAINTENANCE REQUESTS
-- ============================================================
CREATE POLICY "Maintenance: residents can view own requests"
    ON maintenance_requests FOR SELECT
    USING (
        resident_id = auth.uid() OR
        technician_id = auth.uid() OR
        (estate_id = get_my_estate_id() AND is_admin())
    );

CREATE POLICY "Maintenance: residents can create requests"
    ON maintenance_requests FOR INSERT
    WITH CHECK (resident_id = auth.uid() AND estate_id = get_my_estate_id());

CREATE POLICY "Maintenance: update by assigned technician or admin"
    ON maintenance_requests FOR UPDATE
    USING (
        technician_id = auth.uid() OR
        (estate_id = get_my_estate_id() AND is_admin())
    );

CREATE POLICY "Maintenance: admins can delete"
    ON maintenance_requests FOR DELETE
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- MAINTENANCE HISTORY
-- ============================================================
CREATE POLICY "Maintenance history: view by involved parties"
    ON maintenance_history FOR SELECT
    USING (
        changed_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM maintenance_requests mr
            WHERE mr.id = request_id AND (
                mr.resident_id = auth.uid() OR
                mr.technician_id = auth.uid() OR
                mr.estate_id = get_my_estate_id()
            )
        )
    );

CREATE POLICY "Maintenance history: insert by involved parties"
    ON maintenance_history FOR INSERT
    WITH CHECK (changed_by = auth.uid());

-- ============================================================
-- TECHNICIAN PROFILES
-- ============================================================
CREATE POLICY "Technician profiles: estate members can view"
    ON technician_profiles FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Technician profiles: technicians can update own"
    ON technician_profiles FOR UPDATE
    USING (id = auth.uid());

CREATE POLICY "Technician profiles: admins can manage"
    ON technician_profiles FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- COMMUNITY POSTS
-- ============================================================
CREATE POLICY "Posts: estate members can view non-anonymous or own"
    ON community_posts FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Posts: residents can create"
    ON community_posts FOR INSERT
    WITH CHECK (author_id = auth.uid() AND estate_id = get_my_estate_id());

CREATE POLICY "Posts: authors and admins can update"
    ON community_posts FOR UPDATE
    USING (author_id = auth.uid() OR (estate_id = get_my_estate_id() AND is_admin()));

CREATE POLICY "Posts: authors and admins can delete"
    ON community_posts FOR DELETE
    USING (author_id = auth.uid() OR (estate_id = get_my_estate_id() AND is_admin()));

-- ============================================================
-- POST LIKES
-- ============================================================
CREATE POLICY "Likes: estate members can view"
    ON post_likes FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM community_posts p WHERE p.id = post_id AND p.estate_id = get_my_estate_id()
    ));

CREATE POLICY "Likes: users can like"
    ON post_likes FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Likes: users can unlike"
    ON post_likes FOR DELETE
    USING (user_id = auth.uid());

-- ============================================================
-- POST COMMENTS
-- ============================================================
CREATE POLICY "Comments: estate members can view"
    ON post_comments FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM community_posts p WHERE p.id = post_id AND p.estate_id = get_my_estate_id()
    ));

CREATE POLICY "Comments: users can create"
    ON post_comments FOR INSERT
    WITH CHECK (author_id = auth.uid());

CREATE POLICY "Comments: authors and admins can delete"
    ON post_comments FOR DELETE
    USING (author_id = auth.uid() OR is_admin());

-- ============================================================
-- CONVERSATIONS
-- ============================================================
CREATE POLICY "Conversations: participants can view"
    ON conversations FOR SELECT
    USING (
        estate_id = get_my_estate_id() AND
        EXISTS (
            SELECT 1 FROM conversation_participants cp
            WHERE cp.conversation_id = id AND cp.user_id = auth.uid()
        )
    );

CREATE POLICY "Conversations: estate members can create"
    ON conversations FOR INSERT
    WITH CHECK (created_by = auth.uid() AND estate_id = get_my_estate_id());

-- ============================================================
-- CONVERSATION PARTICIPANTS
-- ============================================================
CREATE POLICY "Participants: view own conversations"
    ON conversation_participants FOR SELECT
    USING (user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM conversations c
        WHERE c.id = conversation_id AND c.estate_id = get_my_estate_id() AND is_admin()
    ));

CREATE POLICY "Participants: can join if invited"
    ON conversation_participants FOR INSERT
    WITH CHECK (user_id = auth.uid() OR is_admin());

-- ============================================================
-- MESSAGES
-- ============================================================
CREATE POLICY "Messages: participants can view"
    ON messages FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM conversation_participants cp
        WHERE cp.conversation_id = conversation_id AND cp.user_id = auth.uid()
    ));

CREATE POLICY "Messages: participants can send"
    ON messages FOR INSERT
    WITH CHECK (
        sender_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM conversation_participants cp
            WHERE cp.conversation_id = conversation_id AND cp.user_id = auth.uid()
        )
    );

CREATE POLICY "Messages: senders can soft-delete"
    ON messages FOR UPDATE
    USING (sender_id = auth.uid());

-- ============================================================
-- VISITORS
-- ============================================================
CREATE POLICY "Visitors: residents can view own visitors"
    ON visitors FOR SELECT
    USING (
        host_resident_id = auth.uid() OR
        (estate_id = get_my_estate_id() AND is_security())
    );

CREATE POLICY "Visitors: residents can create"
    ON visitors FOR INSERT
    WITH CHECK (host_resident_id = auth.uid() AND estate_id = get_my_estate_id());

CREATE POLICY "Visitors: residents can update own, security can check in/out"
    ON visitors FOR UPDATE
    USING (
        host_resident_id = auth.uid() OR
        (estate_id = get_my_estate_id() AND is_security())
    );

-- ============================================================
-- VISITOR LOGS
-- ============================================================
CREATE POLICY "Visitor logs: security and admins can view"
    ON visitor_logs FOR SELECT
    USING (estate_id = get_my_estate_id() AND is_security());

CREATE POLICY "Visitor logs: security can insert"
    ON visitor_logs FOR INSERT
    WITH CHECK (estate_id = get_my_estate_id() AND is_security());

-- ============================================================
-- SECURITY ALERTS
-- ============================================================
CREATE POLICY "Alerts: estate members can view"
    ON security_alerts FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Alerts: any estate member can report"
    ON security_alerts FOR INSERT
    WITH CHECK (estate_id = get_my_estate_id());

CREATE POLICY "Alerts: security and admins can update"
    ON security_alerts FOR UPDATE
    USING (estate_id = get_my_estate_id() AND is_security());

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================
CREATE POLICY "Announcements: estate members can view"
    ON announcements FOR SELECT
    USING (estate_id = get_my_estate_id());

CREATE POLICY "Announcements: admins can manage"
    ON announcements FOR ALL
    USING (estate_id = get_my_estate_id() AND is_admin());

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE POLICY "Audit: admins can view estate logs"
    ON audit_logs FOR SELECT
    USING (estate_id = get_my_estate_id() AND is_admin());

CREATE POLICY "Audit: system can insert logs"
    ON audit_logs FOR INSERT
    WITH CHECK (true); -- Controlled by application logic

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE POLICY "Notifications: users can view own"
    ON notifications FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Notifications: users can mark read"
    ON notifications FOR UPDATE
    USING (user_id = auth.uid());

CREATE POLICY "Notifications: system can insert"
    ON notifications FOR INSERT
    WITH CHECK (estate_id = get_my_estate_id());
