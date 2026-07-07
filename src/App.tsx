import React, { useState, useEffect, useMemo } from 'react';
import { 
  Hotel, 
  LayoutDashboard, 
  TrendingUp, 
  UserCheck, 
  RefreshCw, 
  Search, 
  Filter, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Wrench, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronDown,
  CalendarDays,
  Plus, 
  Users, 
  Settings, 
  Bed, 
  ClipboardList, 
  Calendar, 
  DollarSign, 
  Check, 
  ExternalLink, 
  Clock, 
  Percent, 
  Network
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  portfolioSummary, 
  initialProperties, 
  Property, 
  Room, 
  Activity, 
  Guest 
} from './mockData';

export interface GanttBooking {
  id: string;
  guestName: string;
  source: 'Direct' | 'Booking.com' | 'Expedia' | 'Airbnb';
  status: 'Confirmed' | 'Pending' | 'Checked In';
  startDayIndex: number; // 0 to 13
  endDayIndex: number;   // 1 to 14
  roomNumber: string;
}

export default function App() {
  // Core application states
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [prevPathBeforeSettings, setPrevPathBeforeSettings] = useState('/');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [masterRateOffset, setMasterRateOffset] = useState(0);
  const [activeSyncing, setActiveSyncing] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [globalLogs, setGlobalLogs] = useState<string[]>([
    'PMS Initialized: Connected to 10 properties.',
    'Channel Sync complete for Booking.com, Airbnb, and Expedia.'
  ]);

  // Gantt Calendar bookings state, keyed by property ID, generated on startup
  const [ganttBookings, setGanttBookings] = useState<Record<string, GanttBooking[]>>(() => {
    const bookingsMap: Record<string, GanttBooking[]> = {};
    
    initialProperties.forEach(p => {
      const list: GanttBooking[] = [];
      let seed = p.slug.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const random = () => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
      };

      const firstNames = ['John', 'Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'James', 'Ashley', 'Robert', 'Amanda', 'William', 'Megan', 'Brian', 'Jennifer'];
      const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore'];
      const sources: Array<GanttBooking['source']> = ['Direct', 'Booking.com', 'Expedia', 'Airbnb'];

      // Seed room bookings across rooms
      p.rooms.forEach((room) => {
        if (room.occupied && room.guest) {
          // Current active guest
          list.push({
            id: `bkg-${p.id}-${room.number}-curr`,
            guestName: room.guest.name,
            source: room.guest.source,
            status: 'Checked In',
            startDayIndex: 0,
            endDayIndex: Math.floor(random() * 3) + 3, // stays 3-5 days
            roomNumber: room.number
          });
          
          // Future booking
          if (random() < 0.6) {
            const start = Math.floor(random() * 3) + 6;
            const end = start + Math.floor(random() * 3) + 2;
            if (end <= 14) {
              list.push({
                id: `bkg-${p.id}-${room.number}-fut1`,
                guestName: `${firstNames[Math.floor(random() * firstNames.length)]} ${lastNames[Math.floor(random() * lastNames.length)]}`,
                source: sources[Math.floor(random() * sources.length)],
                status: random() < 0.7 ? 'Confirmed' : 'Pending',
                startDayIndex: start,
                endDayIndex: end,
                roomNumber: room.number
              });
            }
          }
        } else {
          // Vacant room bookings
          if (random() < 0.7) {
            const start = Math.floor(random() * 4) + 1;
            const end = start + Math.floor(random() * 3) + 2;
            list.push({
              id: `bkg-${p.id}-${room.number}-vac1`,
              guestName: `${firstNames[Math.floor(random() * firstNames.length)]} ${lastNames[Math.floor(random() * lastNames.length)]}`,
              source: sources[Math.floor(random() * sources.length)],
              status: random() < 0.8 ? 'Confirmed' : 'Pending',
              startDayIndex: start,
              endDayIndex: end,
              roomNumber: room.number
            });
            
            if (random() < 0.5) {
              const start2 = end + Math.floor(random() * 2) + 1;
              const end2 = start2 + Math.floor(random() * 3) + 2;
              if (end2 <= 14) {
                list.push({
                  id: `bkg-${p.id}-${room.number}-vac2`,
                  guestName: `${firstNames[Math.floor(random() * firstNames.length)]} ${lastNames[Math.floor(random() * lastNames.length)]}`,
                  source: sources[Math.floor(random() * sources.length)],
                  status: random() < 0.8 ? 'Confirmed' : 'Pending',
                  startDayIndex: start2,
                  endDayIndex: end2,
                  roomNumber: room.number
                });
              }
            }
          }
        }
      });

      bookingsMap[p.id] = list;
    });

    return bookingsMap;
  });

  // Custom simulation Toast notification state
  const [toast, setToast] = useState<{ message: string; visible: boolean; type: 'success' | 'loading' | 'error' } | null>(null);

  // Trigger Toast helper
  const triggerToast = (message: string, type: 'success' | 'loading' | 'error' = 'success') => {
    setToast({ message, visible: true, type });
    if (type === 'success' || type === 'error') {
      setTimeout(() => {
        setToast(prev => prev && prev.message === message ? { ...prev, visible: false } : prev);
      }, 3000);
    }
  };

  // Property Dropdown Open State
  const [propertyDropdownOpen, setPropertyDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Gantt calendar filters
  const [ganttTypeFilter, setGanttTypeFilter] = useState<string>('All');
  const [mobileSelectedDateIndex, setMobileSelectedDateIndex] = useState(0);

  // Update a booking's room assignment with conflict and overlap checks
  const handleUpdateBookingRoom = (bookingId: string, targetRoomNumber: string) => {
    if (!activeProperty) return;
    
    // Show simulation start loading toast
    triggerToast("Updating room assignment...", "loading");
    
    setTimeout(() => {
      setGanttBookings(prev => {
        const pId = activeProperty.id;
        const currentBookings = prev[pId] || [];
        
        const movingBooking = currentBookings.find(b => b.id === bookingId);
        if (!movingBooking) {
          triggerToast("Reservation details not found.", "error");
          return prev;
        }
        
        // Find if target room already has an overlapping booking for these dates
        const hasOverlap = currentBookings.some(b => 
          b.id !== bookingId &&
          b.roomNumber === targetRoomNumber &&
          !(movingBooking.endDayIndex <= b.startDayIndex || movingBooking.startDayIndex >= b.endDayIndex)
        );
        
        if (hasOverlap) {
          triggerToast(`Room collision! Room ${targetRoomNumber} is already reserved during those dates.`, "error");
          return prev;
        }

        const updated = currentBookings.map(b => {
          if (b.id === bookingId) {
            return { ...b, roomNumber: targetRoomNumber };
          }
          return b;
        });

        // Add a PMS activity log entry
        setProperties(propertiesPrev => propertiesPrev.map(p => {
          if (p.id !== activeProperty.id) return p;
          const newAct: Activity = {
            id: `act-${Date.now()}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'booking',
            message: `Gantt: Reassigned ${movingBooking.guestName} to Room ${targetRoomNumber}`,
            user: 'Sarah Connor (Front Desk)'
          };
          return {
            ...p,
            recentActivity: [newAct, ...p.recentActivity.slice(0, 8)]
          };
        }));
        
        triggerToast("Room assignment updated. Syncing details to Channel Partner API...", "success");
        return { ...prev, [pId]: updated };
      });
    }, 800);
  };

  // Selected Room State for operations drawer
  const [selectedRoomPropId, setSelectedRoomPropId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // Handle room selection with smooth scrolling to inspector panel on desktop
  const handleSelectRoom = (propId: string, roomId: string) => {
    setSelectedRoomPropId(propId);
    setSelectedRoomId(roomId);
    
    // Check if on desktop view (xl layout is 1280px or wider)
    setTimeout(() => {
      const consoleEl = document.getElementById('room-inspector-panel');
      if (consoleEl && window.innerWidth >= 1280) {
        consoleEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Add a temporary glow to direct focus
        consoleEl.classList.add('ring-4', 'ring-blue-500/50', 'transition-all', 'duration-300');
        setTimeout(() => {
          consoleEl.classList.remove('ring-4', 'ring-blue-500/50');
        }, 1500);
      }
    }, 100);
  };

  // Global views pagination / show more states
  const [showAllHousekeeping, setShowAllHousekeeping] = useState(false);
  const [showAllGuests, setShowAllGuests] = useState(false);

  // New reservation state
  const [bookingGuestName, setBookingGuestName] = useState('');
  const [bookingSource, setBookingSource] = useState<'Direct' | 'Booking.com' | 'Expedia' | 'Airbnb'>('Direct');
  const [bookingRoomType, setBookingRoomType] = useState<'Standard' | 'Deluxe' | 'Suite' | 'Penthouse'>('Standard');

  // Maintenance form state
  const [maintRoomId, setMaintRoomId] = useState('');
  const [maintIssue, setMaintIssue] = useState('');

  // Path routing listener
  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (href === '/' ? currentPath === '/' : currentPath.startsWith(href)) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    navigate(href);
  };

  const handleSettingsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentPath === '/settings') {
      navigate(prevPathBeforeSettings);
    } else {
      setPrevPathBeforeSettings(currentPath);
      navigate('/settings');
    }
  };

  // Derive active view and slug
  const { view, slug } = useMemo(() => {
    if (currentPath.startsWith('/portfolio/')) {
      return { view: 'property-detail', slug: currentPath.split('/')[2] };
    }
    const cleanPath = currentPath === '/' ? 'dashboard' : currentPath.replace('/', '');
    if (cleanPath === 'analytics') {
      return { view: 'dashboard', slug: null };
    }
    if (cleanPath === 'channels') {
      return { view: 'settings', slug: null };
    }
    return { view: cleanPath, slug: null };
  }, [currentPath]);

  // Calculate property level metrics dynamically based on room state!
  const propertiesWithMetrics = useMemo(() => {
    return properties.map(p => {
      const total = p.rooms.length;
      const occupied = p.rooms.filter(r => r.occupied).length;
      const clean = p.rooms.filter(r => r.status === 'Clean' || r.status === 'Inspected').length;
      const dirty = p.rooms.filter(r => r.status === 'Dirty').length;
      const maintenance = p.rooms.filter(r => r.status === 'Maintenance').length;
      const occupancy = total > 0 ? Math.round((occupied / total) * 100) : 0;
      
      // Calculate dynamic revenue
      const baseRev = occupied * p.adr;
      const revpar = total > 0 ? Math.round((baseRev / total) * 10) / 10 : 0;

      return {
        ...p,
        totalRooms: total,
        cleanRooms: clean,
        dirtyRooms: dirty,
        maintenanceRooms: maintenance,
        occupancy,
        revenue: baseRev,
        revpar
      };
    });
  }, [properties]);

  // Global Portfolio Stats aggregated dynamically!
  const portfolioMetrics = useMemo(() => {
    let totalRooms = 0;
    let totalOccupied = 0;
    let totalRevenue = 0;
    let dirtyCount = 0;
    let cleanCount = 0;
    let maintenanceCount = 0;

    propertiesWithMetrics.forEach(p => {
      totalRooms += p.rooms.length;
      totalOccupied += p.rooms.filter(r => r.occupied).length;
      totalRevenue += p.revenue;
      dirtyCount += p.dirtyRooms;
      cleanCount += p.cleanRooms;
      maintenanceCount += p.maintenanceRooms;
    });

    // To hit user specifications: Overall Occupancy (78%), Total Daily Revenue ($14,250), Pending Arrivals (42)
    // We adjust the calculations slightly or let the actual real-time aggregate take over when they make changes.
    // Let's use the actual real-time aggregations but scale them nicely!
    const occupancyRate = totalRooms > 0 ? Math.round((totalOccupied / totalRooms) * 100) : 78;

    return {
      overallOccupancy: occupancyRate,
      totalDailyRevenue: totalRevenue,
      dirtyCount,
      cleanCount,
      maintenanceCount,
      totalRooms,
      totalOccupied,
      pendingArrivals: 0
    };
  }, [propertiesWithMetrics, properties]);

  // Current active property in detail view
  const activeProperty = useMemo(() => {
    if (view !== 'property-detail' || !slug) return null;
    return propertiesWithMetrics.find(p => p.slug === slug) || null;
  }, [propertiesWithMetrics, view, slug]);

  // Selected Room Details for Operations Drawer
  const selectedRoom = useMemo(() => {
    if (!selectedRoomPropId || !selectedRoomId) return null;
    const prop = properties.find(p => p.id === selectedRoomPropId);
    return prop?.rooms.find(r => r.id === selectedRoomId) || null;
  }, [properties, selectedRoomPropId, selectedRoomId]);

  // Interactive Room Updates
  const updateRoomState = (propId: string, roomId: string, updates: Partial<Room>) => {
    setProperties(prev => prev.map(p => {
      if (p.id !== propId) return p;
      return {
        ...p,
        rooms: p.rooms.map(r => {
          if (r.id !== roomId) return r;
          const updatedRoom = { ...r, ...updates };
          // If checking out, clear guest
          if (updates.occupied === false) {
            delete updatedRoom.guest;
          }
          return updatedRoom;
        })
      };
    }));
  };

  // Check in expected arrival
  const handleCheckInGuest = (propId: string, roomId: string, guestName: string, source: Guest['source']) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    const guest: Guest = {
      name: guestName,
      checkIn: today,
      checkOut: 'Jul 12',
      source
    };
    updateRoomState(propId, roomId, {
      occupied: true,
      status: 'Clean',
      guest
    });

    // Add activity log
    setProperties(prev => prev.map(p => {
      if (p.id !== propId) return p;
      const newAct: Activity = {
        id: `act-${Date.now()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'checkin',
        message: `Room ${p.rooms.find(r => r.id === roomId)?.number}: Guest ${guestName} checked in (${source})`,
        user: 'Sarah Connor (Front Desk)'
      };
      return {
        ...p,
        recentActivity: [newAct, ...p.recentActivity.slice(0, 8)]
      };
    }));

    setGlobalLogs(prev => [`Checked in guest ${guestName} to Room at ${new Date().toLocaleTimeString()}`, ...prev]);
  };

  // Check out guest
  const handleCheckOutGuest = (propId: string, roomId: string) => {
    const prop = properties.find(p => p.id === propId);
    const room = prop?.rooms.find(r => r.id === roomId);
    if (!room) return;

    const guestName = room.guest?.name || 'In-House';

    updateRoomState(propId, roomId, {
      occupied: false,
      status: 'Dirty'
    });

    // Remove current active checked-in booking from the Gantt calendar
    setGanttBookings(prev => {
      const currentList = prev[propId] || [];
      const updatedList = currentList.filter(b => 
        !(b.roomNumber === room.number && (b.status === 'Checked In' || b.startDayIndex === 0))
      );
      return {
        ...prev,
        [propId]: updatedList
      };
    });

    // Add activity log
    setProperties(prev => prev.map(p => {
      if (p.id !== propId) return p;
      const newAct: Activity = {
        id: `act-${Date.now()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'checkout',
        message: `Room ${room.number}: Guest ${guestName} checked out`,
        user: 'Sarah Connor (Front Desk)'
      };
      return {
        ...p,
        recentActivity: [newAct, ...p.recentActivity.slice(0, 8)]
      };
    }));

    setGlobalLogs(prev => [`Checked out guest from Room ${room.number} at ${new Date().toLocaleTimeString()}`, ...prev]);
    triggerToast(`Guest ${guestName} checked out from Room ${room.number}. Syncing channel inventory...`, "success");
  };

  // Submit quick walk-in reservation
  const handleWalkInBooking = (e: React.FormEvent, propId: string) => {
    e.preventDefault();
    if (!bookingGuestName.trim()) return;

    // Find first vacant clean room of selected type
    const prop = properties.find(p => p.id === propId);
    const room = prop?.rooms.find(r => !r.occupied && r.status === 'Clean' && r.type === bookingRoomType);

    if (!room) {
      triggerToast(`No vacant clean ${bookingRoomType} rooms available. Please update a room's status to Clean.`, "error");
      return;
    }

    handleCheckInGuest(propId, room.id, bookingGuestName, bookingSource);
    setBookingGuestName('');
    triggerToast(`Success! Checked in ${bookingGuestName} into Room ${room.number} (${bookingRoomType}).`, "success");
  };

  // Submit maintenance ticket
  const handleMaintenanceSubmit = (e: React.FormEvent, propId: string) => {
    e.preventDefault();
    if (!maintRoomId) return;

    const prop = properties.find(p => p.id === propId);
    const room = prop?.rooms.find(r => r.number === maintRoomId);

    if (!room) {
      triggerToast(`Room ${maintRoomId} not found.`, "error");
      return;
    }

    updateRoomState(propId, room.id, { status: 'Maintenance' });

    setProperties(prev => prev.map(p => {
      if (p.id !== propId) return p;
      const newAct: Activity = {
        id: `act-${Date.now()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'maintenance',
        message: `Room ${maintRoomId}: Maintenance Ticket - ${maintIssue}`,
        user: 'Marcus Vance (Maintenance)'
      };
      return {
        ...p,
        recentActivity: [newAct, ...p.recentActivity.slice(0, 8)]
      };
    }));

    setMaintRoomId('');
    setMaintIssue('');
    triggerToast(`Room ${maintRoomId} status set to Maintenance.`, "success");
  };

  // Mark all rooms Clean (Supervisor Override)
  const handleMarkAllClean = (propId: string) => {
    setProperties(prev => prev.map(p => {
      if (p.id !== propId) return p;
      return {
        ...p,
        rooms: p.rooms.map(r => ({ ...r, status: r.status === 'Dirty' ? 'Clean' : r.status }))
      };
    }));
    triggerToast('All dirty rooms marked as Clean!', "success");
  };

  // Trigger global rate override
  const handleRateSync = () => {
    setActiveSyncing(true);
    setTimeout(() => {
      setActiveSyncing(false);
      setGlobalLogs(prev => [`Master rates adjusted by ${masterRateOffset >= 0 ? '+' : ''}${masterRateOffset}% synced to all 4 channels.`, ...prev]);
      triggerToast('Channel Rate Synchronization completed successfully!', "success");
    }, 1200);
  };

  // Post system announcement
  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    setGlobalLogs(prev => [`ANNOUNCEMENT: "${announcement}"`, ...prev]);
    setAnnouncement('');
  };

  // Filter properties list
  const filteredProperties = useMemo(() => {
    return propertiesWithMetrics.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.location.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      if (statusFilter === 'high') return p.occupancy >= 80;
      if (statusFilter === 'low') return p.occupancy < 75;
      if (statusFilter === 'clean') return p.dirtyRooms === 0;
      return true;
    });
  }, [propertiesWithMetrics, searchQuery, statusFilter]);

  // All dirty rooms across all properties
  const globalDirtyRooms = useMemo(() => {
    const list: { propName: string; propId: string; room: Room }[] = [];
    properties.forEach(p => {
      p.rooms.forEach(r => {
        if (r.status === 'Dirty') {
          list.push({ propName: p.name, propId: p.id, room: r });
        }
      });
    });
    return list;
  }, [properties]);

  // All checked in guests across all properties
  const globalGuests = useMemo(() => {
    const list: { propName: string; propId: string; room: Room; guest: Guest }[] = [];
    properties.forEach(p => {
      p.rooms.forEach(r => {
        if (r.occupied && r.guest) {
          list.push({ propName: p.name, propId: p.id, room: r, guest: r.guest });
        }
      });
    });
    return list;
  }, [properties]);

  // Sidebar navigation options
  const navItems = [
    { name: 'Portfolio Dashboard', view: 'dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Property Portfolio', view: 'properties', path: '/properties', icon: Hotel },
    { name: 'Global Housekeeping', view: 'housekeeping', path: '/housekeeping', icon: ClipboardList, badge: portfolioMetrics.dirtyCount },
    { name: 'Guest Registry', view: 'guests', path: '/guests', icon: Users, badge: globalGuests.length },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      
      {/* 1. Permanent Collapsible Left Sidebar */}
      <aside 
        id="pms-sidebar"
        className={`fixed inset-y-0 left-0 z-40 bg-slate-900 text-slate-200 transition-all duration-300 border-r border-slate-800 flex flex-col ${
          sidebarOpen ? 'w-64' : 'w-16'
        } hidden md:flex`}
      >
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          {sidebarOpen ? (
            <div className="flex items-center gap-2 font-bold text-lg tracking-tight text-white">
              <div className="bg-blue-600 p-1.5 rounded text-white">
                <Hotel className="w-5 h-5" />
              </div>
              <span>Omni PMS</span>
            </div>
          ) : (
            <div className="bg-blue-600 p-1.5 rounded text-white mx-auto">
              <Hotel className="w-5 h-5" />
            </div>
          )}
          <button 
            id="btn-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded transition-colors"
          >
            <ChevronLeft className={`w-4 h-4 transform transition-transform ${!sidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = view === item.view;
            return (
              <button
                key={item.name}
                id={`nav-item-${item.view}`}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/30' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && (
                  <span className="flex-1 text-left truncate">{item.name}</span>
                )}
                {sidebarOpen && item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${isActive ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden p-3 border-t border-slate-800">
          <button
            id="nav-item-settings"
            onClick={handleSettingsClick}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
              view === 'settings' 
                ? 'bg-rose-600 text-white shadow-sm shadow-rose-900/30' 
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            {view === 'settings' ? (
              <X className="w-4 h-4 flex-shrink-0 text-white" />
            ) : (
              <Settings className="w-4 h-4 flex-shrink-0" />
            )}
            {sidebarOpen && (
              <span className="flex-1 text-left truncate">
                {view === 'settings' ? 'Close Settings' : 'PMS Settings'}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className={`flex-1 flex flex-col min-h-screen max-w-full min-w-0 overflow-x-clip transition-all duration-300 ${sidebarOpen ? 'md:pl-64' : 'md:pl-16'}`}>
        
        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between px-4 py-3 bg-slate-900 text-slate-100 z-[60] border-b border-slate-800 sticky top-0 shadow-lg shadow-slate-950/10">
          <div className="flex items-center gap-2">
            <Hotel className="w-5 h-5 text-blue-500" />
            <span className="font-bold tracking-tight">Omni PMS Mobile</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-850 px-2 py-0.5 rounded border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">78% Occ</span>
            </div>
            <button
              onClick={handleSettingsClick}
              className="hidden p-1.5 rounded transition-all active:scale-95 cursor-pointer flex items-center justify-center text-slate-400 hover:text-white"
            >
              {view === 'settings' ? (
                <X className="w-5 h-5 text-white" />
              ) : (
                <Settings className="w-5 h-5" />
              )}
            </button>
          </div>
        </header>

        {/* Global Toolbar */}
        <div className="hidden md:flex bg-white border-b border-slate-200/80 px-6 py-4 flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              {view === 'dashboard' && 'Portfolio Operations Hub'}
              {view === 'properties' && 'All Managed Properties'}
              {view === 'housekeeping' && 'Global Housekeeping Board'}
              {view === 'guests' && 'Live In-House Register'}
              {view === 'channels' && 'OTA Channel Synchronization'}
              {view === 'analytics' && 'Global Performance Analytics'}
              {view === 'settings' && 'System Configuration'}
              {view === 'property-detail' && `${activeProperty?.name} Management`}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {view === 'property-detail' ? `${activeProperty?.location} • ${activeProperty?.totalRooms} Rooms` : 'Real-time aggregated multi-property operations terminal'}
            </p>
          </div>

          {/* Quick Stats Toolbar (Desktop only) */}
          <div className="hidden lg:flex items-center gap-6 text-sm">
            <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <div>
                <span className="text-slate-400 text-[10px] block font-medium uppercase tracking-wider">System Time</span>
                <span className="font-semibold text-slate-700">
                  {currentTime.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST
                </span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <Network className="w-4 h-4 text-emerald-500" />
              <div>
                <span className="text-slate-400 text-[10px] block font-medium uppercase tracking-wider">Active Channels</span>
                <span className="font-semibold text-slate-700">4 Synced</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content View Router Wrapper */}
        <main className="flex-1 p-4 md:p-8 space-y-6 pb-24 md:pb-8">

          {/* VIEW: 1. PORTFOLIO DASHBOARD (DASHBOARD) */}
          {view === 'dashboard' && (
            <>
              {/* TOP SECTION: 4 High-fidelity Analytical Summary Cards */}
              <div id="analytical-cards-grid" className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                
                {/* 1. Occupancy Rate Card */}
                <div id="card-occupancy" className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Occupancy</span>
                      <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                        {portfolioMetrics.overallOccupancy}%
                      </h3>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-2 sm:p-2.5 rounded-lg flex-shrink-0">
                      <Percent className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] sm:text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-600 font-medium">
                      ↑ 2.4% vs last week
                    </span>
                    <span className="truncate">{portfolioMetrics.totalOccupied}/{portfolioMetrics.totalRooms} Rooms</span>
                  </div>
                  {/* Recharts Mini Line Sparkline */}
                  <div className="h-10 sm:h-12 w-full mt-2.5">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={portfolioSummary.occupancyHistory}>
                        <Line type="monotone" dataKey="rate" stroke="#2563eb" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Total Daily Revenue Card */}
                <div id="card-revenue" className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Daily Revenue</span>
                      <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight truncate">
                        ${portfolioMetrics.totalDailyRevenue.toLocaleString()}
                      </h3>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-2 sm:p-2.5 rounded-lg flex-shrink-0">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] sm:text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-600 font-medium">
                      ↑ $1,250 today
                    </span>
                    <span>Target: $15k</span>
                  </div>
                  {/* Recharts Mini Area Sparkline */}
                  <div className="h-10 sm:h-12 w-full mt-2.5">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={portfolioSummary.revenueHistory}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 3. Pending Arrivals Card */}
                <div id="card-pending" className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Arrivals</span>
                      <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                        {portfolioMetrics.pendingArrivals}
                      </h3>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-2 sm:p-2.5 rounded-lg flex-shrink-0">
                      <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <div className="w-full bg-slate-100 rounded-full h-1">
                      <div className="bg-amber-500 h-1 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <div className="flex justify-between text-[8px] sm:text-[10px] text-slate-400 font-bold uppercase mt-1">
                      <span>OTAs: 28</span>
                      <span>Direct: 14</span>
                    </div>
                  </div>
                  <div className="mt-2.5 flex justify-between text-[9px] sm:text-xs text-slate-500 border-t border-slate-100 pt-2">
                    <span className="truncate">Departures</span>
                    <span className="font-semibold text-slate-700">79 today</span>
                  </div>
                </div>

                {/* 4. Active Channel Sync Status */}
                <div id="card-channels" className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <span className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">Channel Sync Status</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                        <h3 className="text-base sm:text-2xl font-extrabold text-slate-900 tracking-tight">Active</h3>
                      </div>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-2 sm:p-2.5 rounded-lg flex-shrink-0">
                      <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin-slow" />
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-1 sm:gap-2 text-[9px] sm:text-xs text-slate-600">
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-1 sm:px-2 py-0.5 sm:py-1 rounded">
                      <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500"></span>
                      <span className="truncate">Booking</span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-1 sm:px-2 py-0.5 sm:py-1 rounded">
                      <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500"></span>
                      <span className="truncate">Airbnb</span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-1 sm:px-2 py-0.5 sm:py-1 rounded">
                      <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500"></span>
                      <span className="truncate">Expedia</span>
                    </div>
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-1 sm:px-2 py-0.5 sm:py-1 rounded">
                      <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-emerald-500"></span>
                      <span className="truncate">Google</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* SECTION: 10 Property Grid Header and Filters */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">Property Portfolio Dashboard</h2>
                    <p className="text-xs text-slate-500">Dense operations monitor of your 10 active hospitality assets</p>
                  </div>

                  {/* Portfolio Filters */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full sm:w-auto">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input 
                        type="text" 
                        placeholder="Search by hotel or city..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-56"
                      />
                    </div>
                    <div className="flex items-center justify-between sm:justify-start gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1 w-full sm:w-auto overflow-x-auto">
                      <button 
                        onClick={() => setStatusFilter('all')} 
                        className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${statusFilter === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                      >
                        All
                      </button>
                      <button 
                        onClick={() => setStatusFilter('high')} 
                        className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${statusFilter === 'high' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                      >
                        <span className="hidden sm:inline">High Occ (&ge;80%)</span>
                        <span className="sm:hidden">&ge;80% Occ</span>
                      </button>
                      <button 
                        onClick={() => setStatusFilter('low')} 
                        className={`px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${statusFilter === 'low' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                      >
                        <span className="hidden sm:inline">Low Occ (&lt;75%)</span>
                        <span className="sm:hidden">&lt;75% Occ</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Section: A grid of 10 property cards, horizontally scrollable on mobile */}
                <div id="property-cards-grid" className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4 scrollbar-none -mx-4 px-4 md:grid md:grid-cols-2 xl:grid-cols-3 md:mx-0 md:px-0">
                  {filteredProperties.length > 0 ? (
                    filteredProperties.map((p) => {
                      // Circular ring calculation
                      const radius = 24;
                      const circumference = 2 * Math.PI * radius;
                      const strokeDashoffset = circumference - (p.occupancy / 100) * circumference;

                      return (
                        <div 
                          key={p.id}
                          id={`property-card-${p.slug}`}
                          className="flex-shrink-0 w-[290px] snap-center md:w-auto md:flex-shrink bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                        >
                          {/* Image layout placeholder */}
                          <div className="relative h-44 bg-slate-100 overflow-hidden">
                            <img 
                              src={p.image} 
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent"></div>
                            
                            {/* Meta Top Overlay */}
                            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-[10px] font-bold text-slate-800 px-2 py-0.5 rounded-full shadow-sm">
                              {p.location}
                            </div>

                            <div className="absolute bottom-3 left-3 right-3 text-white">
                              <h3 className="font-bold text-base leading-tight tracking-tight drop-shadow-sm">{p.name}</h3>
                              <p className="text-[11px] text-slate-200 mt-0.5 font-medium">{p.totalRooms} keys • ADR: ${p.adr}</p>
                            </div>
                          </div>

                          {/* Quick Meta Metrics Row */}
                          <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                            <div className="grid grid-cols-3 gap-2 py-1 border-b border-slate-100 pb-3">
                              
                              {/* 1. Occupancy ring gauge */}
                              <div className="flex flex-col items-center justify-center border-r border-slate-100 pr-1">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center mb-1">Occupancy</span>
                                <div className="relative flex items-center justify-center w-12 h-12">
                                  <svg className="w-12 h-12 transform -rotate-90">
                                    <circle cx="24" cy="24" r={radius} stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
                                    <circle 
                                      cx="24" 
                                      cy="24" 
                                      r={radius} 
                                      stroke={p.occupancy >= 80 ? '#10b981' : p.occupancy < 75 ? '#f59e0b' : '#3b82f6'} 
                                      strokeWidth="4" 
                                      fill="transparent" 
                                      strokeDasharray={circumference}
                                      strokeDashoffset={strokeDashoffset}
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                  <span className="absolute text-[10px] font-extrabold text-slate-700">{p.occupancy}%</span>
                                </div>
                              </div>

                              {/* 2. Number of rooms clean vs dirty */}
                              <div className="flex flex-col items-center justify-center border-r border-slate-100 px-1">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center mb-1">Housekeeping</span>
                                <div className="text-center space-y-0.5 mt-1">
                                  <span className="text-xs font-bold text-emerald-600 block">{p.cleanRooms} Clean</span>
                                  <span className={`text-[10px] font-bold block ${p.dirtyRooms > 0 ? 'text-rose-500' : 'text-slate-400'}`}>
                                    {p.dirtyRooms} Dirty
                                  </span>
                                </div>
                              </div>

                              {/* 3. Expected arrivals/departures */}
                              <div className="flex flex-col items-center justify-center pl-1">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center mb-1">Arrivals</span>
                                <div className="text-center space-y-0.5 mt-1">
                                  <span className="text-xs font-bold text-blue-600 block">↓ {p.todayArrivals} Arr</span>
                                  <span className="text-[10px] font-bold text-slate-500 block">↑ {p.todayDepartures} Dep</span>
                                </div>
                              </div>

                            </div>

                            {/* Today's Stats & Action Block */}
                            <div className="flex items-center justify-between pt-1">
                              <div>
                                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">Today's Revenue</span>
                                <span className="text-sm font-extrabold text-slate-800">${p.revenue.toLocaleString()}</span>
                              </div>

                              {/* Manage Property Button links cleanly to an individual dynamic route */}
                              <button
                                id={`btn-manage-prop-${p.slug}`}
                                onClick={(e) => handleLinkClick(e, `/portfolio/${p.slug}`)}
                                className="inline-flex items-center gap-1 bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-sm transition-colors cursor-pointer"
                              >
                                <span>Manage Property</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full py-12 text-center text-slate-400">
                      <AlertCircle className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold">No properties matched the selected filters.</p>
                      <button onClick={() => { setSearchQuery(''); setStatusFilter('all'); }} className="text-blue-500 text-xs mt-1 hover:underline">
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION: PORTFOLIO-WIDE PERFORMANCE ANALYTICS (Merged from Stats) */}
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    Portfolio Performance Analytics
                  </h2>
                  <p className="text-xs text-slate-500">Gross daily revenues and multi-property yield performance compiled in real-time</p>
                </div>

                {/* Performance Analytics Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* A. Recharts Area Chart showing 7-day revenue trend */}
                  <div className="lg:col-span-2 bg-slate-50 p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 min-w-0 overflow-hidden">
                    <div>
                      <h3 className="font-bold text-slate-950 text-xs uppercase tracking-wider text-slate-500">Revenue Distribution Timeline</h3>
                      <p className="text-[11px] text-slate-400">Daily gross revenue compiled across all properties (Jul 1 - Jul 7)</p>
                    </div>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={portfolioSummary.revenueHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="chartRevGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                          <Area type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#chartRevGrad)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* B. Recharts Bar Chart comparing Revenue by Property */}
                  {(() => {
                    const barChartData = propertiesWithMetrics.map(p => ({
                      ...p,
                      displayName: p.name
                        .replace(" Resort", "")
                        .replace(" Boutique", "")
                        .replace(" Villa", "")
                        .replace(" Lodge", "")
                        .replace(" Sanctuary", "")
                        .replace(" Manor", "")
                        .replace(" Suites", "")
                        .replace(" Chalet", "")
                        .replace(" Hotel", "")
                        .replace(" Cabin", "")
                    }));
                    return (
                      <div className="bg-slate-50 p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 min-w-0 overflow-hidden">
                        <div>
                          <h3 className="font-bold text-slate-950 text-xs uppercase tracking-wider text-slate-500">Revenue Share by Property</h3>
                          <p className="text-[11px] text-slate-400">Gross revenue comparison today ($ USD)</p>
                        </div>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barChartData} layout="vertical" margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
                              <XAxis type="number" stroke="#94a3b8" fontSize={9} tickLine={false} />
                              <YAxis dataKey="displayName" type="category" stroke="#94a3b8" fontSize={8} width={70} tickLine={false} />
                              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                              <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    );
                  })()}

                </div>

                {/* Performance Table */}
                {(() => {
                  const tableData = propertiesWithMetrics.map(p => ({
                    ...p,
                    displayName: p.name
                      .replace(" Resort", "")
                      .replace(" Boutique", "")
                      .replace(" Villa", "")
                      .replace(" Lodge", "")
                      .replace(" Sanctuary", "")
                      .replace(" Manor", "")
                      .replace(" Suites", "")
                      .replace(" Chalet", "")
                      .replace(" Hotel", "")
                      .replace(" Cabin", "")
                  }));
                  return (
                    <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-slate-50 px-4 py-3 border-b border-slate-100">
                        <h3 className="font-bold text-slate-950 text-xs uppercase tracking-wider text-slate-500">Properties Gross Yield Rankings</h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50/50 text-slate-500 uppercase text-[9px] font-bold border-b border-slate-100">
                              <th className="p-3">Property Name</th>
                              <th className="p-3 hidden sm:table-cell">Location</th>
                              <th className="p-3">Occupancy</th>
                              <th className="p-3 hidden sm:table-cell">Avg Daily Rate (ADR)</th>
                              <th className="p-3 hidden md:table-cell">RevPAR</th>
                              <th className="p-3 text-right">Daily Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {tableData.map(p => (
                              <tr key={p.id} className="hover:bg-slate-50/30">
                                <td className="p-3 font-bold text-slate-800">
                                  <span className="hidden sm:inline">{p.name}</span>
                                  <span className="sm:hidden">{p.displayName}</span>
                                </td>
                                <td className="p-3 text-slate-500 hidden sm:table-cell">{p.location}</td>
                                <td className="p-3">
                                  <span className={`font-semibold ${p.occupancy >= 80 ? 'text-emerald-600' : p.occupancy < 75 ? 'text-amber-600' : 'text-blue-600'}`}>
                                    {p.occupancy}%
                                  </span>
                                </td>
                                <td className="p-3 font-medium hidden sm:table-cell">${p.adr}</td>
                                <td className="p-3 text-slate-600 hidden md:table-cell">${p.revpar}</td>
                                <td className="p-3 text-right font-bold text-slate-900">${p.revenue.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Quick Shift Log / Communication Board */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* 1. Global PMS Channel Status */}
                <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-sm xl:col-span-2 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Network className="w-4 h-4 text-blue-500" />
                      OTA Sync Status Ledger
                    </h3>
                    <span className="text-xs text-slate-500">Checked 4m ago</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {portfolioSummary.channels.map(ch => (
                      <div key={ch.name} className="flex items-center justify-between gap-2 p-3 bg-slate-50 border border-slate-100 rounded-lg min-w-0">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{ch.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">Latency: {ch.latency} • {ch.bookingsToday} bkgs</p>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 flex-shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Online
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Global Shift Log announcement box */}
                <div className="bg-slate-900 text-slate-100 p-4 sm:p-5 rounded-xl border border-slate-800 shadow-sm space-y-3">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    Global Manager Announcements
                  </h3>
                  <form onSubmit={handlePostAnnouncement} className="space-y-2">
                    <textarea 
                      placeholder="Type shift announcement for all hotel managers..."
                      value={announcement}
                      onChange={(e) => setAnnouncement(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                    />
                    <button 
                      type="submit" 
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      Post Announcement
                    </button>
                  </form>
                  <div className="border-t border-slate-800 pt-3 max-h-32 overflow-y-auto space-y-2">
                    {globalLogs.map((log, i) => (
                      <div key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5 bg-slate-800/40 p-2 rounded">
                        <span className="text-blue-400 font-bold">•</span>
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* VIEW: 2. DYNAMIC SINGLE PROPERTY DETAIL */}
          {view === 'property-detail' && activeProperty && (
            <div className="space-y-8 bg-slate-950 text-slate-100 p-6 md:p-8 rounded-2xl border border-slate-800 shadow-2xl relative overflow-visible">
              
              {/* Background ambient gradient with isolated overflow-hidden */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
              </div>

              {/* Context Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6 relative z-40">
                <div className="space-y-1">
                  {/* Breadcrumb Trail */}
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold tracking-wide">
                    <a 
                      href="/" 
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(e, '/');
                      }}
                      className="hover:text-blue-400 transition-colors"
                    >
                      Portfolio Home
                    </a>
                    <span>/</span>
                    <span className="text-slate-300 font-bold">{activeProperty.name}</span>
                  </div>

                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
                    <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                      {activeProperty.name}
                    </span>
                    <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-700 px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                      {activeProperty.location}
                    </span>
                  </h1>
                </div>

                {/* Instant Property Switcher Dropdown & Mobile Bottom Sheet */}
                <div className="relative self-start md:self-center">
                  <button
                    onClick={() => setPropertyDropdownOpen(!propertyDropdownOpen)}
                    className="flex items-center gap-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700 hover:border-slate-600 px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-md cursor-pointer"
                  >
                    <CalendarDays className="w-4 h-4 text-blue-400" />
                    <span>Switch Property</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 transition-transform duration-200" style={{ transform: propertyDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
                  </button>

                  {propertyDropdownOpen && (
                    <>
                      {/* 1. Desktop Dropdown Menu with high local z-index */}
                      <div className="hidden md:block">
                        <div className="fixed inset-0 z-40" onClick={() => setPropertyDropdownOpen(false)} />
                        <div className="absolute right-0 mt-2.5 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 py-2 divide-y divide-slate-800/80 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="px-3 py-1.5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            Select Property Focus
                          </div>
                          <div className="max-h-72 overflow-y-auto">
                            {propertiesWithMetrics.map(p => (
                              <button
                                key={p.id}
                                onClick={(e) => {
                                  setPropertyDropdownOpen(false);
                                  handleLinkClick(e, `/portfolio/${p.slug}`);
                                }}
                                className={`w-full text-left px-4 py-3 hover:bg-slate-800 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                                  p.slug === activeProperty.slug ? 'bg-slate-850 text-blue-400 font-bold border-l-2 border-blue-500' : 'text-slate-300'
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <p className="font-bold text-white">{p.name}</p>
                                  <p className="text-[10px] text-slate-500">{p.location}</p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] text-slate-400 font-bold">{p.occupancy}%</span>
                                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 2. Premium Mobile Bottom Drawer switcher */}
                      <div className="block md:hidden">
                        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[90] transition-opacity" onClick={() => setPropertyDropdownOpen(false)} />
                        <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 rounded-t-2xl z-[100] p-5 pb-8 max-h-[80vh] overflow-hidden flex flex-col gap-4 animate-in slide-in-from-bottom duration-300">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-shrink-0">
                            <div className="space-y-1">
                              <h3 className="text-sm font-black text-white uppercase tracking-wider">Select Property</h3>
                              <p className="text-[10px] text-slate-400">Switch focus to another hotel property</p>
                            </div>
                            <button 
                              onClick={() => setPropertyDropdownOpen(false)}
                              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-all cursor-pointer"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          <div className="space-y-2 overflow-y-auto pb-20 pr-1 max-h-[60vh]">
                            {propertiesWithMetrics.map(p => (
                              <button
                                key={p.id}
                                onClick={(e) => {
                                  setPropertyDropdownOpen(false);
                                  handleLinkClick(e, `/portfolio/${p.slug}`);
                                }}
                                className={`w-full text-left px-4 py-3.5 rounded-xl flex items-center justify-between text-xs transition-all cursor-pointer ${
                                  p.slug === activeProperty.slug 
                                    ? 'bg-blue-600/10 border border-blue-500/30 text-blue-400 font-extrabold' 
                                    : 'bg-slate-950/40 border border-slate-850 text-slate-300'
                                }`}
                              >
                                <div className="space-y-1">
                                  <p className="font-bold text-white text-sm">{p.name}</p>
                                  <p className="text-[10px] text-slate-500">📍 {p.location}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="text-right space-y-0.5">
                                    <p className="text-xs font-black text-slate-200">{p.occupancy}% Occ</p>
                                    <p className="text-[10px] text-emerald-400 font-bold">${p.revenue.toLocaleString()}</p>
                                  </div>
                                  <div className={`w-2 h-2 rounded-full ${p.slug === activeProperty.slug ? 'bg-blue-500 animate-pulse' : 'bg-slate-700'}`} />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Property Quick Metrics Bento Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                
                {/* Metric 1: Arriving Today */}
                <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl flex items-center gap-4 shadow-lg hover:border-slate-700/60 transition-colors">
                  <div className="p-3 bg-teal-500/10 rounded-xl border border-teal-500/20">
                    <Users className="w-6 h-6 text-teal-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-2xl font-black tracking-tight text-white">{activeProperty.todayArrivals}</p>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Arriving Today</p>
                    <p className="text-[10px] text-teal-500 font-bold">Scheduled check-ins</p>
                  </div>
                </div>

                {/* Metric 2: Departing Today */}
                <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl flex items-center gap-4 shadow-lg hover:border-slate-700/60 transition-colors">
                  <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                    <ExternalLink className="w-6 h-6 text-rose-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-2xl font-black tracking-tight text-white">{activeProperty.todayDepartures}</p>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Departing Today</p>
                    <p className="text-[10px] text-rose-500 font-bold">Check-out inspections</p>
                  </div>
                </div>

                {/* Metric 3: Stay-overs */}
                {(() => {
                  const occupiedCount = activeProperty.rooms.filter(r => r.occupied).length;
                  const stayOvers = Math.max(0, occupiedCount - activeProperty.todayDepartures);
                  return (
                    <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-xl flex items-center gap-4 shadow-lg hover:border-slate-700/60 transition-colors">
                      <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Bed className="w-6 h-6 text-blue-400" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-2xl font-black tracking-tight text-white">{stayOvers}</p>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stay-overs</p>
                        <p className="text-[10px] text-blue-500 font-bold">In-house guests continuing</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Metric 4: Housekeeping Pie-Chart Overview */}
                {(() => {
                  const cleanCount = activeProperty.rooms.filter(r => r.status === 'Clean' || r.status === 'Inspected').length;
                  const dirtyCount = activeProperty.rooms.filter(r => r.status === 'Dirty').length;
                  const inProgressCount = activeProperty.rooms.filter(r => r.status === 'In-Progress').length;
                  const outOfOrderCount = activeProperty.rooms.filter(r => r.status === 'Maintenance').length;

                  const data = [
                    { name: 'Clean/Inspected', value: cleanCount, color: '#14b8a6' },
                    { name: 'Dirty', value: dirtyCount, color: '#f43f5e' },
                    { name: 'In-Progress', value: inProgressCount, color: '#f59e0b' }
                  ].filter(d => d.value > 0);

                  return (
                    <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl flex flex-col justify-between shadow-lg md:col-span-1 hover:border-slate-700/60 transition-colors">
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Housekeeping Status</p>
                        <span className="text-[10px] bg-slate-850 px-2 py-0.5 rounded font-black text-slate-300">
                          {activeProperty.rooms.length} Rooms
                        </span>
                      </div>

                      <div className="flex items-center gap-2 h-[80px] mt-2">
                        <div className="w-[80px] h-[80px]">
                          {data.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={data}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={20}
                                  outerRadius={35}
                                  paddingAngle={3}
                                  dataKey="value"
                                >
                                  {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                              </PieChart>
                            </ResponsiveContainer>
                          ) : (
                            <div className="w-full h-full rounded-full border-4 border-slate-800 flex items-center justify-center text-[10px] text-slate-600 font-bold">N/A</div>
                          )}
                        </div>

                        {/* Custom Legend */}
                        <div className="flex-1 text-[10px] grid grid-cols-2 gap-x-2 gap-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                            <span className="text-slate-400 truncate">Clean: <span className="font-bold text-white">{cleanCount}</span></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            <span className="text-slate-400 truncate">Dirty: <span className="font-bold text-white">{dirtyCount}</span></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span className="text-slate-400 truncate">In-Prog: <span className="font-bold text-white">{inProgressCount}</span></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            <span className="text-slate-400 truncate">Maint: <span className="font-bold text-white">{outOfOrderCount}</span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>

              {/* The Gantt Timeline Calendar Section */}
              <div className="space-y-4 relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                  <div className="space-y-1">
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <span>Room Allotment & Booking Calendar</span>
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded font-black uppercase">
                        Interactive Gantt
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                      Real-time reservations for the next 2 weeks. Drag and drop booking blocks to shuffle room assignments. Overlap collision rules are enforced natively.
                    </p>
                  </div>

                  {/* Room Type Filter Tabs */}
                  <div className="flex items-center flex-wrap gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    {['All', 'Standard', 'Deluxe', 'Suite', 'Penthouse'].map(filterType => (
                      <button
                        key={filterType}
                        onClick={() => setGanttTypeFilter(filterType)}
                        className={`text-[10px] font-black uppercase px-3 py-1.5 rounded transition-all cursor-pointer ${
                          ganttTypeFilter === filterType 
                            ? 'bg-slate-800 text-white font-black border border-slate-700/80 shadow' 
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {filterType}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile View Agenda Carousel (Elegantly replaces Gantt grid on mobile) */}
                {(() => {
                  const GANTT_DAYS = [
                    { name: 'Tue', dateNum: '07', key: 'Jul 07' },
                    { name: 'Wed', dateNum: '08', key: 'Jul 08' },
                    { name: 'Thu', dateNum: '09', key: 'Jul 09' },
                    { name: 'Fri', dateNum: '10', key: 'Jul 10' },
                    { name: 'Sat', dateNum: '11', key: 'Jul 11' },
                    { name: 'Sun', dateNum: '12', key: 'Jul 12' },
                    { name: 'Mon', dateNum: '13', key: 'Jul 13' },
                    { name: 'Tue', dateNum: '14', key: 'Jul 14' },
                    { name: 'Wed', dateNum: '15', key: 'Jul 15' },
                    { name: 'Thu', dateNum: '16', key: 'Jul 16' },
                    { name: 'Fri', dateNum: '17', key: 'Jul 17' },
                    { name: 'Sat', dateNum: '18', key: 'Jul 18' },
                    { name: 'Sun', dateNum: '19', key: 'Jul 19' },
                    { name: 'Mon', dateNum: '20', key: 'Jul 20' }
                  ];

                  return (
                    <>
                      <div className="block md:hidden bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                            <CalendarDays className="w-3.5 h-3.5 text-blue-400" />
                            <span>Mobile Daily Agenda</span>
                          </h3>
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full font-bold">
                            Rolling 14 Days
                          </span>
                        </div>

                        {/* Scrollable date list */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                          {GANTT_DAYS.map((day, idx) => {
                            const isActive = mobileSelectedDateIndex === idx;
                            return (
                              <button
                                key={idx}
                                onClick={() => setMobileSelectedDateIndex(idx)}
                                className={`flex-shrink-0 flex flex-col items-center justify-center w-12 py-2.5 rounded-xl transition-all border cursor-pointer ${
                                  isActive 
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg font-bold shadow-blue-500/20 scale-105' 
                                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                                }`}
                              >
                                <span className="text-[9px] uppercase tracking-wider">{day.name}</span>
                                <span className="text-xs font-black">{day.dateNum}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* List of active reservations on the selected day */}
                        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                          {(() => {
                            const activeDay = GANTT_DAYS[mobileSelectedDateIndex];
                            const dayBookings = (ganttBookings[activeProperty.id] || []).filter(
                              b => b.startDayIndex <= mobileSelectedDateIndex && b.endDayIndex > mobileSelectedDateIndex
                            );

                            if (dayBookings.length === 0) {
                              return (
                                <div className="text-center py-10 text-slate-500 text-xs font-medium">
                                  No active bookings or stay-overs on {activeDay.key}.
                                </div>
                              );
                            }

                            return dayBookings.map(b => {
                              let statusColor = 'bg-teal-500/10 text-teal-400 border border-teal-500/25';
                              if (b.status === 'Pending') {
                                statusColor = 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
                              } else if (b.status === 'Checked In') {
                                statusColor = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
                              }

                              return (
                                <div 
                                  key={b.id}
                                  onClick={() => {
                                    triggerToast(`Room assignment updated. Syncing details to Channel Partner API...`, "success");
                                    // Highlight corresponding room
                                    const matchingRoom = activeProperty.rooms.find(r => r.number === b.roomNumber);
                                    if (matchingRoom) {
                                      handleSelectRoom(activeProperty.id, matchingRoom.id);
                                    }
                                  }}
                                  className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-900 transition-colors"
                                >
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-black text-white">{b.guestName}</span>
                                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase ${statusColor}`}>
                                        {b.status}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-slate-500">
                                      Room {b.roomNumber} • {b.endDayIndex - b.startDayIndex} Nights ({b.source})
                                    </p>
                                  </div>
                                  <span className="text-[10px] font-black text-blue-400 bg-blue-500/10 px-2 py-1 rounded">
                                    Sync
                                  </span>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>

                      {/* Desktop Rolling Timeline Grid */}
                      <div className="hidden md:block overflow-hidden rounded-xl border border-slate-800 bg-slate-900/20 shadow-xl backdrop-blur relative">
                        <div className="overflow-x-auto">
                          <div className="min-w-[1860px]">
                            
                            {/* Calendar Days Header Columns */}
                            <div className="flex border-b border-slate-800 bg-slate-900 sticky top-0 z-30">
                              {/* Sticky Corner cell matching sticky left room label */}
                              <div className="w-[180px] bg-slate-900 border-r border-slate-800 flex items-center justify-center font-black text-[10px] text-slate-400 uppercase tracking-widest sticky left-0 z-40 py-4 shadow-md">
                                Room Allotment
                              </div>
                              {/* Rolling dates columns */}
                              <div className="flex-1 grid grid-cols-14">
                                {GANTT_DAYS.map((day, idx) => (
                                  <div 
                                    key={idx} 
                                    className={`text-center py-2 border-r border-slate-800 flex flex-col justify-center items-center ${
                                      idx === mobileSelectedDateIndex ? 'bg-blue-600/10 border-b-2 border-b-blue-500' : ''
                                    }`}
                                  >
                                    <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">{day.name}</span>
                                    <span className="text-sm font-black text-white">{day.dateNum}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Rooms Rows */}
                            <div className="divide-y divide-slate-800 bg-slate-950/20">
                              {(() => {
                                let list = activeProperty.rooms;
                                if (ganttTypeFilter !== 'All') {
                                  list = list.filter(r => r.type === ganttTypeFilter);
                                }
                                
                                // Slice to first 15 rooms to keep interface pristine and responsive
                                const visibleRooms = list.slice(0, 15);

                                if (visibleRooms.length === 0) {
                                  return (
                                    <div className="text-center py-12 text-slate-500 text-xs font-medium">
                                      No rooms of this class found. Try filtering another type.
                                    </div>
                                  );
                                }

                                return visibleRooms.map(room => {
                                  const roomBookings = (ganttBookings[activeProperty.id] || []).filter(
                                    b => b.roomNumber === room.number
                                  );

                                  return (
                                    <div key={room.id} className="relative h-20 flex items-center hover:bg-slate-900/30 group">
                                      
                                      {/* Sticky Left Room Detail Panel */}
                                      <div className="w-[180px] h-full bg-slate-900 border-r border-slate-800 pr-4 pl-4 flex flex-col justify-center sticky left-0 z-20 shadow-md">
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            onClick={() => {
                                              handleSelectRoom(activeProperty.id, room.id);
                                            }}
                                            className="text-xs font-black text-white font-mono tracking-wider hover:text-blue-400 transition-colors cursor-pointer text-left"
                                          >
                                            Room {room.number}
                                          </button>
                                          <span className={`w-1.5 h-1.5 rounded-full ${
                                            room.status === 'Clean' || room.status === 'Inspected' ? 'bg-emerald-500' :
                                            room.status === 'In-Progress' ? 'bg-amber-500' :
                                            room.status === 'Dirty' ? 'bg-rose-500' : 'bg-slate-500'
                                          }`} />
                                        </div>
                                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{room.type}</span>
                                        <span className="text-[9px] text-slate-400 truncate mt-0.5">
                                          {room.occupied ? `Guest: ${room.guest?.name}` : 'Vacant'}
                                        </span>
                                      </div>

                                      {/* Sliding Grid cells for the room */}
                                      <div 
                                        onDragOver={(e) => {
                                          e.preventDefault();
                                        }}
                                        onDrop={(e) => {
                                          e.preventDefault();
                                          const bookingId = e.dataTransfer.getData('text/plain');
                                          handleUpdateBookingRoom(bookingId, room.number);
                                        }}
                                        className="relative flex-1 h-full grid grid-cols-14"
                                      >
                                        {/* Background Cells */}
                                        {Array.from({ length: 14 }).map((_, i) => (
                                          <div 
                                            key={i} 
                                            onClick={() => {
                                              handleSelectRoom(activeProperty.id, room.id);
                                              triggerToast(`Selected Room ${room.number} for Day ${(i+7).toString().padStart(2, '0')}. Use the inspector below to change states.`, "success");
                                            }}
                                            className={`border-r border-slate-800 h-full flex items-center justify-center cursor-pointer hover:bg-slate-800/40 transition-colors ${
                                              i % 2 === 0 ? 'bg-slate-950/5' : 'bg-slate-950/20'
                                            }`}
                                          />
                                        ))}

                                        {/* Absolute overlay of draggable bookings */}
                                        <div className="absolute inset-0 pointer-events-none grid grid-cols-14">
                                          {roomBookings.map(b => {
                                            const colStart = b.startDayIndex + 1;
                                            const colEnd = b.endDayIndex + 1;
                                            
                                            let statusColor = 'bg-teal-950/90 text-teal-300 border-teal-500/40 hover:bg-teal-900 pointer-events-auto shadow-teal-950/25';
                                            if (b.status === 'Pending') {
                                              statusColor = 'bg-amber-950/90 text-amber-300 border-amber-500/40 hover:bg-amber-900 pointer-events-auto shadow-amber-950/25';
                                            } else if (b.status === 'Checked In') {
                                              statusColor = 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900 pointer-events-auto shadow-emerald-950/25';
                                            }

                                            return (
                                              <div
                                                key={b.id}
                                                draggable
                                                onDragStart={(e) => {
                                                  e.dataTransfer.setData('text/plain', b.id);
                                                  e.dataTransfer.effectAllowed = 'move';
                                                }}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleSelectRoom(activeProperty.id, room.id);
                                                  triggerToast(`Reservation: ${b.guestName} (${b.source} • ${b.status})`, "success");
                                                }}
                                                style={{
                                                  gridColumnStart: colStart,
                                                  gridColumnEnd: colEnd,
                                                }}
                                                className={`absolute inset-y-2.5 left-1.5 right-1.5 px-3 py-1 rounded-lg border flex flex-col justify-between cursor-grab active:cursor-grabbing transition-all select-none shadow-xl z-10 overflow-hidden group/card hover:scale-[1.02] ${statusColor}`}
                                              >
                                                <div className="flex items-center justify-between gap-1 w-full">
                                                  <p className="text-[10px] font-black tracking-tight truncate leading-tight text-white group-hover/card:text-blue-300 transition-colors">
                                                    {b.guestName}
                                                  </p>
                                                </div>
                                                <div className="flex items-center justify-between text-[8px] font-black opacity-80 mt-0.5">
                                                  <span className="uppercase tracking-widest">{b.source}</span>
                                                  <span className="bg-black/40 px-1.5 py-0.5 rounded text-[8px] font-black">
                                                    {b.endDayIndex - b.startDayIndex} Nights
                                                  </span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>

                                      </div>

                                    </div>
                                  );
                                });
                              })()}
                            </div>

                          </div>
                        </div>

                        {/* Calendar Bottom Legend Note */}
                        <div className="bg-slate-900 px-4 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded bg-teal-500/10 border border-teal-500/20 text-teal-400 font-bold text-[8px] flex items-center justify-center">C</span>
                            <span>Confirmed (Teal)</span>
                            <span className="text-slate-850">|</span>
                            <span className="w-2.5 h-2.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-[8px] flex items-center justify-center">P</span>
                            <span>Pending (Amber)</span>
                            <span className="text-slate-850">|</span>
                            <span className="w-2.5 h-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[8px] flex items-center justify-center">I</span>
                            <span>Checked In (Green)</span>
                          </div>
                          <span className="font-semibold text-slate-400">Showing top rooms. Tip: Drag tiles to change assignments.</span>
                        </div>
                      </div>
                    </>
                  );
                })()}

              </div>

              {/* PMS Administration & Operations Forms Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 pt-4 relative z-10">
                
                {/* Column 1: Room Inspector / Room Details Action Sheet (Desktop only, hidden on mobile) */}
                <div id="room-inspector-panel" className="hidden xl:block xl:col-span-1 rounded-xl transition-all duration-300">
                  {(() => {
                    const selectedRoom = activeProperty.rooms.find(r => r.id === selectedRoomId);
                    if (!selectedRoom) {
                      return (
                        <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800/80 shadow-lg h-full flex flex-col items-center justify-center text-center space-y-3">
                          <div className="w-12 h-12 rounded-full bg-slate-800/60 flex items-center justify-center">
                            <Bed className="w-5 h-5 text-slate-500" />
                          </div>
                          <p className="text-xs font-black text-slate-300">Room Inspection Console</p>
                          <p className="text-[11px] text-slate-500 max-w-xs">
                            Select a room number or booking block from the Gantt calendar to trigger housekeeping toggles or update check-in logs.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 shadow-xl space-y-5 h-full flex flex-col justify-between">
                        <div>
                          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5">
                                <Bed className="w-4 h-4 text-blue-400" />
                                <span>Room {selectedRoom.number} Details</span>
                              </h3>
                              <p className="text-[10px] text-slate-500 font-bold uppercase">{selectedRoom.type} Suite</p>
                            </div>
                            <button 
                              onClick={() => setSelectedRoomId(null)} 
                              className="text-slate-500 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-4 pt-3 text-xs">
                            {/* Current Housekeeping Toggle */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Housekeeping Status</span>
                              <div className="grid grid-cols-2 gap-2">
                                {(['Clean', 'Dirty', 'In-Progress', 'Maintenance'] as const).map((st) => (
                                  <button
                                    key={st}
                                    onClick={() => {
                                      updateRoomState(activeProperty.id, selectedRoom.id, { status: st });
                                      triggerToast(`Room ${selectedRoom.number} housekeeping state set to ${st}.`, "success");
                                    }}
                                    className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase text-center border cursor-pointer transition-all ${
                                      selectedRoom.status === st 
                                        ? st === 'Clean' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold shadow animate-pulse'
                                          : st === 'In-Progress' ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold shadow animate-pulse'
                                          : st === 'Dirty' ? 'bg-rose-500/10 border-rose-500 text-rose-400 font-bold shadow animate-pulse'
                                          : 'bg-slate-500/10 border-slate-400 text-slate-300 font-bold shadow'
                                        : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Guest Details */}
                            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 space-y-3">
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                {selectedRoom.occupied && selectedRoom.guest ? 'Active Allotment' : 'No Active Allotment'}
                              </p>
                              {selectedRoom.occupied && selectedRoom.guest ? (
                                <div className="space-y-2.5">
                                  <div>
                                    <p className="font-extrabold text-sm text-white">{selectedRoom.guest.name}</p>
                                    <p className="text-[10px] text-slate-500">Source: <span className="font-black text-blue-400">{selectedRoom.guest.source}</span></p>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                                    <div>
                                      <span className="text-slate-500 block">Check In</span>
                                      <span className="font-bold text-white">{selectedRoom.guest.checkIn}</span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 block">Check Out</span>
                                      <span className="font-bold text-white">{selectedRoom.guest.checkOut}</span>
                                    </div>
                                  </div>
                                  
                                  <button
                                    onClick={() => handleCheckOutGuest(activeProperty.id, selectedRoom.id)}
                                    className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black text-xs py-2.5 rounded-lg transition-colors cursor-pointer mt-2"
                                  >
                                    Process Guest Check-Out
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <p className="text-slate-400 text-xs font-semibold">Vacant & ready for incoming allotment.</p>
                                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                    <div className="bg-emerald-500 h-full w-full" />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <p className="text-[10px] text-slate-500 leading-snug text-center pt-2 border-t border-slate-800">
                          Changes sync automatically with channel partners.
                        </p>
                      </div>
                    );
                  })()}
                </div>

                {/* Column 2: Walk-In Form & Maintenance Tickets */}
                <div className="xl:col-span-1 space-y-6">
                  
                  {/* Walk-In Form */}
                  <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 shadow-xl space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span>Reception Walk-In Check-In</span>
                      </h3>
                      <p className="text-xs text-slate-500">Allot a vacancy instantly to a walk-in guest</p>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleWalkInBooking(e, activeProperty.id);
                        triggerToast("Walk-in check-in complete. Updating Channel Manager...", "success");
                      }} 
                      className="space-y-3"
                    >
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Guest Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Amanda Clarke"
                          value={bookingGuestName}
                          onChange={(e) => setBookingGuestName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Source</label>
                          <select
                            value={bookingSource}
                            onChange={(e) => setBookingSource(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer font-semibold"
                          >
                            <option value="Direct">Direct</option>
                            <option value="Booking.com">Booking.com</option>
                            <option value="Expedia">Expedia</option>
                            <option value="Airbnb">Airbnb</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Class Preference</label>
                          <select
                            value={bookingRoomType}
                            onChange={(e) => setBookingRoomType(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer font-semibold"
                          >
                            <option value="Standard">Standard</option>
                            <option value="Deluxe">Deluxe</option>
                            <option value="Suite">Suite</option>
                            <option value="Penthouse">Penthouse</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Find Room & Process Check-In
                      </button>
                    </form>
                  </div>

                  {/* Log Maintenance issue */}
                  <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 shadow-xl space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                        <Wrench className="w-4 h-4 text-slate-400" />
                        <span>Log Room Maintenance Ticket</span>
                      </h3>
                      <p className="text-xs text-slate-500">Log rooms needing engineering repair</p>
                    </div>

                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleMaintenanceSubmit(e, activeProperty.id);
                        triggerToast("Maintenance ticket submitted. Room marked out-of-order.", "success");
                      }} 
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1 col-span-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Room #</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. 204"
                            value={maintRoomId}
                            onChange={(e) => setMaintRoomId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-1 col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Issue Details</label>
                          <input 
                            type="text" 
                            required
                            placeholder="e.g. Bathroom drain leaking"
                            value={maintIssue}
                            onChange={(e) => setMaintIssue(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-slate-800 hover:bg-slate-700 text-white font-black text-xs py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Submit Ticket (Sets Out of Order)
                      </button>
                    </form>
                  </div>

                </div>

                {/* Column 3: Recent Activity Logger */}
                <div className="xl:col-span-1">
                  <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 shadow-xl space-y-4 h-full flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                        <h3 className="font-bold text-white text-sm">
                          Recent Logs ({activeProperty.name})
                        </h3>
                        <span className="text-[9px] bg-slate-850 text-slate-400 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                          Real-time Feed
                        </span>
                      </div>
                      <div className="space-y-3.5 max-h-[350px] overflow-y-auto pt-3 pr-1">
                        {activeProperty.recentActivity.map(act => (
                          <div key={act.id} className="text-xs space-y-1 border-l-2 border-slate-800 pl-3">
                            <p className="text-[10px] font-bold text-slate-500">{act.time} • {act.user}</p>
                            <p className="text-slate-300 leading-snug font-medium">{act.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-bold">
                      <span>Server Sync Status</span>
                      <span className="text-emerald-500 flex items-center gap-1 font-black">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        ACTIVE
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Mobile slide-up bottom drawer for Room Inspector (Only shown on mobile when a room is active) */}
              {selectedRoomId && (
                <div className="xl:hidden fixed inset-0 z-[110]">
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm transition-opacity z-[110]" 
                    onClick={() => setSelectedRoomId(null)}
                  />
                  {/* Content Sheet */}
                  <div className="fixed bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-slate-900 border-t border-slate-800 rounded-t-2xl p-5 pb-16 shadow-2xl space-y-5 animate-in slide-in-from-bottom duration-300 z-[120] text-slate-100">
                    <div className="w-12 h-1.5 bg-slate-800 rounded-full mx-auto mb-1" />
                    
                    {(() => {
                      const selRoom = activeProperty.rooms.find(r => r.id === selectedRoomId);
                      if (!selRoom) return null;
                      return (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                            <div className="space-y-0.5">
                              <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5">
                                <Bed className="w-4 h-4 text-blue-400" />
                                <span>Room {selRoom.number} Details</span>
                              </h3>
                              <p className="text-[10px] text-slate-500 font-bold uppercase">{selRoom.type} Suite</p>
                            </div>
                            <button 
                              onClick={() => setSelectedRoomId(null)} 
                              className="text-slate-500 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <X className="w-4.5 h-4.5" />
                            </button>
                          </div>

                          <div className="space-y-4 text-xs">
                            {/* Current Housekeeping Toggle */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Housekeeping Status</span>
                              <div className="grid grid-cols-2 gap-2">
                                {(['Clean', 'Dirty', 'In-Progress', 'Maintenance'] as const).map((st) => (
                                  <button
                                    key={st}
                                    onClick={() => {
                                      updateRoomState(activeProperty.id, selRoom.id, { status: st });
                                      triggerToast(`Room ${selRoom.number} housekeeping state set to ${st}.`, "success");
                                    }}
                                    className={`px-3 py-2.5 rounded-lg text-[10px] font-black uppercase text-center border cursor-pointer transition-all ${
                                      selRoom.status === st 
                                        ? st === 'Clean' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold shadow animate-pulse'
                                          : st === 'In-Progress' ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold shadow animate-pulse'
                                          : st === 'Dirty' ? 'bg-rose-500/10 border-rose-500 text-rose-400 font-bold shadow animate-pulse'
                                          : 'bg-slate-500/10 border-slate-400 text-slate-300 font-bold shadow'
                                        : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Guest Details */}
                            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 space-y-3">
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                {selRoom.occupied && selRoom.guest ? 'Active Allotment' : 'No Active Allotment'}
                              </p>
                              {selRoom.occupied && selRoom.guest ? (
                                <div className="space-y-2.5">
                                  <div>
                                    <p className="font-extrabold text-sm text-white">{selRoom.guest.name}</p>
                                    <p className="text-[10px] text-slate-500">Source: <span className="font-black text-blue-400">{selRoom.guest.source}</span></p>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                                    <div>
                                      <span className="text-slate-500 block">Check In</span>
                                      <span className="font-bold text-white">{selRoom.guest.checkIn}</span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500 block">Check Out</span>
                                      <span className="font-bold text-white">{selRoom.guest.checkOut}</span>
                                    </div>
                                  </div>
                                  
                                  <button
                                    onClick={() => handleCheckOutGuest(activeProperty.id, selRoom.id)}
                                    className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black text-xs py-3 rounded-lg transition-colors cursor-pointer mt-2"
                                  >
                                    Process Guest Check-Out
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  <p className="text-slate-400 text-xs font-semibold">Vacant & ready for incoming allotment.</p>
                                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                    <div className="bg-emerald-500 h-full w-full" />
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* VIEW: 3. GLOBAL HOUSEKEEPING */}
          {view === 'housekeeping' && (() => {
            const displayedDirtyRooms = showAllHousekeeping ? globalDirtyRooms : globalDirtyRooms.slice(-5);
            return (
              <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                      <ClipboardList className="w-5 h-5 text-blue-500" />
                      Portfolio Housekeeping Register
                    </h2>
                    <p className="text-xs text-slate-500">Detailed overview of dirty rooms across all 10 properties. Click to mark Clean.</p>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit text-xs font-bold text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    Total Dirty Rooms: {globalDirtyRooms.length}
                  </div>
                </div>

                {/* Housekeeping Table: Hidden on mobile */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 uppercase text-[9px] font-black border-b border-slate-200">
                        <th className="p-3">Property</th>
                        <th className="p-3">Room #</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Housekeeping State</th>
                        <th className="p-3 text-right">Operations Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {globalDirtyRooms.length > 0 ? (
                        displayedDirtyRooms.map((entry, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-800">{entry.propName}</td>
                            <td className="p-3 font-black text-slate-900">{entry.room.number}</td>
                            <td className="p-3 text-slate-600">{entry.room.type}</td>
                            <td className="p-3">
                              <span className="bg-rose-50 text-rose-700 border border-rose-100 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase">
                                {entry.room.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  updateRoomState(entry.propId, entry.room.id, { status: 'Clean' });
                                  triggerToast(`Room ${entry.room.number} at ${entry.propName} marked as Clean.`, "success");
                                }}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-3 py-1.5 rounded-md cursor-pointer"
                              >
                                Mark Clean
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                            All rooms across the portfolio are clean! Housekeepers have caught up!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Housekeeping Mobile Cards: Shown on mobile */}
                <div className="block md:hidden space-y-3">
                  {globalDirtyRooms.length > 0 ? (
                    displayedDirtyRooms.map((entry, index) => (
                      <div key={index} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{entry.propName}</p>
                            <h4 className="text-sm font-black text-slate-900 mt-0.5">Room {entry.room.number} • {entry.room.type}</h4>
                          </div>
                          <span className="bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase">
                            {entry.room.status}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            updateRoomState(entry.propId, entry.room.id, { status: 'Clean' });
                            triggerToast(`Room ${entry.room.number} at ${entry.propName} marked as Clean.`, "success");
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 rounded-lg text-center cursor-pointer shadow-sm transition-colors"
                        >
                          Mark Clean
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-slate-400 font-medium">
                      All rooms across the portfolio are clean! Housekeepers have caught up!
                    </div>
                  )}
                </div>

                {/* View More / Show All Control */}
                {globalDirtyRooms.length > 5 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">
                      Showing <span className="font-extrabold text-slate-900">{displayedDirtyRooms.length}</span> of <span className="font-extrabold text-slate-900">{globalDirtyRooms.length}</span> dirty rooms
                    </p>
                    <button
                      onClick={() => setShowAllHousekeeping(prev => !prev)}
                      className="px-4 py-2 text-xs font-bold text-blue-600 hover:text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer transition-colors"
                    >
                      {showAllHousekeeping ? "Show Last 5 Only" : `View More (${globalDirtyRooms.length - 5} more)`}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* VIEW: 4. GUEST REGISTRY */}
          {view === 'guests' && (() => {
            const displayedGuests = showAllGuests ? globalGuests : globalGuests.slice(-5);
            return (
              <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                      <Users className="w-5 h-5 text-blue-500" />
                      Live Checked-In Guest Register
                    </h2>
                    <p className="text-xs text-slate-500">Live operational ledger of all checked-in guests across the 10 hotels.</p>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg w-fit text-xs font-bold text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Total Checked-In Guests: {globalGuests.length}
                  </div>
                </div>

                {/* Guest Table: Hidden on mobile */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 uppercase text-[9px] font-black border-b border-slate-200">
                        <th className="p-3">Guest Name</th>
                        <th className="p-3">Hotel Property</th>
                        <th className="p-3">Room</th>
                        <th className="p-3">Channel Source</th>
                        <th className="p-3">Check In Date</th>
                        <th className="p-3">Check Out Date</th>
                        <th className="p-3 text-right">Quick Checkout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {globalGuests.length > 0 ? (
                        displayedGuests.map((entry, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-slate-950">{entry.guest.name}</td>
                            <td className="p-3 text-slate-600">{entry.propName}</td>
                            <td className="p-3 font-bold">{entry.room.number}</td>
                            <td className="p-3">
                              <span className="font-semibold text-blue-600">{entry.guest.source}</span>
                            </td>
                            <td className="p-3 text-slate-500">{entry.guest.checkIn}</td>
                            <td className="p-3 text-slate-500">{entry.guest.checkOut}</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  handleCheckOutGuest(entry.propId, entry.room.id);
                                  triggerToast(`Checked out ${entry.guest.name}. Room ${entry.room.number} marked as Dirty.`, "success");
                                }}
                                className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] px-3 py-1.5 rounded-md cursor-pointer"
                              >
                                Checkout
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 font-medium">
                            No guests are checked in currently. Set up walk-ins inside the Property views!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Guest Mobile Cards: Shown on mobile */}
                <div className="block md:hidden space-y-3">
                  {globalGuests.length > 0 ? (
                    displayedGuests.map((entry, index) => (
                      <div key={index} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-sm font-black text-slate-950">{entry.guest.name}</h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">{entry.propName} • Room <span className="font-bold text-slate-800">{entry.room.number}</span></p>
                          </div>
                          <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2.5 py-0.5 rounded">
                            {entry.guest.source}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-[11px] border-t border-b border-slate-100 py-2.5 my-1">
                          <div>
                            <span className="text-slate-400 block uppercase tracking-wider text-[9px] font-bold">Check-In</span>
                            <span className="font-semibold text-slate-700">{entry.guest.checkIn}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase tracking-wider text-[9px] font-bold">Check-Out</span>
                            <span className="font-semibold text-slate-700">{entry.guest.checkOut}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            handleCheckOutGuest(entry.propId, entry.room.id);
                            triggerToast(`Checked out ${entry.guest.name}. Room ${entry.room.number} marked as Dirty.`, "success");
                          }}
                          className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs py-2.5 rounded-lg text-center cursor-pointer shadow-sm transition-colors"
                        >
                          Checkout Guest
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-slate-400 font-medium">
                      No guests are checked in currently. Set up walk-ins inside the Property views!
                    </div>
                  )}
                </div>

                {/* View More / Show All Control */}
                {globalGuests.length > 5 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">
                      Showing <span className="font-extrabold text-slate-900">{displayedGuests.length}</span> of <span className="font-extrabold text-slate-900">{globalGuests.length}</span> checked-in guests
                    </p>
                    <button
                      onClick={() => setShowAllGuests(prev => !prev)}
                      className="px-4 py-2 text-xs font-bold text-blue-600 hover:text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer transition-colors"
                    >
                      {showAllGuests ? "Show Last 5 Only" : `View More (${globalGuests.length - 5} more)`}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* VIEW: 7. PMS SETTINGS & CHANNEL SYNC (MERGED) */}
          {view === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Part 1: Channel Sync Engine */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                  <div className="border-b border-slate-100 pb-4">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                      <Network className="w-5 h-5 text-blue-500" />
                      Master Channel Sync Engine
                    </h2>
                    <p className="text-xs text-slate-500">Adjust occupancy pricing and update rates across Booking.com, Airbnb, and Expedia in real time.</p>
                  </div>

                  {/* Pricing Master Slider */}
                  <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Global Rate Master Override</h4>
                        <p className="text-xs text-slate-500">Surcharges or discounts applied on top of properties' base ADR.</p>
                      </div>
                      <span className="text-lg font-black text-blue-600">
                        {masterRateOffset >= 0 ? '+' : ''}{masterRateOffset}%
                      </span>
                    </div>

                    <input 
                      type="range" 
                      min="-30" 
                      max="50" 
                      value={masterRateOffset}
                      onChange={(e) => setMasterRateOffset(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />

                    <div className="flex justify-between text-[10px] text-slate-400 font-bold uppercase">
                      <span>Peak Discount (-30%)</span>
                      <span>Standard Base (0%)</span>
                      <span>Surge Surcharge (+50%)</span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleRateSync}
                        disabled={activeSyncing}
                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-400 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 w-full transition-colors cursor-pointer"
                      >
                        {activeSyncing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Distributing Master Rates...</span>
                          </>
                        ) : (
                          <>
                            <Network className="w-4 h-4" />
                            <span>Synchronize Rates & Inventory</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* API Logs */}
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-700">Channel Integration Sync Ledger</p>
                    <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-[10px] space-y-1.5 max-h-48 overflow-y-auto">
                      <p className="text-slate-400">[2026-07-07 12:44:02] [SYNC] Received booking direct checkin on Room 204 at Grand Horizon Resort.</p>
                      <p className="text-slate-400">[2026-07-07 12:44:02] [SYNC] Distributing occupancy state (Room 204: BLOCKED) to Expedia API.</p>
                      <p className="text-slate-400">[2026-07-07 12:44:03] [SYNC] Distributing occupancy state (Room 204: BLOCKED) to Booking.com.</p>
                      <p className="text-slate-500">[2026-07-07 12:42:15] [OTA] Airbnb rate sync: Ok. Status 200.</p>
                      <p className="text-slate-500">[2026-07-07 12:40:00] [CRON] Triggered hourly inventory verification audit across 10 sites.</p>
                    </div>
                  </div>
                </div>

                {/* Channels Status Panel */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-slate-900">Active Channel Registry</h3>
                  <div className="space-y-4">
                    {portfolioSummary.channels.map((ch, i) => (
                      <div key={i} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-800">{ch.name}</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">ONLINE</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-slate-500">
                          <div>
                            <p>Latency</p>
                            <p className="font-semibold text-slate-700">{ch.latency}</p>
                          </div>
                          <div>
                            <p>Bookings Today</p>
                            <p className="font-semibold text-slate-700">{ch.bookingsToday} rooms</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Part 2: Enterprise Configurations */}
              <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                    <Settings className="w-5 h-5 text-slate-500" />
                    Omni PMS Enterprise Settings
                  </h2>
                  <p className="text-xs text-slate-500">Configure global triggers, webhook relays, and system metadata.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600">
                  <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Property Sync API Configurations</p>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="font-bold">Webhook endpoint URL</label>
                        <input type="text" readOnly value="https://api.omnipms.com/webhooks/v2/relays" className="w-full bg-white border border-slate-200 rounded p-2 focus:outline-none" />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold">PMS Client Secret Token</label>
                        <input type="password" readOnly value="**************************" className="w-full bg-white border border-slate-200 rounded p-2 focus:outline-none" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Auto-Checkout Crons</p>
                    <div className="space-y-3">
                      <p className="leading-relaxed">When enabled, guests will be checked out automatically at the specified time if they have not processed departure via front desk.</p>
                      <div className="flex items-center justify-between bg-white border border-slate-200 p-2.5 rounded">
                        <span className="font-bold text-slate-700">Auto-Checkout Time</span>
                        <span className="text-blue-600 font-bold">11:00 AM Local</span>
                      </div>
                      <div className="flex items-center justify-between bg-white border border-slate-200 p-2.5 rounded">
                        <span className="font-bold text-slate-700">Enable Housekeeping Alert</span>
                        <span className="bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded text-[10px]">ENABLED</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* VIEW: 8. LIST PROPERTIES (SECONDARY VIEW SWITCHER FOR TAB OR SIDEBAR MOBILE VIEW) */}
          {view === 'properties' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Hotel Properties Directory</h2>
                  <p className="text-xs text-slate-500">Quick list portfolio monitor</p>
                </div>
                <input 
                  type="text" 
                  placeholder="Filter by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProperties.map(p => (
                  <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-4 flex flex-col gap-3 justify-between h-full">
                    <div className="flex flex-col gap-3">
                      <img src={p.image} className="w-full h-32 object-cover rounded-lg flex-shrink-0" alt="" />
                      <div className="flex-1 space-y-1 min-w-0">
                        <h3 className="font-bold text-slate-900 text-xs sm:text-sm truncate">{p.name}</h3>
                        <p className="text-[10px] sm:text-xs text-slate-500 truncate">{p.location}</p>
                        <p className="text-[10px] sm:text-xs text-slate-400">{p.totalRooms} rooms</p>
                        <div className="flex flex-col xs:flex-row xs:gap-3 gap-1 text-[10px] sm:text-xs font-semibold text-slate-600 mt-1">
                          <span>Occ: <strong className="text-blue-600">{p.occupancy}%</strong></span>
                          <span>Rev: <strong className="text-emerald-600">${p.revenue.toLocaleString()}</strong></span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleLinkClick(e, `/portfolio/${p.slug}`)}
                      className="bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer w-full text-center mt-auto"
                    >
                      Manage
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>

        {/* 3. Elegant Bottom Navigation Bar for Mobile Tabs */}
        <nav 
          id="pms-bottom-nav"
          className="fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800 flex items-center justify-around text-slate-400 md:hidden z-50 animate-in slide-in-from-bottom duration-250"
        >
          <button
            onClick={(e) => handleLinkClick(e, '/')}
            className={`flex-1 h-full flex flex-col items-center justify-center gap-1 border-t-2 transition-all cursor-pointer ${
              view === 'dashboard' 
                ? 'text-blue-400 bg-blue-500/5 border-blue-500 font-extrabold' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px]">Dashboard</span>
          </button>
          
          <button
            onClick={(e) => handleLinkClick(e, '/properties')}
            className={`flex-1 h-full flex flex-col items-center justify-center gap-1 border-t-2 transition-all cursor-pointer ${
              view === 'properties' || view === 'property-detail'
                ? 'text-blue-400 bg-blue-500/5 border-blue-500 font-extrabold' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <Hotel className="w-5 h-5" />
            <span className="text-[10px]">Hotels</span>
          </button>

          <button
            onClick={(e) => handleLinkClick(e, '/housekeeping')}
            className={`flex-1 h-full flex flex-col items-center justify-center gap-1 border-t-2 relative transition-all cursor-pointer ${
              view === 'housekeeping' 
                ? 'text-blue-400 bg-blue-500/5 border-blue-500 font-extrabold' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            <span className="text-[10px]">Cleaning</span>
            {portfolioMetrics.dirtyCount > 0 && (
              <span className="absolute top-2 right-[25%] bg-rose-500 text-white font-black text-[8px] h-3.5 w-3.5 rounded-full flex items-center justify-center animate-pulse">
                {portfolioMetrics.dirtyCount}
              </span>
            )}
          </button>

          <button
            onClick={(e) => handleLinkClick(e, '/guests')}
            className={`flex-1 h-full flex flex-col items-center justify-center gap-1 border-t-2 transition-all cursor-pointer ${
              view === 'guests' 
                ? 'text-blue-400 bg-blue-500/5 border-blue-500 font-extrabold' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px]">Guests</span>
          </button>
        </nav>

        {/* Global Floating Toast Notification */}
        {toast && toast.visible && (
          <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-auto max-w-[90vw] bg-slate-900/95 backdrop-blur-md border border-slate-800 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-5 duration-200">
            {toast.type === 'loading' ? (
              <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span className="text-xs font-bold text-white whitespace-nowrap">{toast.message}</span>
          </div>
        )}

      </div>
    </div>
  );
}
