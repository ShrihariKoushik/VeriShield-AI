
import React from 'react';
import { Shield, Lock, FileCheck, BarChart3, Settings, Zap, History, LayoutDashboard, HelpCircle } from 'lucide-react';
import { SecurityPolicy, PolicyAction } from './types';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'gateway', label: 'AI Gateway', icon: <Zap size={20} /> },
  { id: 'policies', label: 'Policy Engine', icon: <Lock size={20} /> },
  { id: 'audit', label: 'Compliance Audit', icon: <History size={20} /> },
  { id: 'guide', label: 'How it Works', icon: <HelpCircle size={20} /> },
  { id: 'settings', label: 'System Settings', icon: <Settings size={20} /> },
];

export const INITIAL_POLICIES: SecurityPolicy[] = [
  {
    id: 'p1',
    name: 'Block Financial Identifiers',
    description: 'Intercept and block any PAN, Aadhaar, or Credit Card details from leaving the network.',
    dataType: 'Financial PII',
    action: PolicyAction.BLOCK,
    enabled: true,
    priority: 1,
  },
  {
    id: 'p2',
    name: 'Redact Personal Info',
    description: 'Automatically redact names, emails, and phone numbers in prompts.',
    dataType: 'General PII',
    action: PolicyAction.REDACT,
    enabled: true,
    priority: 2,
  },
  {
    id: 'p3',
    name: 'Source Code Leak Prevention',
    description: 'Monitor for proprietary code snippets and credentials.',
    dataType: 'Confidential Code',
    action: PolicyAction.BLOCK,
    enabled: true,
    priority: 3,
  },
  {
    id: 'p4',
    name: 'EU AI Act Compliance',
    description: 'Ensure data from EU subjects stays within approved localized models.',
    dataType: 'EU Citizen Data',
    action: PolicyAction.REDACT,
    enabled: false,
    priority: 4,
  }
];
