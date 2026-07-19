/** 引用来源卡片 */
import { Card, Progress, Typography, Space } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import type { SourceItem } from '../../types';

const { Text } = Typography;

interface SourceCardProps {
  sources: SourceItem[];
}

export default function SourceCard({ sources }: SourceCardProps) {
  if (!sources || sources.length === 0) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <Text type="secondary" style={{ fontSize: 12, marginBottom: 8, display: 'block' }}>
        📚 参考来源
      </Text>
      <Space direction="vertical" style={{ width: '100%' }} size={4}>
        {sources.map((source, i) => (
          <Card
            key={i}
            size="small"
            style={{ background: '#fafafa', borderRadius: 6, border: '1px solid #f0f0f0' }}
            bodyStyle={{ padding: '8px 12px' }}
          >
            <Space direction="vertical" size={2} style={{ width: '100%' }}>
              <Space>
                <FileTextOutlined style={{ color: '#1677ff' }} />
                <Text strong style={{ fontSize: 12 }}>{source.doc_name}</Text>
              </Space>
              <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
                {source.content}
              </Text>
              <Progress
                percent={Math.round((source.score || 0) * 100)}
                size="small"
                format={(p) => `相关度 ${p}%`}
                strokeColor={source.score > 0.7 ? '#52c41a' : source.score > 0.4 ? '#faad14' : '#ff4d4f'}
                style={{ margin: 0 }}
              />
            </Space>
          </Card>
        ))}
      </Space>
    </div>
  );
}
