
export interface WifiCredentials {
  ssid: string;
  password?: string;
  securityType?: 'WPA' | 'WEP' | 'None' | 'Unknown';
  rawText?: string;
}

export interface ScanHistoryItem extends WifiCredentials {
  id: string;
  timestamp: number;
  securityReport?: SecurityReport;
}

export interface SecurityReport {
  score: number; // 0-100
  networkDNA: string; // Unique signature hex
  interferenceLevel: 'Low' | 'Moderate' | 'High';
  interferenceSources: string[];
  vulnerabilities: Array<{
    title: string;
    description: string;
    severity: 'High' | 'Medium' | 'Low';
  }>;
  recommendations: string[];
}

export interface NetworkMetrics {
  downlink: number;
  rtt: number;
  effectiveType: string;
  saveData: boolean;
}
