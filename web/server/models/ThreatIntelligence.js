const fs = require('fs').promises;
const path = require('path');

class ThreatIntelligence {
  constructor() {
    this.threatDatabase = [];
    this.counterAttackReports = [];
    this.threatAlerts = [];
    this.initializeDatabase();
  }

  async initializeDatabase() {
    // Create threat intelligence directory
    const dbPath = path.join(__dirname, '../data/threat_intelligence');
    try {
      await fs.mkdir(dbPath, { recursive: true });
    } catch (error) {
      console.log('Threat intelligence directory already exists');
    }
  }

  // Store detailed threat information for premium users
  async storeThreatData(threatData) {
    const enhancedThreat = {
      id: this.generateThreatId(),
      timestamp: new Date(),
      severity: this.calculateSeverity(threatData),
      classification: this.classifyThreat(threatData),
      ...threatData,
      // Enhanced data for premium users
      detailedAnalysis: {
        packetHexDump: this.generateHexDump(threatData.rawData),
        networkFlow: this.analyzeNetworkFlow(threatData),
        behaviorSignature: this.extractBehaviorSignature(threatData),
        iocExtraction: this.extractIOCs(threatData),
        mitreTactics: this.mapToMitreTactics(threatData),
        recommendedActions: this.generateRecommendations(threatData)
      },
      // Counter-attack team specific data
      counterAttackData: {
        sourceGeolocation: await this.getGeolocation(threatData.sourceIp),
        threatActorProfile: this.identifyThreatActor(threatData),
        attributionData: this.generateAttributionData(threatData),
        responsePlaybook: this.getResponsePlaybook(threatData),
        forensicEvidence: this.collectForensicEvidence(threatData)
      }
    };

    this.threatDatabase.push(enhancedThreat);
    
    // Store to file for persistence
    await this.saveThreatToFile(enhancedThreat);
    
    // Generate alert for counter-attack team if high severity
    if (enhancedThreat.severity >= 8) {
      await this.generateCounterAttackAlert(enhancedThreat);
    }

    return enhancedThreat;
  }

