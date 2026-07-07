# OmniHotel PMS Dashboard - Project Documentation

## Overview
A property management system (PMS) dashboard for hotel operations, built with React + Vite + TypeScript + Tailwind CSS.

## Live URL
https://omnihotel-pms-dashboard.vercel.app

## GitHub Repository
https://github.com/anomalyco/omnihotel-pms-dashboard

## Current Features

### Dashboard (Portfolio View)
- Overall occupancy rate
- Total daily revenue
- Pending arrivals (currently static 0 for demo)
- Maintenance rooms count
- Quick property cards with status indicators

### Properties Management
- Property listing with search/filter
- Property detail view with room grid
- Room status management (Clean, Dirty, In-Progress, Inspected, Maintenance)
- Guest information per room

### Housekeeping
- Room cleaning status board
- Room assignment and tracking
- Quick status update actions

### Guests
- Guest registry across all properties
- Guest details with reservation info
- Check-in/Check-out actions

### Mobile Features
- Responsive bottom navigation
- Tab click scrolls to top when re-clicking active tab

## Pending Integrations & Future Features

### 1. Pending Arrivals Calculation
**Description:** Calculate pending arrivals based on guest reservations
**Logic:** Count of rooms that have a guest reservation for today but are not yet occupied
**Formula:** 
```tsx
properties.reduce((acc, p) => 
  acc + p.rooms.filter(r => r.guest?.checkIn === today && !r.occupied).length, 0)
```
**Status:** Not implemented - awaiting client approval
**Priority:** Medium

### 2. Real-time Data Integration
- Connect to actual PMS backend API
- Real-time occupancy updates
- Live revenue tracking

### 3. Channel Manager Integration
- Sync with Booking.com, Expedia, Airbnb, Google Hotels
- Real-time availability updates
- Rate management

### 4. Guest Messaging
- Pre-arrival notifications
- In-stay messaging
- Post-stay feedback collection

### 5. Revenue Management
- Dynamic pricing suggestions
- Occupancy forecasting
- Revenue analytics dashboard

### 6. Staff Management
- Housekeeping assignment automation
- Staff scheduling
- Performance tracking

### 7. Maintenance Scheduling
- Preventive maintenance scheduling
- Work order management
- Vendor coordination

## Technical Notes

### State Management
- React useState/useMemo for local state
- Context API for global theme/settings

### Data
- Mock data generated in `src/mockData.ts`
- Properties, rooms, guests generated with seeded randomness

### Build & Deploy
- Vite for bundling
- Vercel for deployment
- GitHub for version control

## Tech Stack
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
- React Router DOM

## Last Updated
July 7, 2026