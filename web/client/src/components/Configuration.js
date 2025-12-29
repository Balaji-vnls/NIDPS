import React, { useState } from 'react';
import { Card, Form, Input, InputNumber, Switch, Button, Space, message, Divider, Row, Col } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';

const Configuration = () => {
  const [form] = Form.useForm();
  const [hasChanges, setHasChanges] = useState(false);

  const { data: config, refetch } = useQuery(
    'nidps-config',
    () => axios.get('/api/nidps/config').then(res => res.data),
    {
      onSuccess: (data) => {
        form.setFieldsValue(data);
      }
    }
  );

  const updateConfigMutation = useMutation(
    (newConfig) => axios.put('/api/nidps/config', newConfig),
    {
      onSuccess: () => {
        message.success('Configuration updated successfully');
        setHasChanges(false);
        refetch();
      },
      onError: (error) => {
        message.error('Failed to update configuration: ' + error.message);
      }
    }
  );

  const handleSave = () => {
    form.validateFields().then(values => {
      updateConfigMutation.mutate(values);
    });
  };

  const handleReset = () => {
    form.setFieldsValue(config);
    setHasChanges(false);
  };

  const handleFormChange = () => {
    setHasChanges(true);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title="NIDPS Configuration"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleReset}
              disabled={!hasChanges}
            >
              Reset
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={updateConfigMutation.isLoading}
              disabled={!hasChanges}
            >
              Save Changes
            </Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onValuesChange={handleFormChange}
          initialValues={{
            interface: 'eth0',
            positiveImage: './data/images/positive_sandbox.img',
            negativeImage: './data/images/negative_sandbox.img',
            database: './data/database',
            threatThreshold: 0.7,
            maxQueueSize: 10000,
            enableRealTimeMonitoring: true,
            enableDRLLearning: true,
            sandboxTimeout: 5000,
            learningRate: 0.001,
            discountFactor: 0.95
          }}
        >
          <Row gutter={[24, 0]}>
            <Col xs={24} lg={12}>
              <Card type="inner" title="Network Configuration" size="small">
                <Form.Item
                  label="Network Interface"
                  name="interface"
                  rules={[{ required: true, message: 'Please input network interface!' }]}
                >
                  <Input placeholder="eth0" />
                </Form.Item>

                <Form.Item
                  label="Threat Detection Threshold"
                  name="threatThreshold"
                  rules={[{ required: true, message: 'Please input threat threshold!' }]}
                >
                  <InputNumber
                    min={0}
                    max={1}
                    step={0.1}
                    style={{ width: '100%' }}
                    placeholder="0.7"
                  />
                </Form.Item>

                <Form.Item
                  label="Max Packet Queue Size"
                  name="maxQueueSize"
                  rules={[{ required: true, message: 'Please input max queue size!' }]}
                >
                  <InputNumber
                    min={1000}
                    max={100000}
                    step={1000}
                    style={{ width: '100%' }}
                    placeholder="10000"
                  />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card type="inner" title="Sandbox Configuration" size="small">
                <Form.Item
                  label="Positive Sandbox Image"
                  name="positiveImage"
                  rules={[{ required: true, message: 'Please input positive sandbox image path!' }]}
                >
                  <Input placeholder="./data/images/positive_sandbox.img" />
                </Form.Item>

                <Form.Item
                  label="Negative Sandbox Image"
                  name="negativeImage"
                  rules={[{ required: true, message: 'Please input negative sandbox image path!' }]}
                >
                  <Input placeholder="./data/images/negative_sandbox.img" />
                </Form.Item>

                <Form.Item
                  label="Sandbox Timeout (ms)"
                  name="sandboxTimeout"
                  rules={[{ required: true, message: 'Please input sandbox timeout!' }]}
                >
                  <InputNumber
                    min={1000}
                    max={30000}
                    step={1000}
                    style={{ width: '100%' }}
                    placeholder="5000"
                  />
                </Form.Item>
              </Card>
            </Col>
          </Row>

          <Divider />

          <Row gutter={[24, 0]}>
            <Col xs={24} lg={12}>
              <Card type="inner" title="DRL Framework" size="small">
                <Form.Item
                  label="Learning Rate"
                  name="learningRate"
                  rules={[{ required: true, message: 'Please input learning rate!' }]}
                >
                  <InputNumber
                    min={0.0001}
                    max={0.1}
                    step={0.0001}
                    style={{ width: '100%' }}
                    placeholder="0.001"
                  />
                </Form.Item>

                <Form.Item
                  label="Discount Factor"
                  name="discountFactor"
                  rules={[{ required: true, message: 'Please input discount factor!' }]}
                >
                  <InputNumber
                    min={0.1}
                    max={1}
                    step={0.05}
                    style={{ width: '100%' }}
                    placeholder="0.95"
                  />
                </Form.Item>

                <Form.Item
                  label="Enable DRL Learning"
                  name="enableDRLLearning"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card type="inner" title="System Settings" size="small">
                <Form.Item
                  label="Database Path"
                  name="database"
                  rules={[{ required: true, message: 'Please input database path!' }]}
                >
                  <Input placeholder="./data/database" />
                </Form.Item>

                <Form.Item
                  label="Enable Real-time Monitoring"
                  name="enableRealTimeMonitoring"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>

                <Form.Item
                  label="Auto-start on Boot"
                  name="autoStart"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              </Card>
            </Col>
          </Row>

          <Divider />

          <Card type="inner" title="Advanced Settings" size="small">
            <Row gutter={[16, 0]}>
              <Col xs={24} sm={8}>
                <Form.Item
                  label="Log Level"
                  name="logLevel"
                >
                  <Input placeholder="INFO" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item
                  label="Max Log Files"
                  name="maxLogFiles"
                >
                  <InputNumber
                    min={1}
                    max={100}
                    style={{ width: '100%' }}
                    placeholder="10"
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item
                  label="Log Rotation Size (MB)"
                  name="logRotationSize"
                >
                  <InputNumber
                    min={1}
                    max={1000}
                    style={{ width: '100%' }}
                    placeholder="100"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Card>
        </Form>
      </Card>
    </div>
  );
};

export default Configuration;