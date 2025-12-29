import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Select, DatePicker, Row, Col, Statistic, Progress } from 'antd';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useQuery } from 'react-query';
import axios from 'axios';
import moment from 'moment';

const { RangePicker } = DatePicker;
const { Option } = Select;

const ThreatAnalysis = () => {
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedType, setSelectedType] = useState('all');

  const { data: threatData } = useQuery(
    ['threats', timeRange],
    () => axios.get(`/api/dashboard/threats?range=${timeRange}`).then(res => res.data),
    { refetchInterval: 10000 }
  );

  const { data: attackPatterns } = useQuery(
    'attack-patterns',
    () => axios.get('/api/nidps/attack-patterns').then(res => res.data),
    { refetchInterval: 5000 }
  );

  const threatColumns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp) => moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
      sorter: (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
    },
    {
      title: 'Threat ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={getTypeColor(type)}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity) => (
        <Tag color={getSeverityColor(severity)}>
          {severity.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Source IP',
      dataIndex: 'sourceIp',
      key: 'sourceIp',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'blocked' ? 'red' : 'orange'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
  ];

  const getTypeColor = (type) => {
    const colors = {
      'BUFFER_OVERFLOW': 'red',
      'CODE_INJECTION': 'orange',
      'RANSOMWARE': 'purple',
      'PERSISTENCE_MECHANISM': 'blue',
      'GENERIC_MALICIOUS': 'gray'
    };
    return colors[type] || 'default';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'high': 'red',
      'medium': 'orange',
      'low': 'green'
    };
    return colors[severity] || 'default';
  };

  // Mock data for demonstration
  const mockThreats = [
    {
      key: '1',
      timestamp: new Date(),
      id: 'THR-001',
      type: 'BUFFER_OVERFLOW',
      severity: 'high',
      sourceIp: '192.168.1.100',
      status: 'blocked'
    },
    {
      key: '2',
      timestamp: new Date(Date.now() - 300000),
      id: 'THR-002',
      type: 'CODE_INJECTION',
      severity: 'medium',
      sourceIp: '10.0.0.50',
      status: 'detected'
    }
  ];

  const threatTypeData = [
    { name: 'Buffer Overflow', value: 35, color: '#ff4d4f' },
    { name: 'Code Injection', value: 25, color: '#faad14' },
    { name: 'Ransomware', value: 20, color: '#722ed1' },
    { name: 'Persistence', value: 15, color: '#1890ff' },
    { name: 'Other', value: 5, color: '#52c41a' }
  ];

  const severityData = [
    { severity: 'High', count: 45 },
    { severity: 'Medium', count: 32 },
    { severity: 'Low', count: 18 }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Card>
            <Row gutter={[16, 16]} align="middle">
              <Col>
                <Select
                  value={timeRange}
                  onChange={setTimeRange}
                  style={{ width: 120 }}
                >
                  <Option value="1h">Last Hour</Option>
                  <Option value="24h">Last 24h</Option>
                  <Option value="7d">Last 7 days</Option>
                  <Option value="30d">Last 30 days</Option>
                </Select>
              </Col>
              <Col>
                <Select
                  value={selectedType}
                  onChange={setSelectedType}
                  style={{ width: 200 }}
                >
                  <Option value="all">All Threat Types</Option>
                  <Option value="buffer_overflow">Buffer Overflow</Option>
                  <Option value="code_injection">Code Injection</Option>
                  <Option value="ransomware">Ransomware</Option>
                </Select>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Threat Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Threats"
              value={threatData?.summary?.totalThreats || 0}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Blocked Threats"
              value={threatData?.summary?.blockedThreats || 0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Block Rate"
              value={threatData?.summary?.threatRate || 0}
              suffix="%"
              precision={1}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Charts */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} lg={12}>
          <Card title="Threat Types Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={threatTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {threatTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Threat Severity Levels">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="severity" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#1890ff" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Threat Detection Progress */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Card title="Detection & Response Metrics">
            <Row gutter={[32, 16]}>
              <Col xs={24} sm={8}>
                <div style={{ marginBottom: '8px' }}>Sandbox Analysis Success</div>
                <Progress percent={94} strokeColor="#52c41a" />
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ marginBottom: '8px' }}>DRL Learning Accuracy</div>
                <Progress percent={87} strokeColor="#1890ff" />
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ marginBottom: '8px' }}>False Positive Rate</div>
                <Progress percent={3} strokeColor="#faad14" />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Threat Details Table */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="Recent Threat Detections">
            <Table
              columns={threatColumns}
              dataSource={mockThreats}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
              }}
              scroll={{ x: 800 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ThreatAnalysis;