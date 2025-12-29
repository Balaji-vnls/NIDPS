import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Select, Input, Button, Space, Tooltip } from 'antd';
import { SearchOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { useSocket } from '../contexts/SocketContext';
import axios from 'axios';
import moment from 'moment';

const { Option } = Select;
const { Search } = Input;

const SystemLogs = () => {
  const [logLevel, setLogLevel] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [logs, setLogs] = useState([]);
  const { socket } = useSocket();

  const { data: systemLogs, refetch } = useQuery(
    ['system-logs', logLevel],
    () => axios.get(`/api/nidps/logs?level=${logLevel}&limit=200`).then(res => res.data),
    { 
      refetchInterval: 5000,
      onSuccess: (data) => {
        setLogs(data || []);
      }
    }
  );

  // Real-time log updates via WebSocket
  useEffect(() => {
    if (!socket) return;

    socket.on('system-log', (logEntry) => {
      setLogs(prev => [logEntry, ...prev.slice(0, 199)]);
    });

    return () => {
      socket.off('system-log');
    };
  }, [socket]);

  const logColumns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (timestamp) => (
        <Tooltip title={moment(timestamp).format('YYYY-MM-DD HH:mm:ss.SSS')}>
          {moment(timestamp).format('HH:mm:ss')}
        </Tooltip>
      ),
      sorter: (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      width: 100,
      render: (level) => (
        <Tag color={getLevelColor(level)}>
          {level.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Error', value: 'error' },
        { text: 'Warning', value: 'warning' },
        { text: 'Info', value: 'info' },
        { text: 'Debug', value: 'debug' },
      ],
      onFilter: (value, record) => record.level === value,
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      ellipsis: {
        showTitle: false,
      },
      render: (message) => (
        <Tooltip placement="topLeft" title={message}>
          <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>
            {message}
          </span>
        </Tooltip>
      ),
    },
  ];

  const getLevelColor = (level) => {
    const colors = {
      'error': 'red',
      'warning': 'orange',
      'info': 'blue',
      'debug': 'gray'
    };
    return colors[level] || 'default';
  };

  const filteredLogs = logs.filter(log => 
    log.message.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleExportLogs = () => {
    const logText = filteredLogs.map(log => 
      `${moment(log.timestamp).format('YYYY-MM-DD HH:mm:ss')} [${log.level.toUpperCase()}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nidps-logs-${moment().format('YYYY-MM-DD-HH-mm-ss')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Mock logs for demonstration
  const mockLogs = [
    {
      key: '1',
      timestamp: new Date(),
      level: 'info',
      message: '[NIDPS] Processing packet: abc123def456'
    },
    {
      key: '2',
      timestamp: new Date(Date.now() - 1000),
      level: 'warning',
      message: '[NIDPS] Malware detected in packet abc123def456 (Threat Score: 0.85)'
    },
    {
      key: '3',
      timestamp: new Date(Date.now() - 2000),
      level: 'info',
      message: '[NIDPS] Sending to POSITIVE sandbox...'
    },
    {
      key: '4',
      timestamp: new Date(Date.now() - 3000),
      level: 'warning',
      message: '[NIDPS] POSITIVE sandbox confirmed malware'
    },
    {
      key: '5',
      timestamp: new Date(Date.now() - 4000),
      level: 'info',
      message: '[NIDPS] Attack pattern identified: BUFFER_OVERFLOW_PATTERN'
    },
    {
      key: '6',
      timestamp: new Date(Date.now() - 5000),
      level: 'info',
      message: '[NIDPS] Packet cleaned successfully'
    },
    {
      key: '7',
      timestamp: new Date(Date.now() - 6000),
      level: 'info',
      message: '[NIDPS] Delivering packet abc123def456 to host system'
    }
  ];

  const displayLogs = filteredLogs.length > 0 ? filteredLogs : mockLogs;

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Space style={{ marginBottom: '16px', width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Select
              value={logLevel}
              onChange={setLogLevel}
              style={{ width: 120 }}
            >
              <Option value="all">All Levels</Option>
              <Option value="error">Error</Option>
              <Option value="warning">Warning</Option>
              <Option value="info">Info</Option>
              <Option value="debug">Debug</Option>
            </Select>
            
            <Search
              placeholder="Search logs..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 300 }}
              allowClear
            />
          </Space>
          
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExportLogs}
            >
              Export
            </Button>
          </Space>
        </Space>

        <Table
          columns={logColumns}
          dataSource={displayLogs}
          pagination={{
            pageSize: 50,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} of ${total} logs`,
          }}
          scroll={{ x: 800, y: 600 }}
          size="small"
        />
      </Card>
    </div>
  );
};

export default SystemLogs;