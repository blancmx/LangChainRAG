/** 引用来源卡片 — 蓝白主题 */
import { Card, Typography, Space, Progress } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import type { SourceItem } from '../../types';

const { Text } = Typography;

interface SourceCardProps {
  sources: SourceItem[];
}

export default function SourceCard({ sources }: SourceCardProps) {
  if (!sources || sources.length === 0) return null;

  return (
    <div style={{ marginTop: 14 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
      }}>
        <div style={{
          width: 4, height: 14,
          borderRadius: 2,
          background: 'linear-gradient(180deg, #3050FF, #4B6BFF)',
        }} />
        <Text style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          参考来源
        </Text>
      </div>
      <Space direction="vertical" style={{ width: '100%' }} size={6}>
        {sources.map((source, i) => (
          <Card
            key={i}
            size="small"
            styles={{
              body: { padding: '10px 14px' },
            }}
            style={{
              background: '#F8FAFC',
              borderRadius: 10,
              border: '1px solid #E2E8F0',
            }}
          >
            <Space direction="vertical" size={4} style={{ width: '100%' }}>
              <Space>
                <div style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: '#EEF2FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <FileTextOutlined style={{ color: '#3050FF', fontSize: 12 }} />
                </div>
                <Text strong style={{ fontSize: 12, color: '#0F172A' }}>
                  {source.doc_name}
                </Text>
              </Space>
              <div style={{
                fontSize: 12,
                color: '#64748B',
                lineHeight: 1.6,
                paddingLeft: 30,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {source.content}
              </div>
              <div style={{ paddingLeft: 30 }}>
                <Progress
                  percent={Math.round((source.score || 0) * 100)}
                  size="small"
                  format={(p) => `相关度 ${p}%`}
                  strokeColor={source.score > 0.7 ? '#10B981' : source.score > 0.4 ? '#F59E0B' : '#EF4444'}
                  trailColor="#E2E8F0"
                  style={{ margin: 0 }}
                />
              </div>
            </Space>
          </Card>
        ))}
      </Space>
    </div>
  );
}
