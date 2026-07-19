/** 使用统计弹窗 — 展示用户对话 & 消息数据 */
import { useState, useEffect } from 'react';
import { Modal, Spin, Statistic, Row, Col, Card, Divider, Typography } from 'antd';
import {
  MessageOutlined, CommentOutlined, UserOutlined,
  RobotOutlined, ClockCircleOutlined,
} from '@ant-design/icons';
import * as systemApi from '../../api/system';
import { formatTime } from '../../utils/format';

const { Text } = Typography;

interface UserStatsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function UserStatsModal({ open, onClose }: UserStatsModalProps) {
  const [data, setData] = useState<systemApi.UserStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    systemApi.getUserStats()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <Modal
      title={<><CommentOutlined style={{ marginRight: 8 }} />使用统计</>}
      open={open}
      onCancel={onClose}
      footer={null}
      width={480}
      centered
      destroyOnClose
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
      ) : !data ? (
        <div style={{ textAlign: 'center', padding: 40, color: '#94A3B8' }}>加载失败</div>
      ) : (
        <div style={{ padding: '8px 0' }}>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 12, border: '1px solid #E2E8F0' }}>
                <Statistic
                  title="总对话数"
                  value={data.total_conversations}
                  prefix={<MessageOutlined style={{ color: '#3050FF' }} />}
                  valueStyle={{ color: '#0F172A', fontSize: 28 }}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 12, border: '1px solid #E2E8F0' }}>
                <Statistic
                  title="总消息数"
                  value={data.total_messages}
                  prefix={<CommentOutlined style={{ color: '#10B981' }} />}
                  valueStyle={{ color: '#0F172A', fontSize: 28 }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 12, border: '1px solid #E2E8F0' }}>
                <Statistic
                  title="我的提问"
                  value={data.user_messages}
                  prefix={<UserOutlined style={{ color: '#F59E0B' }} />}
                  valueStyle={{ color: '#0F172A', fontSize: 28 }}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card size="small" style={{ borderRadius: 12, border: '1px solid #E2E8F0' }}>
                <Statistic
                  title="AI 回答"
                  value={data.assistant_messages}
                  prefix={<RobotOutlined style={{ color: '#8B5CF6' }} />}
                  valueStyle={{ color: '#0F172A', fontSize: 28 }}
                />
              </Card>
            </Col>
          </Row>

          <Divider style={{ margin: '20px 0 12px' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.last_active_at && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClockCircleOutlined style={{ color: '#94A3B8' }} />
                <Text style={{ color: '#64748B', fontSize: 13 }}>最近活动：</Text>
                <Text style={{ color: '#0F172A', fontSize: 13 }}>{formatTime(data.last_active_at)}</Text>
              </div>
            )}
            {data.account_created_at && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ClockCircleOutlined style={{ color: '#94A3B8' }} />
                <Text style={{ color: '#64748B', fontSize: 13 }}>注册时间：</Text>
                <Text style={{ color: '#0F172A', fontSize: 13 }}>{formatTime(data.account_created_at)}</Text>
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
