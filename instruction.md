# Backend Implementation Instructions

This document outlines the backend functionalities required to support the new Luma-inspired frontend overhaul for Amanchi Events.

## 1. Event Cover Image Management
- **Requirement**: Allow hosts to upload, store, and retrieve cover images for events.
- **API Changes**:
    - `POST /api/events`: Accept a `coverImageUrl` or handle file upload.
    - `GET /api/events`: Include `coverImageUrl` in the event object.
- **Storage**: Integrate with a cloud storage provider (e.g., AWS S3, Cloudinary) or implement local storage logic in the prototype.

## 2. Real-time Event Chat
- **Requirement**: Support a live chat/messaging interface for each event page.
- **Backend Task**:
    - Implement a WebSocket-based service (e.g., using Socket.io) or a polling mechanism to handle real-time message exchange.
    - Create a `messages` collection/table in the database to persist chat history.
    - API endpoints for fetching message history: `GET /api/events/{id}/messages`.

## 3. Guest CRM Advanced Filtering
- **Requirement**: The frontend supports searching and filtering guests, but this should be offloaded to the backend for scalability.
- **API Changes**:
    - `GET /api/guests`: Accept query parameters for `query`, `segment`, `status`, and `event`.
    - Implement server-side filtering logic on the guest database.

## 4. Enhanced Analytics Engine
- **Requirement**: Real-time conversion tracking and source attribution.
- **Backend Task**:
    - Track "Page View", "Start Checkout", and "Checkout Complete" events.
    - Create an aggregation API: `GET /api/analytics/funnel`.
    - Support source tracking via UTM parameters and store them with registrations.

## 5. User Roles & Permissions Expansion
- **Requirement**: Granular control over the new features (e.g., who can moderate chat).
- **Update**: Add permissions like `chat:moderate`, `analytics:export`, and `settings:update` to the role definitions in `lib/auth.js`.

## 6. Email Service Integration
- **Requirement**: Transition the simulated email drafting and sending to a real production service.
- **Backend Task**:
    - Integrate with an ESP (Email Service Provider) such as Resend, SendGrid, or AWS SES.
    - Implement email templates using a framework like React Email.
    - Set up a background job worker (e.g., Inngest, BullMQ) for reliable delivery of bulk event announcements.
    - Track email delivery metrics (opens, clicks, bounces) and sync back to the Guest CRM.
