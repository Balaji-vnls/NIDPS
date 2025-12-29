import React from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  BugOutlined,
  FileTextOutlined,
  SettingOutlined,
  ShieldCheckOutlined
} from '@ant-design/icons';

const { Sider } = Layout;

const Sidebar = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/threats',
      icon: <BugOutlined />,
      label: 'Threat Analysis',
    },
    {
      key: '/logs',
      icon: <FileTextOutlined />,
      label: 'System Logs',
    },
    {
      key: '/config',
      icon: <SettingOutlined />,
      label: 'Configuration',
    },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      style={{
        background: '#001529',
      }}
    >
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.1)',
        margin: '16px',
        borderRadius: '6px'
      }}>
        <ShieldCheckOutlined style={{ 
          fontSize: collapsed ? 24 : 32, 
          color: '#1890ff' 
        }} />
        {!collapsed && (
          <span style={{ 
            color: 'white', 
            marginLeft: 12, 
            fontSize: 16, 
            fontWeight: 'bold' 
          }}>
            NIDPS
          </span>
        )}
      </div>
      
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 0 }}
      />
    </Sider>
  );
};

export default Sidebar;