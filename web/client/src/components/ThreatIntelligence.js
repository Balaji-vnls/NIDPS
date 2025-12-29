import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './ThreatIntelligence.css';

const ThreatIntelligence = ({ user }) => {
  const [threats, setThreats] = useState([]);
  const [selectedThreat, setSelectedThreat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    severity: 1,
    timeRange: 24,
    limit: 50
  });

  const isPremiumUser = user.subscription === 'premium' || 
                       user.subscription === 'enterprise' ||
                       user.role === 'admin';

  const isCounterAttackTeam = user.role === 'counter_attack_team' || 
                             user.role === 'admin';

  const fetchThreats = useCallback(async () => {
    if (!isPremiumUser) return;
    
    setLoading(true);
    try {
      const response = await axios.get('/api/intel/threats', { params: filters });
      setThreats(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch threats:', error);
    } finally {
      setLoading(false);
    }
  }, [isPremiumUser, filters]);

  useEffect(() => {
    if (isPremiumUser) {
      fetchThreats();
    }
  }, [fetchThreats, isPremiumUser]);

  const fetchThreatDetails = async (threatId) => {
    try {
      const response = await axios.get(`/api/intel/threats/${threatId}`);
      setSelectedThreat(response.data.data);
    } catch (error) {
      console.error('Failed to fetch threat details:', error);
    }
  };

  const exportThreats = async (format) => {
    try {
      const response = await axios.get(`/api/intel/threats/export/${format}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `threats_${Date.now()}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getSeverityColor = (severity) => {
    if (severity >= 8) return '#dc3545'; // High - Red
    if (severity >= 5) return '#ffc107'; // Medium - Yellow
    return '#28a745'; // Low - Green
  };

  const getSeverityLabel = (severity) => {
    if (severity >= 8) return 'HIGH';
    if (severity >= 5) return 'MEDIUM';
    return 'LOW';
  };

  if (!isPremiumUser) {
    return (
      <div className="threat-intel-container">
        <div className="upgrade-prompt">
          <div className="upgrade-card">
            <h2>🔒 Premium Feature</h2>
            <p>Threat Intelligence is available for Premium and Enterprise subscribers only.</p>
            
            <div className="feature-list">
              <h3>Premium Features Include:</h3>
              <ul>
                <li>🧠 Advanced threat analysis</li>
                <li>📊 Detailed attack patterns</li>
                <li>🌐 IOC extraction and analysis</li>
                <li>📈 MITRE ATT&CK mapping</li>
                <li>📤 Export capabilities (JSON, CSV, STIX)</li>
                <li>🔍 Forensic evidence collection</li>
              </ul>
            </div>
            
            {isCounterAttackTeam && (
              <div className="counter-attack-features">
                <h3>Counter-Attack Team Features:</h3>
                <ul>
                  <li>⚔️ Attribution analysis</li>
                  <li>🌍 Geolocation intelligence</li>
                  <li>📋 Response playbooks</li>
                  <li>🔬 Forensic evidence</li>
                  <li>📊 Threat actor profiling</li>
                </ul>
              </div>
            )}
            
            <div className="current-access">
              <p><strong>Your current access:</strong> {user.subscription} ({user.role})</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="threat-intel-container">
      <div className="threat-intel-header">
        <h1>🧠 Threat Intelligence</h1>
        <div className="user-badge">
          <span className={`subscription-badge ${user.subscription}`}>
            {user.subscription.toUpperCase()}
          </span>
          <span className="role-badge">{user.role}</span>
        </div>
      </div>

      <div className="controls-section">
        <div className="filters">
          <div className="filter-group">
            <label>Severity:</label>
            <select 
              value={filters.severity} 
              onChange={(e) => setFilters({...filters, severity: parseInt(e.target.value)})}
            >
              <option value={1}>All Severities</option>
              <option value={5}>Medium & High</option>
              <option value={8}>High Only</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Time Range:</label>
            <select 
              value={filters.timeRange} 
              onChange={(e) => setFilters({...filters, timeRange: parseInt(e.target.value)})}
            >
              <option value={1}>Last Hour</option>
              <option value={24}>Last 24 Hours</option>
              <option value={168}>Last Week</option>
              <option value={720}>Last Month</option>
            </select>
          </div>
          
          <button onClick={fetchThreats} disabled={loading} className="refresh-btn">
            {loading ? '🔄' : '↻'} Refresh
          </button>
        </div>

        <div className="export-controls">
          <button onClick={() => exportThreats('json')} className="export-btn">
            📄 Export JSON
          </button>
          <button onClick={() => exportThreats('csv')} className="export-btn">
            📊 Export CSV
          </button>
          <button onClick={() => exportThreats('stix')} className="export-btn">
            🔗 Export STIX
          </button>
        </div>
      </div>

      <div className="threats-section">
        <div className="threats-list">
          <h2>Recent Threats ({threats.length})</h2>
          
          {loading ? (
            <div className="loading">Loading threats...</div>
          ) : threats.length === 0 ? (
            <div className="no-threats">No threats detected in the selected time range</div>
          ) : (
            <div className="threat-cards">
              {threats.map((threat) => (
                <div 
                  key={threat.id} 
                  className="threat-card"
                  onClick={() => fetchThreatDetails(threat.id)}
                >
                  <div className="threat-header">
                    <div className="threat-id">{threat.id}</div>
                    <div 
                      className="severity-badge"
                      style={{ backgroundColor: getSeverityColor(threat.severity) }}
                    >
                      {getSeverityLabel(threat.severity)}
                    </div>
                  </div>
                  
                  <div className="threat-info">
                    <div className="threat-classification">
                      {threat.classification?.join(', ') || 'Unknown'}
                    </div>
                    <div className="threat-network">
                      {threat.sourceIp} → {threat.destIp}
                    </div>
                    <div className="threat-time">
                      {new Date(threat.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedThreat && (
          <div className="threat-details">
            <div className="details-header">
              <h3>Threat Analysis: {selectedThreat.id}</h3>
              <button 
                onClick={() => setSelectedThreat(null)}
                className="close-btn"
              >
                ✕
              </button>
            </div>
            
            <div className="details-content">
              <div className="detail-section">
                <h4>Basic Information</h4>
                <div className="detail-grid">
                  <div><strong>Severity:</strong> {selectedThreat.severity}/10</div>
                  <div><strong>Classification:</strong> {selectedThreat.classification?.join(', ')}</div>
                  <div><strong>Source:</strong> {selectedThreat.sourceIp}:{selectedThreat.sourcePort}</div>
                  <div><strong>Destination:</strong> {selectedThreat.destIp}:{selectedThreat.destPort}</div>
                  <div><strong>Protocol:</strong> {selectedThreat.protocol}</div>
                  <div><strong>Timestamp:</strong> {new Date(selectedThreat.timestamp).toLocaleString()}</div>
                </div>
              </div>

              {selectedThreat.detailedAnalysis && (
                <div className="detail-section">
                  <h4>🔍 Advanced Analysis</h4>
                  <div className="analysis-tabs">
                    <div className="analysis-item">
                      <strong>Network Flow:</strong>
                      <pre>{JSON.stringify(selectedThreat.detailedAnalysis.networkFlow, null, 2)}</pre>
                    </div>
                    
                    <div className="analysis-item">
                      <strong>IOC Extraction:</strong>
                      <div className="ioc-list">
                        <div><strong>IPs:</strong> {selectedThreat.detailedAnalysis.iocExtraction?.ipAddresses?.join(', ')}</div>
                        <div><strong>Domains:</strong> {selectedThreat.detailedAnalysis.iocExtraction?.domains?.join(', ')}</div>
                      </div>
                    </div>
                    
                    <div className="analysis-item">
                      <strong>MITRE ATT&CK:</strong>
                      {selectedThreat.detailedAnalysis.mitreTactics?.map((tactic, index) => (
                        <div key={index} className="mitre-tactic">
                          <div>{tactic.tactic}</div>
                          <div className="technique">{tactic.technique}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {isCounterAttackTeam && selectedThreat.counterAttackData && (
                <div className="detail-section counter-attack-section">
                  <h4>⚔️ Counter-Attack Intelligence</h4>
                  <div className="counter-attack-data">
                    <div className="ca-item">
                      <strong>Geolocation:</strong>
                      <div>{selectedThreat.counterAttackData.sourceGeolocation?.country} - {selectedThreat.counterAttackData.sourceGeolocation?.city}</div>
                      <div>Organization: {selectedThreat.counterAttackData.sourceGeolocation?.org}</div>
                    </div>
                    
                    <div className="ca-item">
                      <strong>Threat Actor:</strong>
                      <div>Group: {selectedThreat.counterAttackData.threatActorProfile?.suspectedGroup}</div>
                      <div>Confidence: {selectedThreat.counterAttackData.threatActorProfile?.confidence}</div>
                    </div>
                    
                    <div className="ca-item">
                      <strong>Response Playbook:</strong>
                      <div className="playbook">
                        <div><strong>Immediate:</strong></div>
                        <ul>
                          {selectedThreat.counterAttackData.responsePlaybook?.immediate?.map((action, index) => (
                            <li key={index}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThreatIntelligence;