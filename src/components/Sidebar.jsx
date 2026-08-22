import React, { useState, useCallback } from 'react';
import { Home, FileText, MessageSquare, Pill, MapPin, PlusCircle, Activity, ClipboardList, LayoutDashboard, Users, ShoppingBag, Bell, Settings, ChevronLeft, ChevronRight, Menu, X, Package, AlertTriangle, BarChart2, Stethoscope, UserPlus, FlaskConical, Thermometer, MessageCircle, Hospital, User, TrendingUp, Inbox, PenTool } from 'lucide-react';
const navConfig = {
  patient: [{
    id: 'dashboard',
    label: 'Home',
    icon: Home,
    emoji: <Home size={20} className="inline-icon" />
  }, {
    id: 'report-symptoms',
    label: 'Report Symptoms',
    icon: FileText,
    emoji: <Thermometer size={20} className="inline-icon" />
  }, {
    id: 'consultations',
    label: 'My Consultations',
    icon: MessageSquare,
    emoji: <MessageCircle size={20} className="inline-icon" />
  }, {
    id: 'prescriptions',
    label: 'Prescriptions',
    icon: Pill,
    emoji: <Pill size={20} className="inline-icon" />
  }, {
    id: 'nearby-pharmacy',
    label: 'Nearby Pharmacy',
    icon: MapPin,
    emoji: <Hospital size={20} className="inline-icon" />
  }],
  healthworker: [{
    id: 'hw-dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    emoji: <BarChart2 size={20} className="inline-icon" />
  }, {
    id: 'register-patient',
    label: 'Register Patient',
    icon: UserPlus,
    emoji: <User size={20} className="inline-icon" />
  }, {
    id: 'record-vitals',
    label: 'Record Vitals',
    icon: Activity,
    emoji: <TrendingUp size={20} className="inline-icon" />
  }, {
    id: 'consultation-requests',
    label: 'Consultation Requests',
    icon: ClipboardList,
    emoji: <ClipboardList size={20} className="inline-icon" />
  }],
  doctor: [{
    id: 'doctor-dashboard',
    label: 'Dashboard',
    icon: Stethoscope,
    emoji: <Stethoscope size={20} className="inline-icon" />
  }, {
    id: 'incoming-consultations',
    label: 'Incoming Cases',
    icon: MessageSquare,
    emoji: <Inbox size={20} className="inline-icon" />
  }, {
    id: 'diagnosis-form',
    label: 'Write Diagnosis',
    icon: FileText,
    emoji: <PenTool size={20} className="inline-icon" />
  }],
  pharmacy: [{
    id: 'pharmacy-dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    emoji: <BarChart2 size={20} className="inline-icon" />
  }, {
    id: 'medicine-inventory',
    label: 'Medicine Inventory',
    icon: Package,
    emoji: <Package size={20} className="inline-icon" />
  }, {
    id: 'prescription-requests',
    label: 'Prescription Requests',
    icon: ClipboardList,
    emoji: <ClipboardList size={20} className="inline-icon" />
  }],
  admin: [{
    id: 'admin-dashboard',
    label: 'Analytics',
    icon: BarChart2,
    emoji: <BarChart2 size={20} className="inline-icon" />
  }, {
    id: 'disease-trends',
    label: 'Disease Trends',
    icon: FlaskConical,
    emoji: <FlaskConical size={20} className="inline-icon" />
  }, {
    id: 'outbreak-alerts',
    label: 'Outbreak Alerts',
    icon: AlertTriangle,
    emoji: <AlertTriangle size={20} className="inline-icon" />
  }]
};
const roleLabels = {
  patient: {
    label: 'Patient',
    sub: 'Ramesh Kumar',
    emoji: <User size={20} className="inline-icon" />
  },
  healthworker: {
    label: 'Health Worker',
    sub: 'Kavita ASW',
    emoji: <Activity size={20} className="inline-icon" />
  },
  doctor: {
    label: 'Doctor',
    sub: 'Dr. Priya Sharma',
    emoji: <Stethoscope size={20} className="inline-icon" />
  },
  pharmacy: {
    label: 'Pharmacy',
    sub: 'Jan Aushadhi Kendra',
    emoji: <Hospital size={20} className="inline-icon" />
  },
  admin: {
    label: 'Admin',
    sub: 'System Admin',
    emoji: <Settings size={20} className="inline-icon" />
  }
};
export default function Sidebar({
  role,
  activePage,
  onNavigate,
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose
}) {
  const nav = navConfig[role] || [];
  const roleInfo = roleLabels[role] || roleLabels.patient;
  return <>
      <div className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`} onClick={onMobileClose} />
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Stethoscope size={20} className="inline-icon" /></div>
          {!collapsed && <div className="sidebar-logo-text">
              <div className="sidebar-logo-title">SwasthyaSetu</div>
              <div className="sidebar-logo-sub">Rural Healthcare</div>
            </div>}
        </div>

        <nav className="sidebar-nav">
          {!collapsed && <div className="sidebar-section-label">{roleInfo.emoji} {roleInfo.label}</div>}
          {nav.map(item => <button key={item.id} className={`sidebar-item ${activePage === item.id ? 'active' : ''}`} onClick={() => {
          onNavigate(item.id);
          onMobileClose?.();
        }} title={collapsed ? item.label : undefined}>
              <item.icon className="sidebar-item-icon" size={18} />
              {!collapsed && <span className="sidebar-item-text">{item.label}</span>}
            </button>)}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-toggle" onClick={onToggle}>
            {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
          </button>
        </div>
      </aside>
    </>;
}