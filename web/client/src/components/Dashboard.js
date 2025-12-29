import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Progress, Alert, Button, Space, Tag } from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined, 
  ShieldCheckOutlined,
  BugOutlined,
  NetworkOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useSocket } from '../contexts/SocketContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import moment from 'moment';

const Dashboard = () => {
  const { socket, isConnected } = useSocket();
  const [nidpsStatus, setNidpsStatus] = useState({ isRunning: false });
  const [realtimeData, setRealtimeData] = useState([]);
  const [threats, setThreats] = useState([]);
  const [metrics, setMetrics] = useState({
    packetsProcessed: 0,
    threatsDetected: 0,
    threatsBlocked: 0,
    uptime: 0,
    threatRate: 0
  });

  // Fetch dashboard data
  const { data: dashboardData, refetch } = useQuery(
    'dashboard-overview',
    () => axios.get('/api/dashboard/overview').then(res => res.data),
    { 
      refetchInterval: 5000,
      onSuccess: (data) => {
        setNidpsStatus(data.status);
        setMetrics(data.metrics);
        setRealtimeData(data.realtimeData || []);
      }
    }
  );

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    socket.on('dashboard-data', (data) => {
      setNidpsStatus(data.status);
      setMetrics(data.metrics);
      setRealtimeData(data.realtimeData || []);
    });

    socket.on('threat-alert', (threat) => {
      setThreats(prev => [threat, ...prev.slice(0, 9)]);
    });

    socket.on('metrics-update', (data) => {
      setMetrics(data.stats);
      setRealtimeData(prev => [...prev.slice(-299), ...data.realtimeData]);
    });

    socket.on('nidps-status', (status) => {
      setNidpsStatus(prev => ({ ...prev, isRunning: status.status === 'started' }));
    });

    // Subscribe to real-time updates
    socket.emit('subscribe-realtime');

    return () => {
      socket.off('dashboard-data');
      socket.off('threat-alert');
      socket.off('metrics-update');
      socket.off('nidps-status');
      socket.emit('unsubscribe-realtime');
    };
  }, [socket]);

  const handleStartStop = async () => {
    try {
      const endpoint = nidpsStatus.isRunning ? '/api/nidps/stop' : '/api/nidps/start';
      await axios.post(endpoint);
      refetch();
    } catch (error) {
      console.error('Failed to toggle NIDPS:', error);
    }
  };

  const formatUptime = (uptime) => {
    const duration = moment.duration(uptime);
    return `${Math.floor(duration.asHours())}h ${duration.minutes()}m ${duration.seconds()}s`;
  };

  const chartData = realtimeData.map(item => ({
    time: moment(item.timestamp).format('HH:mm:ss'),
    packets: item.packetsProcessed,
    threats: item.threatsDetected,
    blocked: item.threatsBlocked
  }));

  return (
    <div style={{ padding: '24px' }}>
      {/* Status Header */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Card>
            <Row align="middle" justify="space-between">
              <Col>
                <Space size="large">
                  <div>
                    <Tag color={nidpsStatus.isRunning ? 'green' : 'red'} style={{ fontSize: '14px', padding: '4px 12px' }}>
                      {nidpsStatus.isRunning ? 'RUNNING' : 'STOPPED'}
                    </Tag>
                  </div>
                  <div>
                    <span style={{ color: '#666', marginRight: '8px' }}>WebSocket:</span>
                    <Tag color={isConnected ? 'green' : 'red'}>
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </Tag>
                  </div>
                  {nidpsStatus.isRunning && (
                    <div>
                      <ClockCircleOutlined style={{ marginRight: '8px', color: '#666' }} />
                      <span>Uptime: {formatUptime(nidpsStatus.uptime || 0)}</span>
                    </div>
                  )}
                </Space>
              </Col>
              <Col>
                <Button
                  type="primary"
                  size="large"
                  icon={nidpsStatus.isRunning ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                  onClick={handleStartStop}
                  loading={false}
                >
                  {nidpsStatus.isRunning ? 'Stop NIDPS' : 'Start NIDPS'}
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Key Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Packets Processed"
              value={metrics.packetsProcessed}
              prefix={<NetworkOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Threats Detected"
              value={metrics.threatsDetected}
              prefix={<BugOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Threats Blocked"
              value={metrics.threatsBlocked}
              prefix={<ShieldCheckOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Threat Rate"
              value={metrics.threatRate}
              suffix="%"
              precision={2}
              valueStyle={{ color: metrics.threatRate > 5 ? '#ff4d4f' : '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Real-time Charts */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} lg={16}>
          <Card title="Real-time Network Activity" style={{ height: '400px' }}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="packets" stroke="#1890ff" name="Packets" strokeWidth={2} />
                <Line type="monotone" dataKey="threats" stroke="#ff4d4f" name="Threats" strokeWidth={2} />
                <Line type="monotone" dataKey="blocked" stroke="#52c41a" name="Blocked" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="System Performance" style={{ height: '400px' }}>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ marginBottom: '8px' }}>Detection Rate</div>
              <Progress 
                percent={metrics.threatRate > 0 ? Math.min(metrics.threatRate * 10, 100) : 0} 
                status={metrics.threatRate > 10 ? 'exception' : 'active'}
                strokeColor={metrics.threatRate > 10 ? '#ff4d4f' : '#52c41a'}
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ marginBottom: '8px' }}>Block Success Rate</div>
              <Progress 
                percent={metrics.threatsDetected > 0 ? (metrics.threatsBlocked / metrics.threatsDetected * 100) : 100}
                strokeColor="#52c41a"
              />
            </div>
            <div>
              <div style={{ marginBottom: '8px' }}>System Load</div>
              <Progress 
                percent={Math.min((metrics.packetsProcessed / 1000) * 100, 100)}
                strokeColor="#1890ff"
              />
            </div>
          </Card>
        </Col>
      </Row>

      {/* Recent Threats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Recent Threat Alerts" style={{ height: '300px' }}>
            {threats.length > 0 ? (
              <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {threats.map((threat, index) => (
                  <Alert
                    key={index}
                    message={`Threat Detected: ${threat.id}`}
                    description={`Score: ${threat.score} | ${moment(threat.timestamp).fromNow()}`}
                    type="warning"
                    showIcon
                    style={{ marginBottom: '8px' }}
                  />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#999', padding: '40px' }}>
                No recent threats detected
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Threat Distribution" style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="threats" stackId="1" stroke="#ff4d4f" fill="#ff4d4f" fillOpacity={0.6} />
                <Area type="monotone" dataKey="blocked" stackId="1" stroke="#52c41a" fill="#52c41a" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;