  generateThreatId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `THREAT_${timestamp}_${random}`.toUpperCase();
  }

  calculateSeverity(threatData) {
    let severity = 1;
    
    // Base threat score
    severity += (threatData.threatScore || 0) * 5;
    
    // Port-based severity
    if (threatData.destPort < 1024) severity += 2; // Privileged ports
    if ([22, 23, 3389, 5900].includes(threatData.destPort)) severity += 3; // Remote access
    
    // Payload analysis
    if (threatData.rawData && threatData.rawData.length > 1000) severity += 1;
    
    // Behavioral indicators
    if (threatData.behaviors) {
      severity += threatData.behaviors.length * 0.5;
    }
    
    return Math.min(10, Math.max(1, Math.round(severity)));
  }

  classifyThreat(threatData) {
    const classifications = [];
    
    if (threatData.behaviors) {
      threatData.behaviors.forEach(behavior => {
        switch (behavior) {
          case 'NOP_SLED_DETECTED':
            classifications.push('Buffer Overflow Attack');
            break;
          case 'FILE_SYSTEM_MODIFICATION_ATTEMPT':
            classifications.push('Ransomware');
            break;
          case 'PROCESS_INJECTION_ATTEMPT':
            classifications.push('Code Injection');
            break;
          case 'REGISTRY_MODIFICATION_ATTEMPT':
            classifications.push('Persistence Mechanism');
            break;
          default:
            classifications.push('Generic Malicious Activity');
        }
      });
    }
    
    return classifications.length > 0 ? classifications : ['Unknown Threat'];
  }

  generateHexDump(rawData) {
    if (!rawData || rawData.length === 0) return 'No data available';
    
    let hexDump = '';
    for (let i = 0; i < Math.min(rawData.length, 256); i += 16) {
      const offset = i.toString(16).padStart(8, '0');
      const hexBytes = [];
      const asciiBytes = [];
      
      for (let j = 0; j < 16 && i + j < rawData.length; j++) {
        const byte = rawData[i + j];
        hexBytes.push(byte.toString(16).padStart(2, '0'));
        asciiBytes.push(byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.');
      }
      
      hexDump += `${offset}: ${hexBytes.join(' ').padEnd(47)} |${asciiBytes.join('')}|\n`;
    }
    
    return hexDump;
  }

  analyzeNetworkFlow(threatData) {
    return {
      direction: this.determineFlowDirection(threatData.sourceIp, threatData.destIp),
      protocol: threatData.protocol,
      ports: `${threatData.sourcePort} -> ${threatData.destPort}`,
      payloadSize: threatData.rawData ? threatData.rawData.length : 0,
      flags: this.extractTcpFlags(threatData),
      timing: {
        firstSeen: threatData.timestamp,
        duration: 0 // Would be calculated in real implementation
      }
    };
  }

  extractBehaviorSignature(threatData) {
    const signature = {
      patterns: [],
      entropy: this.calculateEntropy(threatData.rawData),
      stringAnalysis: this.extractStrings(threatData.rawData),
      statisticalFeatures: this.calculateStatisticalFeatures(threatData.rawData)
    };
    
    return signature;
  }

  extractIOCs(threatData) {
    return {
      ipAddresses: [threatData.sourceIp, threatData.destIp],
      domains: this.extractDomains(threatData.rawData),
      urls: this.extractUrls(threatData.rawData),
      fileHashes: this.calculateHashes(threatData.rawData),
      emailAddresses: this.extractEmails(threatData.rawData)
    };
  }

  mapToMitreTactics(threatData) {
    const tactics = [];
    
    if (threatData.behaviors) {
      threatData.behaviors.forEach(behavior => {
        switch (behavior) {
          case 'PROCESS_INJECTION_ATTEMPT':
            tactics.push({
              tactic: 'TA0004 - Privilege Escalation',
              technique: 'T1055 - Process Injection'
            });
            break;
          case 'FILE_SYSTEM_MODIFICATION_ATTEMPT':
            tactics.push({
              tactic: 'TA0040 - Impact',
              technique: 'T1486 - Data Encrypted for Impact'
            });
            break;
          case 'REGISTRY_MODIFICATION_ATTEMPT':
            tactics.push({
              tactic: 'TA0003 - Persistence',
              technique: 'T1112 - Modify Registry'
            });
            break;
        }
      });
    }
    
    return tactics;
  }

  generateRecommendations(threatData) {
    const recommendations = [];
    
    recommendations.push({
      priority: 'HIGH',
      action: 'Block source IP address',
      details: `Immediately block ${threatData.sourceIp} at firewall level`
    });
    
    if (threatData.destPort < 1024) {
      recommendations.push({
        priority: 'MEDIUM',
        action: 'Review privileged port access',
        details: `Audit access to port ${threatData.destPort}`
      });
    }
    
    recommendations.push({
      priority: 'LOW',
      action: 'Update threat signatures',
      details: 'Add new detection patterns to signature database'
    });
    
    return recommendations;
  }

  async getGeolocation(ipAddress) {
    // Mock geolocation data - in production, use real GeoIP service
    const mockGeoData = {
      '8.8.8.8': { country: 'US', city: 'Mountain View', org: 'Google LLC' },
      '1.1.1.1': { country: 'US', city: 'San Francisco', org: 'Cloudflare' }
    };
    
    return mockGeoData[ipAddress] || {
      country: 'Unknown',
      city: 'Unknown',
      org: 'Unknown',
      coordinates: { lat: 0, lon: 0 }
    };
  }

  identifyThreatActor(threatData) {
    // Mock threat actor identification
    return {
      suspectedGroup: 'Unknown APT',
      confidence: 'Low',
      knownTactics: ['Network Reconnaissance', 'Lateral Movement'],
      previousCampaigns: []
    };
  }

  generateAttributionData(threatData) {
    return {
      infrastructureAnalysis: {
        ipReputation: 'Suspicious',
        domainAge: 'Recent',
        sslCertificate: 'Self-signed'
      },
      behavioralAnalysis: {
        timeZoneActivity: 'UTC+8',
        operationalSecurity: 'Medium',
        toolsUsed: ['Custom malware', 'Living off the land']
      }
    };
  }

  getResponsePlaybook(threatData) {
    return {
      immediate: [
        'Isolate affected systems',
        'Block malicious IP addresses',
        'Preserve forensic evidence'
      ],
      shortTerm: [
        'Conduct threat hunting',
        'Update detection rules',
        'Notify stakeholders'
      ],
      longTerm: [
        'Improve security controls',
        'Conduct lessons learned',
        'Update incident response procedures'
      ]
    };
  }

  collectForensicEvidence(threatData) {
    return {
      networkCapture: {
        pcapFile: `threat_${threatData.packetId}.pcap`,
        size: threatData.rawData ? threatData.rawData.length : 0,
        hash: this.calculateHash(threatData.rawData)
      },
      systemLogs: {
        collected: true,
        sources: ['Windows Event Log', 'Syslog', 'Application Logs']
      },
      memoryDump: {
        available: false,
        reason: 'Not applicable for network-based detection'
      }
    };
  }

  async generateCounterAttackAlert(threatData) {
    const alert = {
      id: this.generateAlertId(),
      timestamp: new Date(),
      severity: 'CRITICAL',
      title: `High-Severity Threat Detected: ${threatData.classification.join(', ')}`,
      description: `Advanced threat detected from ${threatData.sourceIp}`,
      threatId: threatData.id,
      recommendedActions: threatData.detailedAnalysis.recommendedActions,
      assignedTo: 'counter-attack-team',
      status: 'OPEN'
    };
    
    this.counterAttackReports.push(alert);
    
    // In production, this would send notifications via email, Slack, etc.
    console.log(`🚨 COUNTER-ATTACK ALERT: ${alert.title}`);
    
    return alert;
  }

  generateAlertId() {
    return `ALERT_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`.toUpperCase();
  }

  // Get threats based on user permissions
  getThreatsForUser(user, filters = {}) {
    let threats = [...this.threatDatabase];
    
    // Apply filters
    if (filters.severity) {
      threats = threats.filter(t => t.severity >= filters.severity);
    }
    
    if (filters.timeRange) {
      const now = new Date();
      const timeLimit = new Date(now - filters.timeRange * 60 * 60 * 1000);
      threats = threats.filter(t => new Date(t.timestamp) > timeLimit);
    }
    
    // Filter based on user permissions
    if (!this.isPremiumUser(user)) {
      // Basic users get limited threat information
      threats = threats.map(threat => ({
        id: threat.id,
        timestamp: threat.timestamp,
        severity: threat.severity,
        classification: threat.classification,
        sourceIp: threat.sourceIp,
        destIp: threat.destIp,
        // No detailed analysis for basic users
      }));
    } else if (!this.isCounterAttackTeam(user)) {
      // Premium users get detailed analysis but not counter-attack data
      threats = threats.map(threat => ({
        ...threat,
        counterAttackData: undefined // Remove counter-attack specific data
      }));
    }
    
    return threats.slice(0, filters.limit || 50);
  }

  isPremiumUser(user) {
    return user.subscription === 'premium' || 
           user.subscription === 'enterprise' ||
           user.role === 'admin' ||
           user.role === 'counter_attack_team';
  }

  isCounterAttackTeam(user) {
    return user.role === 'counter_attack_team' || user.role === 'admin';
  }

  getCounterAttackReports(user) {
    if (!this.isCounterAttackTeam(user)) {
      throw new Error('Access denied: Counter-attack team access required');
    }
    
    return this.counterAttackReports;
  }

  // Helper methods
  determineFlowDirection(sourceIp, destIp) {
    // Simple logic to determine if traffic is inbound or outbound
    const privateRanges = ['192.168.', '10.', '172.16.'];
    const sourcePrivate = privateRanges.some(range => sourceIp.startsWith(range));
    const destPrivate = privateRanges.some(range => destIp.startsWith(range));
    
    if (sourcePrivate && !destPrivate) return 'OUTBOUND';
    if (!sourcePrivate && destPrivate) return 'INBOUND';
    return 'INTERNAL';
  }

  extractTcpFlags(threatData) {
    // Mock TCP flags extraction
    return ['SYN', 'ACK'];
  }

  calculateEntropy(data) {
    if (!data || data.length === 0) return 0;
    
    const frequency = {};
    for (const byte of data) {
      frequency[byte] = (frequency[byte] || 0) + 1;
    }
    
    let entropy = 0;
    const length = data.length;
    
    for (const count of Object.values(frequency)) {
      const probability = count / length;
      entropy -= probability * Math.log2(probability);
    }
    
    return entropy;
  }

  extractStrings(data) {
    if (!data) return [];
    
    const strings = [];
    let currentString = '';
    
    for (const byte of data) {
      if (byte >= 32 && byte <= 126) {
        currentString += String.fromCharCode(byte);
      } else {
        if (currentString.length >= 4) {
          strings.push(currentString);
        }
        currentString = '';
      }
    }
    
    return strings.slice(0, 10); // Return first 10 strings
  }

  calculateStatisticalFeatures(data) {
    if (!data || data.length === 0) return {};
    
    const sum = data.reduce((a, b) => a + b, 0);
    const mean = sum / data.length;
    const variance = data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length;
    
    return {
      mean: mean,
      variance: variance,
      standardDeviation: Math.sqrt(variance),
      min: Math.min(...data),
      max: Math.max(...data)
    };
  }

  extractDomains(data) {
    // Mock domain extraction
    return ['suspicious-domain.com', 'malware-c2.net'];
  }

  extractUrls(data) {
    // Mock URL extraction
    return ['http://malicious-site.com/payload', 'https://c2-server.net/beacon'];
  }

  calculateHashes(data) {
    if (!data) return {};
    
    // Mock hash calculation
    return {
      md5: 'a1b2c3d4e5f6789012345678901234567',
      sha1: 'a1b2c3d4e5f67890123456789012345678901234',
      sha256: 'a1b2c3d4e5f678901234567890123456789012345678901234567890123456789012'
    };
  }

  extractEmails(data) {
    // Mock email extraction
    return ['attacker@malicious.com'];
  }

  calculateHash(data) {
    if (!data) return 'N/A';
    
    // Simple hash calculation for demo
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data[i];
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  async saveThreatToFile(threatData) {
    try {
      const filePath = path.join(__dirname, '../data/threat_intelligence', `${threatData.id}.json`);
      await fs.writeFile(filePath, JSON.stringify(threatData, null, 2));
    } catch (error) {
      console.error('Failed to save threat data:', error);
    }
  }
}

module.exports = ThreatIntelligence;